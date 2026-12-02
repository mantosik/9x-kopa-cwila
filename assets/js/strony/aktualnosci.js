// Aktualności: pełna lista wpisów z dane/aktualnosci.js.
// W "tresc" pusta linia (\n\n) zaczyna nowy akapit.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;

  S.wstaw('lista-aktualnosci', window.AKTUALNOSCI.map((a) => `
    <article class="artykul">
      <span class="wpis__data">${S.formatData(S.dataISO(a.data))}</span>
      <h2>${esc(a.tytul)}</h2>
      ${a.tresc.split(/\n\s*\n/).map((p) => `<p class="tekst">${esc(p.trim())}</p>`).join('')}
    </article>`).join(''));
});
