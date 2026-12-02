// Podstawowe informacje o biegu i grafik wolontariuszy.
// Po każdej zmianie wystarczy odświeżyć stronę.

window.USTAWIENIA = {
  nazwa: 'Górskie 5km',
  podtytul: '9 × Kopa Cwila · Warszawa',
  miejsce: 'Kopa Cwila, Warszawa',
  godzina: '11:00',

  // Adres e-mail (kontakt i zgłoszenia wolontariuszy)
  email: 'gorskie5km@onet.eu',

  // Strona na Facebooku (puste = link się nie pokazuje)
  facebook: 'https://www.facebook.com/people/G%C3%B3rskie-5-km-9-x-Kopa-Cwila/61594868856618/',

  // Formularz kontaktowy: wklej tu adres z Formspree (np. 'https://formspree.io/f/abcdwxyz').
  // Puste = formularz tylko pokazuje podziękowanie, nic nie wysyła.
  formularzKontaktowy: '',

  // Biegi o specjalnej nazwie (data: 'RRRR-MM-DD'). Widać je w "Najbliższych edycjach".
  biegiSpecjalne: {
    '2026-12-06': 'Edycja Mikołajkowa',
    '2026-12-20': 'Edycja Świąteczna · start Zimowego GP',
    '2026-12-27': 'Edycja Sylwestrowa',
    '2027-01-03': 'Edycja Noworoczna',
    '2027-02-14': 'Edycja Walentynkowa',
    '2027-03-07': 'Dzień Kobiet · panowie biegną HARD',
    '2027-03-14': 'Finał Zimowego Grand Prix',
    '2027-03-21': 'Start Wiosennego GP · dekoracja zimowego',
  },

  // Grafik wolontariuszy na NAJBLIŻSZY bieg. Pusta lista = grafik się nie pokazuje.
  // Przykład wpisu:
  //   { rola: 'Zdjęcia', opis: 'Kilka zdjęć do aktualności i mediów.', potrzeba: 1, zapisani: 0 },
  // potrzeba = ile osób potrzebujemy, zapisani = ile osób już jest.
  wolontariat: [],
};
