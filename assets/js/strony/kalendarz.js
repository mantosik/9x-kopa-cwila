// Kalendarz: wszystkie niedziele od najbliższego biegu do ostatniej zaplanowanej
// edycji specjalnej / końca Grand Prix. Dane z dane/ustawienia.js.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona, U = window.USTAWIENIA;
  const { esc } = S;
  const d = S.przygotujDane();

  const MIESIACE = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
  const specjalne = U.biegiSpecjalne || {};
  const cykle = U.grandPrix || [];

  // [tekst](adres) w opisach
  const formatuj = (t) => esc(t).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

  // Ostatnia data, którą warto pokazać (min. 8 tygodni do przodu)
  const koniec = Math.max(
    d.nastepny.data + 7 * 7 * S.DZIEN,
    ...Object.keys(specjalne).map(S.dataISO),
    ...cykle.map((c) => S.dataISO(c.do)),
  );

  // Numer biegu w cyklu GP, np. { cykl, nr: 3, z: 13 }
  const wGP = (iso) => {
    const c = cykle.find((c) => iso >= c.od && iso <= c.do);
    if (!c) return null;
    const tyg = (t) => Math.round(t / (7 * S.DZIEN));
    return { cykl: c, nr: tyg(S.dataISO(iso) - S.dataISO(c.od)) + 1, z: tyg(S.dataISO(c.do) - S.dataISO(c.od)) + 1 };
  };

  const miesiace = [];
  for (let k = 0, data = d.nastepny.data; data <= koniec; k++, data += 7 * S.DZIEN) {
    const iso = S.naISO(data);
    const dt = new Date(data);
    const klucz = MIESIACE[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear();
    if (!miesiace.length || miesiace[miesiace.length - 1].klucz !== klucz) miesiace.push({ klucz, biegi: [] });

    const sp = specjalne[iso];
    const gp = wGP(iso);
    const odznaki = [
      k === 0 && '<span class="odznaka odznaka--najblizszy">Najbliższy</span>',
      gp && `<a class="odznaka odznaka--gp" href="${esc(gp.cykl.regulamin || 'regulamin.html')}" title="${esc(gp.cykl.nazwa)}">GP ${gp.nr}/${gp.z}</a>`,
    ].filter(Boolean).join('');

    miesiace[miesiace.length - 1].biegi.push(`
      <div class="termin${sp ? '' : ' termin--zwykly'}${k === 0 ? ' termin--najblizszy' : ''}">
        <div class="termin__kiedy">
          <span class="termin__data">${S.formatData(data, false)}</span>
          <span class="termin__nr">Bieg #${d.nastepny.nr + k}</span>
        </div>
        <div class="termin__co">
          <span class="termin__nazwa">${sp ? esc(sp.nazwa) : 'Zwykła niedziela'}${odznaki}</span>
          ${sp?.opis ? `<p class="termin__opis">${formatuj(sp.opis)}</p>` : ''}
        </div>
      </div>`);
  }

  S.wstaw('kalendarz', miesiace.map((m) => `
    <section class="kalendarz__miesiac">
      <h2>${m.klucz}</h2>
      ${m.biegi.join('')}
    </section>`).join(''));
});
