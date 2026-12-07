// Strona wyników. Zakładka wybierana jest z adresu:
//   wyniki.html            → ostatni bieg
//   wyniki.html#bieg-42    → bieg nr 42
//   wyniki.html#rankingi   → rankingi wszech czasów
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;
  const d = S.przygotujDane();
  const ostatniNr = d.ostatni ? d.ostatni.nr : 0;

  const stan = { zakladka: 'bieg', nr: ostatniNr, szukaj: '', plec: 'wszyscy' };

  // ---------- zakładka: wyniki biegu ----------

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
      { tytul: 'Najwięcej biegów', html: top10([...d.biegacze].sort((a, b) => b.liczba - a.liczba), (p) => p.liczba) },
    ];
    S.wstaw('rankingi', rankingi.map((r) => `
      <div class="karta karta--lista">
        <div class="karta__tytul">${r.tytul}</div>
        ${r.html}
      </div>`).join(''));
  }

  // ---------- przełączanie zakładek ----------

  function zAdresu() {
    const h = location.hash.slice(1);
    const m = h.match(/^bieg-(\d+)$/);
    if (m) { stan.zakladka = 'bieg'; stan.nr = Number(m[1]); }
    else if (h === 'rankingi') stan.zakladka = h;
    else stan.zakladka = 'bieg';

    document.querySelectorAll('[data-zakladka]').forEach((el) => el.setAttribute('aria-selected', String(el.dataset.zakladka === stan.zakladka)));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'panel-' + stan.zakladka; });

    if (stan.zakladka === 'bieg') pokazBieg();
    else pokazRankingi();
  }

  window.addEventListener('hashchange', zAdresu);
  zAdresu();
});
