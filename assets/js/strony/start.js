// Strona główna: najbliższe edycje, ostatni bieg, życiówki i debiuty, rekordy, aktualności.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona, U = window.USTAWIENIA;
  const { esc } = S;
  const d = S.przygotujDane();

  // Najbliższe edycje (5 kolejnych niedziel)
  const bezNaboru = U.bezNaboruDo && S.naISO(Date.now()) <= U.bezNaboruDo;
  const edycje = [0, 1, 2, 3, 4].map((k) => {
    const nr = d.nastepny.nr + k;
    const data = d.nastepny.data + k * 7 * S.DZIEN;
    const specjalny = U.biegiSpecjalne[S.naISO(data)];
    const uwaga = specjalny ? (specjalny.nazwa?.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') || 'Zwykła niedziela') : (bezNaboru ? 'Póki co zwykła niedziela' : k === 0 ? S.opisWolontariatu() : 'Szukamy wolontariuszy');
    return `
      <div class="edycja${k === 0 ? ' edycja--najblizsza' : ''}">
        <span class="edycja__nr">Bieg #${nr}</span>
        <span class="edycja__data">${S.formatData(data, false)}</span>
        <span class="edycja__uwaga">${esc(uwaga)}</span>
      </div>`;
  });
  S.wstaw('najblizsze-edycje', edycje.join(''));

  // Ostatni bieg
  S.pokazCzekamy('czekamy');
  const b = d.ostatni;
  if (b) {
    S.wstaw('ostatni-tytul', `Bieg #${b.nr} · ${S.formatData(b.data, false)}`);
    S.wstaw('ostatni-podsumowanie', `${b.wyniki.length} biegaczy` + (b.wolontariusze != null ? `, ${b.wolontariusze} wolontariuszy` : '') + (b.uwaga ? ` · ${b.uwaga}` : ''));
    S.wstaw('ostatni-top10', b.wyniki.slice(0, 10).map((w) => S.wierszPozycji(w.poz, w.imie, S.formatCzas(w.czas))).join(''));

    // Życiówki (największa poprawa najpierw) i debiuty z ostatniego biegu
    const pb = b.wyniki.filter((w) => w.rekordZyciowy).sort((a, c) => c.poprawa - a.poprawa);
    const debiuty = b.wyniki.filter((w) => w.debiut);
    const listaPB = pb.slice(0, 10).map((w) => `
      <div class="zyciowka">
        <span class="zyciowka__imie">${esc(w.imie)}</span>
        <span class="zyciowka__czas">${S.formatCzas(w.czas)}</span>
        <span class="zyciowka__poprawa">−${S.formatCzas(w.poprawa)}</span>
      </div>`).join('');
    const wiecej = pb.length > 10 ? `<a href="wyniki.html" class="link-dalej drobny">i jeszcze ${pb.length - 10}</a>` : '';
    const powitanie = debiuty.length
      ? `<p class="debiuty"><strong>Pierwszy raz z nami:</strong> ${debiuty.map((w) => esc(w.imie)).join(', ')}</p>`
      : '';
    // Gdy kolejny bieg już się odbył, a jego wyników jeszcze nie ma – zaznaczamy, skąd są życiówki
    const czekamy = d.bezWynikow
      ? `<p class="czekamy">Życiówki z biegu #${b.nr}. Czekamy na wyniki biegu #${d.bezWynikow.nr}.</p>`
      : '';
    S.wstaw('gratulacje', czekamy + (listaPB ? `<div class="karta karta--lista">${listaPB}</div>${wiecej}` : '<span class="drobny">Tym razem bez nowych życiówek.</span>') + powitanie);
  }

  // Rekordy trasy
  S.wstaw('rekordy-trasy', S.rekordyTrasy().map(({ opis, r }) => `
    <div class="rekord-wiersz">
      <div><small>${opis}</small><strong>${esc(r.imie)}</strong><small>bieg #${r.nr}${r.wstepny ? ' · wstępnie, czekamy na wyniki' : ''}</small></div>
      <span class="mono">${S.formatCzas(r.czas)}</span>
    </div>`).join(''));

  // Aktualności (3 najnowsze, tylko tytuły)
  S.wstaw('aktualnosci', window.AKTUALNOSCI.slice(0, 3).map((a) => `
    <a href="aktualnosci.html" class="wpis">
      <span class="wpis__data">${S.formatData(S.dataISO(a.data))}</span>
      <span class="wpis__tytul">${esc(a.tytul)}</span>
    </a>`).join(''));
});
