// Strona wyników. Zakładka wybierana jest z adresu:
//   wyniki.html            → ostatni bieg
//   wyniki.html#bieg-42    → bieg nr 42
//   wyniki.html#rankingi   → rankingi wszech czasów (frekwencja: bieżąca seria)
//   wyniki.html#rankingi-s2 → frekwencja w serii 2 (biegi #11–20)
//   wyniki.html#rankingi-calosc → frekwencja ze wszystkich biegów
//   wyniki.html#grand-prix → klasyfikacja bieżącego cyklu Grand Prix
//   wyniki.html#grand-prix-2 → klasyfikacja 2. cyklu z listy grandPrix w ustawieniach
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;
  const d = S.przygotujDane();
  const ostatniNr = d.ostatni ? d.ostatni.nr : 0;

  const DLUGOSC_SERII = 10;
  const ostatniaSeria = Math.max(1, Math.ceil(ostatniNr / DLUGOSC_SERII));

  // seria: numer serii albo 0 = wszystkie biegi
  // Cykle Grand Prix z ustawień; domyślnie ostatni, który już wystartował
  const cykleGP = (window.USTAWIENIA.grandPrix || []).map((c) => ({ ...c, od: S.dataISO(c.od), do: S.dataISO(c.do) }));
  const biezacyGP = Math.max(1, cykleGP.filter((c) => !d.ostatni || c.od <= d.ostatni.data).length);

  const stan = { zakladka: 'bieg', nr: ostatniNr, szukaj: '', plec: 'wszyscy', seria: ostatniaSeria, gp: biezacyGP };

  // ---------- zakładka: wyniki biegu ----------

  S.pokazCzekamy('czekamy');

  function pokazBieg() {
    const b = d.biegi.find((x) => x.nr === stan.nr) || d.ostatni;
    if (!b) return;
    stan.nr = b.nr;
    S.wstaw('tytul', 'Bieg #' + b.nr);
    S.wstaw('bieg-data', 'Niedziela, ' + S.formatData(b.data));
    S.wstaw('bieg-statystyki', S.statystykiBiegu(b).map(S.statystyka).join(''));
    const zrodlo = document.getElementById('bieg-zrodlo');
    zrodlo.hidden = !b.zrodlo;
    zrodlo.href = b.zrodlo;
    const uwaga = document.getElementById('bieg-uwaga');
    uwaga.hidden = !b.uwaga;
    uwaga.textContent = b.uwaga;
    document.getElementById('poprzedni').disabled = b.nr === d.biegi[0].nr;
    document.getElementById('nastepny').disabled = b.nr === ostatniNr;
    pokazWyniki(b);
  }

  function pokazWyniki(b) {
    const q = stan.szukaj.trim().toLowerCase();
    const wiersze = b.wyniki
      .filter((w) => stan.plec === 'wszyscy' || (stan.plec === 'k') === w.kobieta)
      .filter((w) => !q || w.imie.toLowerCase().includes(q) || w.klub.toLowerCase().includes(q))
      .map((w) => `
        <div class="tabela__wiersz">
          <span class="mono pozycja__nr">${w.poz}</span>
          <div class="zawodnik"><strong>${esc(w.imie)}</strong><small>${esc(w.klub)}</small></div>
          <span class="pozycja__wartosc">${S.formatCzas(w.czas)}</span>
          <span class="mono pozycja__nr">${w.liczba}</span>
          <div class="odznaki">${S.odznaki(w).map((o) => `<span class="odznaka ${o.klasa}">${o.tekst}</span>`).join('')}</div>
        </div>`);
    S.wstaw('bieg-wyniki', wiersze.join('') || '<div class="tabela__pusto">Nikogo takiego w tym biegu.</div>');
  }

  document.getElementById('poprzedni').addEventListener('click', () => { location.hash = 'bieg-' + (stan.nr - 1); });
  document.getElementById('nastepny').addEventListener('click', () => { location.hash = 'bieg-' + (stan.nr + 1); });
  document.getElementById('szukaj').addEventListener('input', (e) => { stan.szukaj = e.target.value; pokazBieg(); });
  document.querySelectorAll('[data-plec]').forEach((btn) => btn.addEventListener('click', () => {
    stan.plec = btn.dataset.plec;
    document.querySelectorAll('[data-plec]').forEach((b) => b.classList.toggle('pigulka--aktywna', b === btn));
    pokazBieg();
  }));

  // ---------- zakładka: rankingi ----------

  function pokazRankingi() {
    S.wstaw('tytul', 'Rankingi wszech czasów');
    S.wstaw('rekordy-trasy', S.rekordyTrasy().map(({ opis, r }) => `
      <div class="rekord-karta">
        <span class="etykieta">${opis}</span>
        <span class="mono">${S.formatCzas(r.czas)}</span>
        <span>${esc(r.imie)} · bieg #${r.nr}${r.wstepny ? ' · wstępnie' : ''}</span>
      </div>`).join(''));

    const top10 = (lista, wartosc) => lista.slice(0, 10).map((p, i) => S.wierszPozycji(i + 1, p.imie, wartosc(p))).join('');
    const poRekordzie = (a, b) => a.rekord - b.rekord;
    const zRekordem = d.biegacze.filter((p) => p.rekord < Infinity); // bez osób, które biegały tylko poza rekordami
    const rankingi = [
      { tytul: 'Najszybsze kobiety', html: top10(zRekordem.filter((p) => p.kobieta).sort(poRekordzie), (p) => S.formatCzas(p.rekord)) },
      { tytul: 'Najszybsi mężczyźni', html: top10(zRekordem.filter((p) => !p.kobieta).sort(poRekordzie), (p) => S.formatCzas(p.rekord)) },
    ];
    S.wstaw('rankingi', rankingi.map((r) => `
      <div class="karta karta--lista">
        <div class="karta__tytul">${r.tytul}</div>
        ${r.html}
      </div>`).join('') + '<div class="karta karta--lista" id="frekwencja"></div>');
    pokazFrekwencje();
  }

  // ---------- frekwencja: całość albo seria 10 biegów ----------

  function pokazFrekwencje() {
    const seria = Math.min(stan.seria, ostatniaSeria);
    const od = (seria - 1) * DLUGOSC_SERII + 1, doNr = seria * DLUGOSC_SERII;
    const biegi = seria ? d.biegi.filter((b) => b.nr >= od && b.nr <= doNr) : d.biegi;
    const zamknieta = seria > 0 && ostatniNr >= doNr;

    const liczby = new Map();
    biegi.forEach((b) => b.wyniki.forEach((w) => liczby.set(w.imie, (liczby.get(w.imie) || 0) + 1)));
    const lista = [...liczby].map(([imie, liczba]) => ({ imie, liczba }))
      .sort((a, b) => b.liczba - a.liczba || a.imie.localeCompare(b.imie, 'pl'));

    // Miejsca ex aequo; po 10. miejscu dopisujemy osoby z tym samym wynikiem
    // (do 5 osób, resztę zliczamy w jednej linii).
    lista.forEach((p, i) => { p.poz = i && p.liczba === lista[i - 1].liczba ? lista[i - 1].poz : i + 1; });
    const prog = lista.length > 10 ? lista[9].liczba : 0;
    const remisy = lista.slice(10).filter((p) => p.liczba === prog);
    const pokazani = lista.slice(0, 10).concat(remisy.length <= 5 ? remisy : []);
    const reszta = remisy.length > 5 ? remisy.length : 0;

    const wartosc = (p) => (seria ? `${p.liczba}/${biegi.length}` : String(p.liczba));
    const wiersze = pokazani.map((p) => {
      const komplet = zamknieta && p.liczba === biegi.length;
      return `
      <div class="pozycja">
        <span class="pozycja__nr">${p.poz}</span>
        <span class="pozycja__imie pozycja__imie--z-odznaka"><span>${esc(p.imie)}</span>${komplet ? '<span class="odznaka odznaka--komplet">Komplet</span>' : ''}</span>
        <span class="pozycja__wartosc">${esc(wartosc(p))}</span>
      </div>`;
    }).join('');

    const pigulki = [0, ...Array.from({ length: ostatniaSeria }, (_, i) => i + 1)].map((n) => `
      <a href="#rankingi-${n ? 's' + n : 'calosc'}" class="pigulka pigulka--filtr${n === seria ? ' pigulka--aktywna' : ''}">${n ? 'Seria ' + n : 'Całość'}</a>`).join('');

    const opis = !seria ? 'Wszystkie biegi'
      : `Biegi #${od}–${doNr} · ${zamknieta ? 'seria zakończona' : `rozegrano ${biegi.length} z ${DLUGOSC_SERII}`}`;

    S.wstaw('frekwencja', `
      <div class="karta__tytul">Najwięcej biegów</div>
      <div class="pigulki frekwencja__serie">${pigulki}</div>
      <p class="frekwencja__opis">${opis}</p>
      ${wiersze || '<div class="pozycja"><span></span><span class="pozycja__imie">Brak biegów w tej serii.</span><span></span></div>'}
      ${reszta ? `<p class="frekwencja__opis">i jeszcze ${reszta} ${reszta < 5 ? 'osoby' : 'osób'} z wynikiem ${esc(wartosc({ liczba: prog }))}</p>` : ''}`);
  }

  // ---------- Grand Prix ----------
  // Punkty za miejsce osobno wśród kobiet i mężczyzn: 1. = 100, 2. = 99… (najmniej 1).
  // Remisy: więcej startów w cyklu, potem wcześniejszy pierwszy start na Kopie.

  const pierwszyStart = new Map();
  d.biegi.forEach((b) => b.wyniki.forEach((w) => { if (!pierwszyStart.has(w.imie)) pierwszyStart.set(w.imie, b.nr); }));

  function klasyfikacjaGP(biegi, kobieta) {
    const gracze = new Map();
    biegi.forEach((b) => b.wyniki.filter((w) => w.kobieta === kobieta).forEach((w, i) => {
      let p = gracze.get(w.imie);
      if (!p) gracze.set(w.imie, (p = { imie: w.imie, punkty: 0, starty: 0, pierwszy: pierwszyStart.get(w.imie) }));
      p.punkty += Math.max(1, 100 - i);
      p.starty++;
    }));
    const lista = [...gracze.values()].sort((a, b) => b.punkty - a.punkty || b.starty - a.starty || a.pierwszy - b.pierwszy || a.imie.localeCompare(b.imie, 'pl'));
    const remis = (a, b) => a.punkty === b.punkty && a.starty === b.starty && a.pierwszy === b.pierwszy;
    lista.forEach((p, i) => { p.poz = i && remis(p, lista[i - 1]) ? lista[i - 1].poz : i + 1; });
    return lista;
  }

  function pokazGP() {
    const nr = Math.min(stan.gp, cykleGP.length);
    const c = cykleGP[nr - 1];
    S.wstaw('tytul', c ? c.nazwa : 'Grand Prix');
    S.wstaw('gp-cykle', cykleGP.length < 2 ? '' : cykleGP.map((x, i) => `
      <a href="#grand-prix-${i + 1}" class="pigulka pigulka--filtr${i + 1 === nr ? ' pigulka--aktywna' : ''}">${esc(x.nazwa)}</a>`).join(''));
    if (!c) {
      S.wstaw('gp-opis', 'Brak cykli Grand Prix.');
      S.wstaw('gp-klasyfikacja', '');
      return;
    }

    const wszystkich = Math.round((c.do - c.od) / (7 * S.DZIEN)) + 1;
    const biegi = d.biegi.filter((b) => b.data >= c.od && b.data <= c.do);
    const okres = `${S.formatData(c.od)} – ${S.formatData(c.do)}`;
    const regulamin = '<a href="regulamin.html#grand-prix">Regulamin i punktacja</a>';
    if (!biegi.length) {
      S.wstaw('gp-opis', `${okres} · ${wszystkich} biegów. Klasyfikacja pojawi się po pierwszym biegu cyklu. ${regulamin}`);
      S.wstaw('gp-klasyfikacja', '');
      return;
    }
    const zakonczony = biegi.length >= wszystkich || d.ostatni.data >= c.do;
    const stanCyklu = zakonczony ? 'klasyfikacja końcowa' : `po ${biegi.length} z ${wszystkich} biegów (ostatni: #${biegi[biegi.length - 1].nr})`;
    S.wstaw('gp-opis', `${okres} · ${stanCyklu}. ${regulamin}`);

    const starty = (n) => n + ' ' + (n === 1 ? 'start' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'starty' : 'startów');
    const karta = (tytul, lista) => `
      <div class="karta karta--lista gp">
        <div class="karta__tytul">${tytul}</div>
        ${lista.map((p) => `
        <div class="pozycja">
          <span class="pozycja__nr">${p.poz}</span>
          <span class="pozycja__imie">${esc(p.imie)}</span>
          <span class="gp__starty">${starty(p.starty)}</span>
          <span class="pozycja__wartosc">${p.punkty} pkt</span>
        </div>`).join('') || '<div class="pozycja"><span></span><span class="pozycja__imie">Jeszcze nikt.</span><span></span><span></span></div>'}
      </div>`;
    S.wstaw('gp-klasyfikacja', karta('Kobiety', klasyfikacjaGP(biegi, true)) + karta('Mężczyźni', klasyfikacjaGP(biegi, false)));
  }

  // ---------- przełączanie zakładek ----------

  function zAdresu() {
    const h = location.hash.slice(1);
    const m = h.match(/^bieg-(\d+)$/);
    if (m) { stan.zakladka = 'bieg'; stan.nr = Number(m[1]); }
    else if (h.startsWith('rankingi')) {
      stan.zakladka = 'rankingi';
      const s = h.match(/^rankingi-s(\d+)$/);
      stan.seria = h === 'rankingi-calosc' ? 0 : s ? Math.max(1, Number(s[1])) : ostatniaSeria;
    }
    else if (h.startsWith('grand-prix')) {
      stan.zakladka = 'gp';
      const g = h.match(/^grand-prix-(\d+)$/);
      stan.gp = g ? Math.max(1, Number(g[1])) : biezacyGP;
    }
    else stan.zakladka = 'bieg';

    document.querySelectorAll('[data-zakladka]').forEach((el) => el.setAttribute('aria-selected', String(el.dataset.zakladka === stan.zakladka)));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'panel-' + stan.zakladka; });

    if (stan.zakladka === 'bieg') pokazBieg();
    else if (stan.zakladka === 'gp') pokazGP();
    else pokazRankingi();
  }

  window.addEventListener('hashchange', zAdresu);
  zAdresu();
});
