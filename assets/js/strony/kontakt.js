// Formularz kontaktowy.
// Jeśli w dane/ustawienia.js ustawiono "formularzKontaktowy" (np. adres z Formspree),
// wiadomość jest tam wysyłana. W przeciwnym razie formularz tylko pokazuje podziękowanie.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formularz');
  const adres = window.USTAWIENIA.formularzKontaktowy;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (adres) {
      try {
        const odp = await fetch(adres, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!odp.ok) throw new Error(odp.status);
      } catch {
        alert('Nie udało się wysłać wiadomości. Napisz do nas bezpośrednio: ' + window.USTAWIENIA.email);
        return;
      }
    }
    form.hidden = true;
    document.getElementById('dziekujemy').hidden = false;
  });
});
