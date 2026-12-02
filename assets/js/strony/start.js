// Strona główna: najbliższe edycje, ostatni bieg, gratulacje, rekordy, aktualności.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona, U = window.USTAWIENIA;
  const { esc } = S;
  const d = S.przygotujDane();

  // Najbliższe edycje (5 kolejnych niedziel)
  const edycje = [0, 1, 2, 3, 4].map((k) => {
    const nr = d.nastepny.nr + k;
    const data = d.nastepny.data + k * 7 * S.DZIEN;
    const specjalny = U.biegiSpecjalne[S.naISO(data)];
    const uwaga = specjalny || (k === 0 ? S.opisWolontariatu() : 'Szukamy wolontariuszy');
    return `
      <div class="edycja${k === 0 ? ' edycja--najblizsza' : ''}">
        <span class="edycja__nr">Bieg #${nr}</span>
        <span class="edycja__data">${S.formatData(data, false)}</span>
        <span class="edycja__dzien">niedziela, ${esc(U.godzina)}</span>
        <span class="edycja__uwaga">${esc(uwaga)}</span>
      </div>`;
  });
  S.wstaw('najblizsze-edycje', edycje.join(''));

  // Ostatni bieg
  const b = d.ostatni;
  if (b) {
    S.wstaw('ostatni-tytul', `Bieg #${b.nr} · ${S.formatData(b.data, false)}`);
    S.wstaw('ostatni-podsumowanie', `${b.wyniki.length} biegaczy` + (b.wolontariusze != null ? `, ${b.wolontariusze} wolontariuszy` : ''));
    S.wstaw('ostatni-top10', b.wyniki.slice(0, 10).map((w) => S.wierszPozycji(w.poz, w.imie, S.formatCzas(w.czas))).join(''));

    // Gratulacje: debiuty i rekordy życiowe z ostatniego biegu (max 5, debiuty najpierw)
    const gratulacje = [...b.wyniki.filter((w) => w.debiut), ...b.wyniki.filter((w) => w.rekordZyciowy)]
      .slice(0, 5)
      .map((w) => {
        const klasa = w.debiut ? 'odznaka--debiut' : 'odznaka--rekord';
        const opis = w.debiut ? 'pierwszy bieg' : 'rekord życiowy ' + S.formatCzas(w.czas);
        return `<div class="gratulacja ${klasa}"><strong>${esc(w.imie)}</strong><span>${opis}</span></div>`;
      });
    S.wstaw('gratulacje', gratulacje.join('') || '<span class="drobny">W tym tygodniu bez debiutów i rekordów.</span>');
  }

  // Rekordy trasy
  S.wstaw('rekordy-trasy', S.rekordyTrasy().map(({ opis, r }) => `
    <div class="rekord-wiersz">
      <div><small>${opis}</small><strong>${esc(r.imie)}</strong><small>bieg #${r.nr}</small></div>
      <span class="mono">${S.formatCzas(r.czas)}</span>
    </div>`).join(''));

  // Aktualności (3 najnowsze, tylko tytuły)
  S.wstaw('aktualnosci', window.AKTUALNOSCI.slice(0, 3).map((a) => `
    <a href="aktualnosci.html" class="wpis">
      <span class="wpis__data">${S.formatData(S.dataISO(a.data))}</span>
      <span class="wpis__tytul">${esc(a.tytul)}</span>
    </a>`).join(''));
});
