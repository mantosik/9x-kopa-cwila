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
  // "opis" (opcjonalny) tylko w Kalendarzu, "godzina" (opcjonalna) = inna godzina startu niż zwykle. Linki [tekst](adres) działają w Kalendarzu, na stronie głównej zostaje sam tekst. Sam "opis" bez "nazwy" = "Zwykła niedziela" z dopiskiem.
  biegiSpecjalne: {
    '2026-12-06': { nazwa: 'Edycja Mikołajkowa', opis: 'Dodatkowa klasyfikacja dla biegnących w czapkach Mikołaja: po 3 osoby wśród dziewczyn i chłopaków. Klasyfikacje nie dublują się – nagrodzimy aż 12 osób! Brody nie są obowiązkowe.' },
    '2026-12-13': { nazwa: 'Edycja z koksownikiem', opis: 'Od 10:00 na Kopie trenuje też Warszawski Trail (vol. 10) – jesteśmy dogadani, nie będziemy sobie przeszkadzać.' },
    '2026-12-20': { nazwa: 'Edycja Świąteczna · start Zimowego Grand Prix', opis: 'Pierwszy bieg [Zimowego Grand Prix](regulamin.html#grand-prix). Rozpoczynamy spalanie świątecznych kalorii jeszcze przed świętami.' },
    '2026-12-27': { nazwa: 'Edycja Sylwestrowa', opis: 'Można już zacząć świętowanie, ale najpierw 9 podbiegów!' },
    '2027-01-03': { nazwa: 'Edycja Noworoczna', opis: 'Nowy rok, nowe postanowienia i ta sama Kopa. W nowy rok wbiegamy tanecznym krokiem!' },
    '2027-01-10': { nazwa: 'Edycja Ślimaka', opis: 'Dodatkowe wyróżnienie dla zawodniczki i zawodnika, którzy trasę pokonają najdokładniej, najspokojniej i… w najdłuższym czasie! Wreszcie nie trzeba się spieszyć!' },
    '2027-01-17': { nazwa: 'Edycja Kubusia Puchatka', opis: 'Na mecie herbata z miodem, a może i odrobina pitnego trójniaka? W końcu małe co nieco należy się każdemu!' },
    '2027-01-24': { nazwa: 'Edycja na Dzień Babci i Dziadka', opis: 'Dodatkowa klasyfikacja dla wszystkich Babć i Dziadków – niezależnie od wieku! Wnuki mogą kibicować, a dziadkowie pokażą, jak się biega!' },
    '2027-01-31': { nazwa: 'Edycja z medalami', opis: 'Każdy uczestnik otrzyma medal! Tylko… z jakiego biegu? Niech to pozostanie tajemnicą!' },
    '2027-02-07': { nazwa: 'Edycja Pączkowo-Karnawałowa', opis: '9 podbiegów, 9 zbiegów – pączki na mecie i ani grama wyrzutów sumienia! Kalorie tego dnia nie obowiązują!' },
    '2027-02-14': { nazwa: 'Edycja Walentynkowa', opis: 'Dodatkowa klasyfikacja dla biegających par – formalnych i nieformalnych! Bo prawdziwa miłość przetrwa nawet dziewięć podbiegów i odwieczny dylemat: biec razem czy po życiówkę? Już możecie rozglądać się za partnerem lub partnerką.' },
    '2027-02-21': { nazwa: 'Edycja Frekwencyjna', opis: 'Po biegu nagrodzimy 3 osoby z największą frekwencją w biegach nr 11–20. Liczy się nie tylko szybkość, ale przede wszystkim systematyczność!' },
    '2027-02-28': { nazwa: 'Edycja Urodzinowa', opis: 'Poszukujemy biegaczek i biegaczy spod znaku Ryb! Sprawdzimy, jak Ryby radzą sobie w górach!' },
    '2027-03-07': { nazwa: 'Dzień Kobiet · panowie biegną HARD', opis: 'Panowie biegną w wersji „Hard”: dodatkowe 500 m i 20 m przewyższenia.' },
    '2027-03-14': { nazwa: 'Wielki Finał Zimowego Grand Prix', opis: 'Ostatni, 13. bieg [Zimowego Grand Prix](regulamin.html#grand-prix). Ostatnia szansa na punkty, poprawę pozycji i zapisanie się w historii Kopy!' },
    '2027-03-21': { nazwa: 'Start Wiosennego GP · dekoracja zimowego', opis: 'Wiosnę witamy na biegowo! Po biegu uroczysta dekoracja zwycięzców [Zimowego Grand Prix](regulamin.html#grand-prix).' },
    '2027-03-28': { nazwa: 'Edycja Wielkanocna · start o 17:00', godzina: '17:00', opis: 'Uwaga – wyjątkowo start o godz. 17:00! Najpierw rodzinne śniadanie, potem świąteczny obiad, a na deser… 9 × Kopa Cwila! Żurek, mazurki i serniki same się nie spalą!' },
    '2027-04-04': { nazwa: 'Edycja Primaaprilisowa', opis: 'Trochę sobie pożartujemy, trochę namieszamy i… pobiegniemy w przeciwnym kierunku! Sprawdzimy, czy Kopa z drugiej strony jest równie stroma!' },
  },

  // Rekordy trasy z biegu, którego wyników jeszcze nie ma w dane/wyniki.js (np. ogłoszone po biegu).
  // Pokazują się z dopiskiem "wstępnie" tylko do czasu, aż wyniki tego biegu trafią do wyniki.js –
  // potem strona sama bierze rekord z wyników, a wpis można usunąć. plec: 'K' albo 'M'.
  rekordyWstepne: [
    { nr: 11, plec: 'M', imie: 'Adam Wójcik', czas: '19:45' },
  ],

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
