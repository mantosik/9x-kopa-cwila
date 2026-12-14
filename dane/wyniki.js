// Wyniki wszystkich biegów. Jeden obiekt = jeden bieg.
// Źródło: enduhub.com – plik generuje skrypt: node narzedzia/pobierz-z-enduhub.mjs
// (można też edytować ręcznie).
//
// Każdy wynik: imie (imię i nazwisko), klub (opcjonalnie), plec ('K' albo 'M'), czas ('MM:SS').
// "wolontariusze" przy biegu jest opcjonalne – wpisz ręcznie, skrypt to zachowa.
// "bezRekordow: true" – bieg nie liczy się do rekordów trasy, życiówek i rankingów czasowych
// (np. zmieniona trasa); "uwaga" – krótka notka przy wynikach. Skrypt też je zachowa.
// Pozycje, liczbę biegów, debiuty i rekordy życiowe strona liczy sama.
window.WYNIKI = [
  { nr: 1, data: "2026-10-04", wolontariusze: 2, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/10/04/gorskie-5-km-9-x-kopa-cwila,130638/", wyniki: [
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "25:16" },
    { imie: "Dominik Knychas", klub: "DTFS Running Club", plec: "M", czas: "29:58" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "33:09" }
  ] },
  { nr: 2, data: "2026-10-11", wolontariusze: 1, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/10/11/gorskie-5-km-9-x-kopa-cwila-2,131440/", wyniki: [
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "24:45" },
    { imie: "Arkadiusz Klimek", plec: "M", czas: "25:38" },
    { imie: "Dominik Knychas", klub: "DTFS Running Club", plec: "M", czas: "28:29" },
    { imie: "Tomasz Sypniewski", klub: "Drużyna Złotych", plec: "M", czas: "32:55" },
    { imie: "Zuzanna Sikora", klub: "PZU Sport Team", plec: "K", czas: "34:09" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "34:10" }
  ] },
  { nr: 3, data: "2026-10-18", wolontariusze: 1, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/10/18/gorskie-5-km-9-x-kopa-cwila-3,131656/", wyniki: [
    { imie: "Maciej Grochowski", plec: "M", czas: "20:55" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "24:01" },
    { imie: "Tadeusz Głupczyk", klub: "100 Marathon Club Polska", plec: "M", czas: "25:40" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "31:55" }
  ] },
  { nr: 4, data: "2026-10-25", wolontariusze: 1, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/10/25/gorskie-5-km-9-x-kopa-cwila-4,131922/", wyniki: [
    { imie: "Jakub Aksamit", klub: "Radosne Kurki", plec: "M", czas: "22:18" },
    { imie: "Patryk Rychlewicz", plec: "M", czas: "22:42" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "23:55" },
    { imie: "Tomasz Sypniewski", klub: "Drużyna Złotych", plec: "M", czas: "24:55" },
    { imie: "Arkadiusz Klimek", plec: "M", czas: "26:09" },
    { imie: "Jakub Jarząbek", plec: "M", czas: "26:32" },
    { imie: "Dominik Knychas", klub: "DTFS Running Club", plec: "M", czas: "28:24" },
    { imie: "Zuzanna Sikora", klub: "PZU Sport Team", plec: "K", czas: "29:55" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "33:07" },
    { imie: "Paulina Jurczak", klub: "Radosne Kurki", plec: "K", czas: "36:42" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "39:08" }
  ] },
  { nr: 5, data: "2026-11-08", wolontariusze: 1, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/11/08/gorskie-5-km-9-x-kopa-cwila-5,135126/", wyniki: [
    { imie: "Maciej Grochowski", plec: "M", czas: "21:53" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "23:49" },
    { imie: "Tadeusz Głupczyk", klub: "100 Marathon Club Polska", plec: "M", czas: "25:03" },
    { imie: "Marek Stokowski", plec: "M", czas: "25:46" },
    { imie: "Monika Chmiel", klub: "Dorsz", plec: "K", czas: "26:36" },
    { imie: "Igor Niewiadomski", klub: "Sztorm Kołobrzeg", plec: "M", czas: "30:00" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "33:57" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "37:39" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "40:48" },
    { imie: "Karolina Kundys", klub: "Ultra Dystans", plec: "K", czas: "40:48" }
  ] },
  { nr: 6, data: "2026-11-15", wolontariusze: 2, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/11/15/gorskie-5-km-9-x-kopa-cwila-6,136066/", wyniki: [
    { imie: "Łukasz Naczas", plec: "M", czas: "20:31" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "23:25" },
    { imie: "Kamil Tenderenda", plec: "M", czas: "24:13" },
    { imie: "Tomasz Czechoski", plec: "M", czas: "25:59" },
    { imie: "Monika Chmiel", klub: "Dorsz", plec: "K", czas: "26:16" },
    { imie: "Adam Dąbrowski", klub: "Bractwo Biegowe BGK", plec: "M", czas: "26:26" },
    { imie: "Arkadiusz Klimek", plec: "M", czas: "26:53" },
    { imie: "Magdalena Perchaluk", plec: "K", czas: "27:17" },
    { imie: "Mariola Kozłowska", klub: "Leśne Szychy", plec: "K", czas: "27:34" },
    { imie: "Adam Wołkowycki", plec: "M", czas: "28:18" },
    { imie: "Dominik Knychas", klub: "DTFS Running Club", plec: "M", czas: "28:19" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "30:19" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "30:59" },
    { imie: "Krzysztof Przybysz", klub: "100 Marathon Club Polska", plec: "M", czas: "32:15" },
    { imie: "Joanna Szymor", plec: "K", czas: "33:35" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "36:50" },
    { imie: "Witold Olczak", klub: "UMCS Biega", plec: "M", czas: "39:59" },
    { imie: "Urszula Olczak", plec: "K", czas: "44:59" },
    { imie: "Barbara Tukendorf", klub: "Team Zabiegane Dni", plec: "K", czas: "59:59" }
  ] },
  { nr: 7, data: "2026-11-22", wolontariusze: 2, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/11/22/gorskie-5-km-9-x-kopa-cwila-7,136128/", wyniki: [
    { imie: "Marek Primik", klub: "Vege Runners", plec: "M", czas: "21:27" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "24:01" },
    { imie: "Tomasz Czechoski", klub: "RunFoto Team", plec: "M", czas: "24:45" },
    { imie: "Monika Chmiel", klub: "Dorsz", plec: "K", czas: "25:57" },
    { imie: "Adam Dąbrowski", klub: "Bractwo Biegowe BGK", plec: "M", czas: "26:11" },
    { imie: "Magdalena Perchaluk", klub: "RunFoto Team", plec: "K", czas: "26:33" },
    { imie: "Marek Nowak", plec: "M", czas: "27:46" },
    { imie: "Arkadiusz Klimek", plec: "M", czas: "28:05" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "30:54" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "32:17" },
    { imie: "Witold Olczak", klub: "UMCS Biega", plec: "M", czas: "37:35" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "38:27" },
    { imie: "Urszula Olczak", klub: "UMCS Biega", plec: "K", czas: "43:59" }
  ] },
  { nr: 8, data: "2026-11-29", wolontariusze: 2, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/11/29/gorskie-5-km-9-x-kopa-cwila-8,136222/", wyniki: [
    { imie: "Łukasz Naczas", plec: "M", czas: "20:27" },
    { imie: "Przemek Słomiński", plec: "M", czas: "20:54" },
    { imie: "Marek Primik", klub: "Vege Runners", plec: "M", czas: "21:26" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "23:32" },
    { imie: "Kamil Kwiatkowski", klub: "Wanda i Banda", plec: "M", czas: "24:47" },
    { imie: "Magdalena Perchaluk", klub: "RunFoto Team", plec: "K", czas: "24:56" },
    { imie: "Tomasz Czechoski", klub: "RunFoto Team", plec: "M", czas: "24:56" },
    { imie: "Marek Stokowski", plec: "M", czas: "24:58" },
    { imie: "Tomasz Sypniewski", klub: "Drużyna Złotych", plec: "M", czas: "25:15" },
    { imie: "Adam Dąbrowski", klub: "Bractwo Biegowe BGK", plec: "M", czas: "25:19" },
    { imie: "Monika Chmiel", klub: "Dorsz", plec: "K", czas: "26:18" },
    { imie: "Wojtek Pąprowicz", plec: "M", czas: "26:20" },
    { imie: "Dorota Ewa Kierasińska", klub: "Team Zabiegane Dni", plec: "K", czas: "29:30" },
    { imie: "Sławomir Reda", klub: "Team Zabiegane Dni", plec: "M", czas: "29:49" },
    { imie: "Katrin Be", plec: "K", czas: "30:00" },
    { imie: "Łukasz Kuciński", klub: "Skaryszewskie Ciacha", plec: "M", czas: "30:19" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "31:19" },
    { imie: "Gosia Antosik", klub: "Warsaw Run Club", plec: "K", czas: "32:30" },
    { imie: "Monika Wasilewicz", plec: "K", czas: "32:30" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "34:15" },
    { imie: "Witold Olczak", klub: "UMCS Biega", plec: "M", czas: "36:10" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "36:44" },
    { imie: "Urszula Olczak", klub: "UMCS Biega", plec: "K", czas: "43:30" }
  ] },
  { nr: 9, data: "2026-12-06", wolontariusze: 2, bezRekordow: true, uwaga: "Freestyle Run – oblodzona trasa, czasy nie liczą się do rekordów.", zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/12/06/gorskie-5-km-9-x-kopa-cwila-9,136486/", wyniki: [
    { imie: "Marek Primik", klub: "Vege Runners", plec: "M", czas: "22:20" },
    { imie: "Tomasz Czechoski", klub: "RunFoto Team", plec: "M", czas: "22:53" },
    { imie: "Magdalena Perchaluk", klub: "RunFoto Team", plec: "K", czas: "25:34" },
    { imie: "Kamil Tenderenda", plec: "M", czas: "27:52" },
    { imie: "Wojciech Bieńkowski", klub: "PZU Sport Team", plec: "M", czas: "28:10" },
    { imie: "Darek Knychas", klub: "PZU Sport Team", plec: "M", czas: "29:48" },
    { imie: "Władysław Piotr Czaja", klub: "Skaryszewskie Ciacha", plec: "M", czas: "30:00" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "31:15" },
    { imie: "Rafał Belkiewicz", klub: "Kabaty Ultra", plec: "M", czas: "31:38" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "38:47" },
    { imie: "Katrin Be", klub: "Mikołaj Team", plec: "K", czas: "39:16" },
    { imie: "Gaweł Boguta", plec: "M", czas: "40:59" },
    { imie: "Sławomir Reda", klub: "Team Zabiegane Dni", plec: "M", czas: "41:39" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "50:47" },
    { imie: "Karolina Kundys", klub: "Ultra Dystans", plec: "K", czas: "50:47" }
  ] },
  { nr: 10, data: "2026-12-13", wolontariusze: 1, zrodlo: "https://enduhub.com/pl/wyniki/bieganie/2026/12/13/gorskie-5km-9-x-kopa-cwila,136977/", wyniki: [
    { imie: "Marek Primik", klub: "Vege Runners", plec: "M", czas: "23:53" },
    { imie: "Rafał Belkiewicz", klub: "Kabaty Ultra", plec: "M", czas: "24:22" },
    { imie: "Adam Dąbrowski", klub: "Bractwo Biegowe BGK", plec: "M", czas: "26:22" },
    { imie: "Piotr Zych", klub: "Team Zabiegane Dni", plec: "M", czas: "26:58" },
    { imie: "Angela Kołowiecka", klub: "Vege Runners", plec: "K", czas: "31:20" },
    { imie: "Zuza Ziajko", klub: "Vege Runners", plec: "K", czas: "33:10" },
    { imie: "Katrin Be", plec: "K", czas: "33:42" },
    { imie: "Eliza Bujnowska", klub: "Vege Runners", plec: "K", czas: "35:17" },
    { imie: "Karolina Rybarska", klub: "Team Zabiegane Dni", plec: "K", czas: "35:22" },
    { imie: "Tomasz Sypniewski", klub: "Drużyna Złotych", plec: "M", czas: "37:57" },
    { imie: "Sławomir Kurzawa", klub: "100 Marathon Club Polska", plec: "M", czas: "38:26" },
    { imie: "Witold Olczak", klub: "UMCS Biega", plec: "M", czas: "39:10" },
    { imie: "Karolina Kundys", klub: "Ultra Dystans", plec: "K", czas: "40:38" },
    { imie: "Urszula Olczak", klub: "UMCS Biega", plec: "K", czas: "46:00" }
  ] }
];
