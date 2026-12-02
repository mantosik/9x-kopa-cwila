// Wolontariat: karty ról z grafikiem na najbliższy bieg (dane/ustawienia.js → wolontariat).
// Pusta lista = sekcja z grafikiem zostaje ukryta.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;

  if (!window.USTAWIENIA.wolontariat.length) return;
  document.getElementById('grafik').hidden = false;

  S.wstaw('role', window.USTAWIENIA.wolontariat.map((r) => {
    const pelne = r.zapisani >= r.potrzeba;
    const procent = Math.min(100, Math.round((r.zapisani / r.potrzeba) * 100));
    return `
      <div class="karta karta--tresc">
        <div class="rola__gora">
          <span class="rola__nazwa">${esc(r.rola)}</span>
          <span class="rola__miejsca${pelne ? ' rola__miejsca--pelne' : ''}">${r.zapisani} / ${r.potrzeba}</span>
        </div>
        <span class="rola__opis">${esc(r.opis)}</span>
        <div class="pasek"><div style="width:${procent}%"></div></div>
      </div>`;
  }).join(''));
});
