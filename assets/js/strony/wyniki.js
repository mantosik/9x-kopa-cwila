// Strona wyników. Zakładka wybierana jest z adresu:
//   wyniki.html            → ostatni bieg
//   wyniki.html#bieg-42    → bieg nr 42
//   wyniki.html#rankingi   → rankingi wszech czasów (frekwencja: bieżąca seria)
//   wyniki.html#rankingi-s2 → frekwencja w serii 2 (biegi #11–20)
//   wyniki.html#rankingi-calosc → frekwencja ze wszystkich biegów
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;
  const d = S.przygotujDane();
  const ostatniNr = d.ostatni ? d.ostatni.nr : 0;

  const DLUGOSC_SERII = 10;
  const ostatniaSeria = Math.max(1, Math.ceil(ostatniNr / DLUGOSC_SERII));

  // seria: numer serii albo 0 = wszystkie biegi
  const stan = { zakladka: 'bieg', nr: ostatniNr, szukaj: '', plec: 'wszyscy', seria: ostatniaSeria };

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
        <span>${esc(r.imie)} · bieg #${r.nr}</span>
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
    else stan.zakladka = 'bieg';

    document.querySelectorAll('[data-zakladka]').forEach((el) => el.setAttribute('aria-selected', String(el.dataset.zakladka === stan.zakladka)));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'panel-' + stan.zakladka; });

    if (stan.zakladka === 'bieg') pokazBieg();
    else pokazRankingi();
  }

  window.addEventListener('hashchange', zAdresu);
  zAdresu();
});
