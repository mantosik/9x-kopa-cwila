// Prosta blokada podglądu strony hasłem – TYLKO dla przypadkowych osób.
// To nie jest prawdziwe zabezpieczenie: treść i tak jest w plikach i w repozytorium.
//
// Ładowana w <head> każdej strony (bez "defer"), żeby treść nie mignęła przed wpisaniem hasła.
// Po poprawnym haśle przeglądarka je zapamiętuje (localStorage).
//
// Zmiana hasła: w konsoli przeglądarki na dowolnej stronie wpisz
//   Blokada.skrot('NoweHaslo')
// i wklej wynik do HASH poniżej.
// Wyłączenie blokady: ustaw WLACZONA = false albo usuń <script src="assets/js/blokada.js"> ze stron.

(function () {
  'use strict';

  const WLACZONA = true;
  const HASH = 'c5581b0e';
  const KLUCZ = 'gorskie5km-dostep';

  // Krótki skrót tekstu (FNV-1a), żeby hasło nie leżało w pliku wprost.
  const skrot = (haslo) => {
    let a = 0x811c9dc5;
    for (const c of '9xKopa:' + haslo) { a ^= c.codePointAt(0); a = Math.imul(a, 0x01000193) >>> 0; }
    return a.toString(16);
  };
  window.Blokada = { skrot };

  const odczytaj = () => { try { return localStorage.getItem(KLUCZ); } catch (e) { return null; } };
  const zapisz = () => { try { localStorage.setItem(KLUCZ, HASH); } catch (e) { /* bez zapamiętania */ } };

  if (!WLACZONA || odczytaj() === HASH) return;

  const html = document.documentElement;
  html.classList.add('zablokowane');

  const styl = document.createElement('style');
  styl.textContent = `
    html.zablokowane body > :not(#blokada) { display: none !important; }
    #blokada { min-height: 100vh; display: grid; place-items: center; padding: 16px; background: var(--tlo, #F5F6F1); font-family: var(--font, system-ui, sans-serif); }
    #blokada form { display: flex; flex-direction: column; gap: 14px; width: min(100%, 360px); padding: 32px 28px; background: var(--bialy, #fff); border: 1px solid var(--linia, #DDE2D9); border-radius: 16px; }
    #blokada h1 { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; margin: 0; color: var(--tekst, #142019); }
    #blokada p { margin: 0; color: var(--szary, #5B6660); font-size: 15px; }
    #blokada input { padding: 12px 14px; font-size: 17px; border: 1px solid var(--pole, #C9D1C5); border-radius: 10px; background: var(--pole-tlo, #FAFBF8); }
    #blokada button { justify-content: center; }
    #blokada .blad { color: #A3261B; min-height: 1.2em; }
  `;
  document.head.appendChild(styl);

  document.addEventListener('DOMContentLoaded', () => {
    const okno = document.createElement('div');
    okno.id = 'blokada';
    okno.innerHTML = `
      <form>
        <h1>Górskie 5km</h1>
        <p>Strona jest jeszcze w przygotowaniu. Podaj hasło, żeby ją obejrzeć.</p>
        <input type="password" placeholder="Hasło" autocomplete="current-password" required autofocus aria-label="Hasło">
        <button type="submit" class="przycisk przycisk--glowny">Wejdź</button>
        <p class="blad" role="alert"></p>
      </form>`;
    document.body.prepend(okno);

    const pole = okno.querySelector('input');
    pole.focus();
    okno.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (skrot(pole.value) === HASH) {
        zapisz();
        okno.remove();
        styl.remove();
        html.classList.remove('zablokowane');
      } else {
        okno.querySelector('.blad').textContent = 'Nieprawidłowe hasło.';
        pole.select();
      }
    });
  });
})();
