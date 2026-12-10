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

  // Biegi o specjalnej nazwie (data: 'RRRR-MM-DD').
  // "nazwa" widać w "Najbliższych edycjach" na stronie głównej i w Kalendarzu,
  // "opis" (opcjonalny) tylko w Kalendarzu. Linki [tekst](adres) działają w Kalendarzu, na stronie głównej zostaje sam tekst. Sam "opis" bez "nazwy" = "Zwykła niedziela" z dopiskiem.
  biegiSpecjalne: {
    '2026-12-06': { nazwa: 'Edycja Mikołajkowa', opis: 'Dodatkowa klasyfikacja dla biegnących w czapkach Mikołaja: po 3 osoby wśród dziewczyn i chłopaków. Klasyfikacje nie dublują się – nagrodzimy aż 12 osób! Brody nie są obowiązkowe.' },
    '2026-12-13': { nazwa: 'Edycja z koksownikiem', opis: 'Od 10:00 na Kopie trenuje też Warszawski Trail (vol. 10) – jesteśmy dogadani, nie będziemy sobie przeszkadzać.' },
    '2026-12-20': { nazwa: 'Edycja Świąteczna · start Zimowego Grand Prix', opis: 'Pierwszy bieg [Zimowego Grand Prix](regulamin.html#grand-prix).' },
    '2026-12-27': { nazwa: 'Edycja Sylwestrowa', opis: 'Można już zacząć świętowanie, ale najpierw 9 podbiegów!' },
    '2027-01-03': { nazwa: 'Edycja Noworoczna', opis: 'Nowy rok, nowe postanowienia i ta sama Kopa.' },
    '2027-01-10': {}, // pusty wpis = "Zwykła niedziela" zamiast "Szukamy wolontariuszy"
    '2027-02-14': { nazwa: 'Edycja Walentynkowa', opis: 'Dodatkowa klasyfikacja dla biegających par – formalnych i nieformalnych! Już możecie rozglądać się za partnerem lub partnerką.' },
    '2027-03-07': { nazwa: 'Dzień Kobiet · panowie biegną HARD', opis: 'Panowie biegną dystans „Hard”: dodatkowe 500 m i 20 m przewyższenia.' },
    '2027-03-14': { nazwa: 'Finał Zimowego Grand Prix', opis: 'Ostatni, 13. bieg [Zimowego Grand Prix](regulamin.html#grand-prix).' },
    '2027-03-21': { nazwa: 'Start Wiosennego GP · dekoracja zimowego', opis: 'Po biegu dekoracja zwycięzców [Zimowego Grand Prix](regulamin.html#grand-prix).' },
  },

  // Cykle Grand Prix – biegi w tych datach (od–do włącznie) Kalendarz oznacza jako "GP 1/13" itd.
  grandPrix: [
    { nazwa: 'Zimowe Grand Prix', od: '2026-12-20', do: '2027-03-14' },
  ],

  // Grafik wolontariuszy na NAJBLIŻSZY bieg. Pusta lista = grafik się nie pokazuje.
  // Przykład wpisu:
  //   { rola: 'Zdjęcia', opis: 'Kilka zdjęć do aktualności i mediów.', potrzeba: 1, zapisani: 0 },
  // potrzeba = ile osób potrzebujemy, zapisani = ile osób już jest.
  wolontariat: [],

  // Do tej daty (włącznie) strona główna nie pisze "Szukamy wolontariuszy",
  // tylko "Póki co zwykła niedziela". Puste = zawsze szukamy.
  bezNaboruDo: '',

  // Autor strony – podpis w prawym dolnym rogu stopki.
  // Pusta "nazwa" = podpis się nie pokazuje, pusty "link" = sam tekst bez linku.
  autor: { nazwa: 'Gosia Antosik', link: 'https://mantosik.github.io' },
};
