// Pobiera wyniki wszystkich edycji z enduhub.com i zapisuje je do dane/wyniki.js.
// Uruchomienie (Node 18+, bez instalowania czegokolwiek):
//
//   node narzedzia/pobierz-z-enduhub.mjs
//
// Liczba wolontariuszy i notki nie są na enduhub – skrypt zachowuje wartości
// wpisane wcześniej ręcznie w dane/wyniki.js (pola "wolontariusze", "bezRekordow", "uwaga").
// Zachowuje też całe biegi, których na enduhub (jeszcze) nie ma, np. wpisane ręcznie.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const BASE = 'https://enduhub.com';
const LISTA = `${BASE}/pl/wyniki/?name=kopa+cwila&date_min=2026-01-01`;
const PLIK = fileURLToPath(new URL('../dane/wyniki.js', import.meta.url));

// Ujednolicenie pisowni klubów (klucz: zapis na enduhub małymi literami, bez spacji).
const KLUBY = {
  teamzabieganedni: 'Team Zabiegane Dni',
  teamzabieganiedni: 'Team Zabiegane Dni',
};
// Ujednolicenie imion i nazwisk, gdyby ktoś był zapisany różnie: 'Zapis na enduhub': 'Poprawny zapis'
const IMIONA = {
  'Małgorzata Antosik': 'Gosia Antosik',
  'Monika Wasilewska': 'Monika Wasilewicz',
};

const pobierz = async (url) => {
  const odp = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (gorskie5km importer)' } });
  if (!odp.ok) throw new Error(`${odp.status} ${url}`);
  return odp.text();
};
const czekaj = (ms) => new Promise((r) => setTimeout(r, ms));

const ENCJE = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const tekst = (h) => h
  .replace(/<[^>]+>/g, ' ')
  .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENCJE[e] ?? m)
  .replace(/\s+/g, ' ')
  .trim();

// "00:25:19" → "25:19";  "25:16:00" (błędny zapis MM:SS:00 w biegu #1) → "25:16"
function czas(t) {
  let [a, b, c] = t.split(':').map(Number);
  if (c === undefined) return t;
  if (a >= 10 && c === 0) [a, b, c] = [0, a, b];
  const s = a * 3600 + b * 60 + c;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sek = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sek}` : `${m}:${sek}`;
}

const klub = (k) => {
  if (!k || k === '-') return '';
  return KLUBY[k.toLowerCase().replace(/\s+/g, '')] || k;
};

function parsujBieg(html) {
  const tbody = html.slice(html.indexOf('<tbody'), html.indexOf('</tbody>'));
  return [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)]
    .map(([, tr]) => Object.fromEntries([...tr.matchAll(/<td data-col="([a-z_]+)"[^>]*>([\s\S]*?)<\/td>/g)].map(([, k, v]) => [k, tekst(v)])))
    .filter((c) => c.imie_nazwisko)
    .map((c) => {
      const plec = c.k && c.k !== '-' ? 'K' : c.m && c.m !== '-' ? 'M' : null;
      if (!plec) console.warn(`  ! nie wiem, jaka płeć: ${c.imie_nazwisko}`);
      const imie = IMIONA[c.imie_nazwisko] || c.imie_nazwisko;
      const k = klub(c.klub);
      return { imie, ...(k && { klub: k }), plec: plec || 'M', czas: czas(c.wynik) };
    });
}

const RECZNE = ['wolontariusze', 'bezRekordow', 'uwaga'];
function wczytajZapisane() {
  if (!existsSync(PLIK)) return [];
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(PLIK, 'utf8'), ctx);
  return ctx.window.WYNIKI || [];
}

const zapisane = wczytajZapisane();
const reczne = Object.fromEntries(zapisane.map((b) =>
  [b.data, Object.fromEntries(RECZNE.filter((k) => b[k] != null).map((k) => [k, b[k]]))]));

const lista = await pobierz(LISTA);
// Adres edycji: /pl/wyniki/bieganie/RRRR/MM/DD/gorskie-5-km-9-x-kopa-cwila-NR,ID/
// Zapis bywa różny ("5-km" albo "5km", z numerem edycji albo bez), więc numer
// edycji wynika z kolejności dat, a nie z adresu.
const WZOR_EDYCJI = /href="(\/pl\/wyniki\/bieganie\/(\d{4})\/(\d\d)\/(\d\d)\/gorskie-5-?km-9-x-kopa-cwila(?:-\d+)?,\d+\/)"/g;
const zEnduhub = [...new Map([...lista.matchAll(WZOR_EDYCJI)].map((m) =>
  [m[1], { url: BASE + m[1], data: `${m[2]}-${m[3]}-${m[4]}` }])).values()];
const edycje = [...zEnduhub, ...zapisane.filter((b) => !zEnduhub.some((e) => e.data === b.data)).map((b) => ({ data: b.data, zapisany: b }))]
  .sort((a, b) => a.data.localeCompare(b.data))
  .map((e, i) => ({ ...e, nr: i + 1 }));

if (lista.includes('page=2')) console.warn('! Lista zawodów ma więcej stron – sprawdź, czy wszystkie edycje zostały pobrane.');

const biegi = [];
for (const e of edycje) {
  if (e.zapisany) {
    console.log(`#${e.nr}  ${e.data}  brak na enduhub – zostają wyniki z pliku`);
    biegi.push({ ...e.zapisany, nr: e.nr });
    continue;
  }
  const html = await pobierz(e.url);
  if (/page=\d/.test(html)) console.warn(`! Bieg #${e.nr} ma kilka stron wyników – pobrano tylko pierwszą.`);
  const wyniki = parsujBieg(html);
  console.log(`#${e.nr}  ${e.data}  ${wyniki.length} osób`);
  biegi.push({ nr: e.nr, data: e.data, ...reczne[e.data], zrodlo: e.url, wyniki });
  await czekaj(800);
}

const naglowek = `// Wyniki wszystkich biegów. Jeden obiekt = jeden bieg.
// Źródło: enduhub.com – plik generuje skrypt: node narzedzia/pobierz-z-enduhub.mjs
// (można też edytować ręcznie).
//
// Każdy wynik: imie (imię i nazwisko), klub (opcjonalnie), plec ('K' albo 'M'), czas ('MM:SS').
// "wolontariusze" przy biegu jest opcjonalne – wpisz ręcznie, skrypt to zachowa.
// "bezRekordow: true" – bieg nie liczy się do rekordów trasy, życiówek i rankingów czasowych
// (np. zmieniona trasa); "uwaga" – krótka notka przy wynikach. Skrypt też je zachowa.
// Pozycje, liczbę biegów, debiuty i rekordy życiowe strona liczy sama.
`;
const pole = (o) => '{ ' + Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ') + ' }';
const tresc = 'window.WYNIKI = [\n' + biegi.map((b) => {
  const { wyniki, ...meta } = b;
  const m = Object.entries(meta).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ');
  return `  { ${m}, wyniki: [\n` + wyniki.map((w) => '    ' + pole(w)).join(',\n') + '\n  ] }';
}).join(',\n') + '\n];\n';

writeFileSync(PLIK, naglowek + tresc);
console.log(`Zapisano ${biegi.length} biegów do ${PLIK}`);
