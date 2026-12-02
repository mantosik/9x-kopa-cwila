// Aktualności: pełna lista wpisów z dane/aktualnosci.js.
// W "tresc" pusta linia (\n\n) zaczyna nowy akapit, pojedynczy \n łamie linię.
document.addEventListener('DOMContentLoaded', () => {
  const S = window.Strona;
  const { esc } = S;

  // Po escapowaniu: **pogrubienie** i [tekst](adres).
  const formatuj = (t) => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

  S.wstaw('lista-aktualnosci', window.AKTUALNOSCI.map((a) => `
    <article class="artykul">
      <span class="wpis__data">${S.formatData(S.dataISO(a.data))}</span>
      <h2>${esc(a.tytul)}</h2>
      ${a.tresc.split(/\n\s*\n/).map((p) => `<p class="tekst">${formatuj(p.trim())}</p>`).join('')}
    </article>`).join(''));
});
