// Archiwum: podsumowanie wszystkich biegów + tabela (kliknięcie otwiera wyniki biegu).
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;
  const d = S.przygotujDane();

  const ukonczone = d.biegi.reduce((a, b) => a + b.wyniki.length, 0);
  const podsumowanie = [
    { wartosc: d.biegi.length, opis: 'biegów' },
    { wartosc: d.biegacze.length, opis: 'różnych biegaczy' },
    { wartosc: S.liczba(ukonczone), opis: 'ukończonych biegów' },
    { wartosc: S.liczba(ukonczone * 5) + ' km', opis: 'przebiegniętych razem' },
  ];
  S.wstaw('podsumowanie', podsumowanie.map((p) => `<div><span class="mono">${p.wartosc}</span><span>${p.opis}</span></div>`).join(''));

  const pierwszy = (b, kobieta) => (b.wyniki.find((w) => w.kobieta === kobieta) || { imie: '—' }).imie;
  S.wstaw('lista-biegow', [...d.biegi].reverse().map((b) => `
    <a href="wyniki.html#bieg-${b.nr}" class="tabela__wiersz">
      <span class="mono archiwum__nr">#${b.nr}</span>
      <span>${S.formatData(b.data)}</span>
      <span class="mono">${b.wyniki.length}</span>
      <span class="mono">${b.wolontariusze ?? '—'}</span>
      <span>${esc(pierwszy(b, true))}</span>
      <span>${esc(pierwszy(b, false))}</span>
    </a>`).join(''));
});
