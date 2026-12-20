# Górskie 5 km · 9 × Kopa Cwila

[![Górskie 5 km · 9 × Kopa Cwila](assets/img/social-card.png)](https://gorskie5km.pl/)

Strona cotygodniowego biegu towarzyskiego na Kopie Cwila.

**🌐 [gorskie5km.pl](https://gorskie5km.pl/)**

Zwykły statyczny HTML, CSS i JavaScript: bez budowania i bez zależności. Strona sama liczy pozycje, debiuty, rekordy życiowe, rankingi i rekordy trasy na podstawie surowych wyników.

## Uruchomienie lokalne

Otwórz `index.html` w przeglądarce (działa nawet po podwójnym kliknięciu) albo użyj dowolnego serwera statycznego, np. **Live Server** w VS Code.

## Struktura

```
*.html                 podstrony (start, wyniki, archiwum, kalendarz, trasa, FAQ, regulamin…)

dane/                  treści, które się zmieniają
  ustawienia.js        nazwa, godzina, kontakt, biegi specjalne, Grand Prix, grafik wolontariuszy
  wyniki.js            wyniki wszystkich biegów
  aktualnosci.js       wpisy w aktualnościach
  trasa.js             ślad pętli na mapie

assets/
  css/style.css        style (kolory jako zmienne na górze pliku)
  js/wspolne.js        menu, stopka, profil trasy, przeliczanie wyników
  js/strony/           logika poszczególnych podstron
  img/                 favicon, obrazek podglądu linku, zdjęcia

narzedzia/
  pobierz-z-enduhub.mjs  pobieranie wyników z enduhub.com
  social-card.html       źródło obrazka podglądu linku
```

## Co gdzie zmieniać

| Chcę zmienić…                          | Gdzie |
|----------------------------------------|-------|
| wyniki po biegu                        | `node narzedzia/pobierz-z-enduhub.mjs` (albo ręcznie w `dane/wyniki.js`) |
| bieg poza rekordami (np. zmieniona trasa) | `dane/wyniki.js` → przy biegu `bezRekordow: true` + `uwaga: '…'` |
| zdjęcie z ostatniego biegu             | `assets/img/ostatni-bieg.jpg` (4:3) + `alt` w `index.html` |
| rekord trasy, zanim wyniki są na enduhub | `dane/ustawienia.js` → `rekordyWstepne` (znika sam, gdy wyniki biegu trafią do `wyniki.js`) |
| grafik wolontariuszy                   | `dane/ustawienia.js` → `wolontariat` |
| aktualności                            | `dane/aktualnosci.js` (nowe wpisy na górze listy) |
| e-mail, godzinę, nazwę biegu, link FB  | `dane/ustawienia.js` |
| bieg świąteczny / specjalny (kalendarz) | `dane/ustawienia.js` → `biegiSpecjalne` (`nazwa` + opcjonalny `opis`) |
| terminy Grand Prix                     | `dane/ustawienia.js` → `grandPrix`, regulamin w `regulamin.html#grand-prix` |
| klasyfikacja Grand Prix                | nic – liczy się sama z wyników (`wyniki.html#grand-prix`) |
| obrazek podglądu linku                 | `narzedzia/social-card.html`, potem wygeneruj PNG poleceniem z komentarza w pliku |
| pytania w FAQ                          | `faq.html` (każde pytanie to blok `<details>`) |
| opis trasy, kroki „Pierwszy raz”       | `trasa.html`, `pierwszy-raz.html` |
| ślad trasy na mapie                    | `dane/trasa.js` (lista `[szer, dł]`, pierwszy punkt = start i meta) |
| pozycje w menu                         | `assets/js/wspolne.js` → `MENU` (i kopia `<header id="naglowek">` w plikach HTML – bez niej menu działa, ale strona skacze przy ładowaniu) |
| kolory, czcionki                       | `assets/css/style.css` → `:root` |

## Wyniki

Po każdym biegu, gdy wyniki są już na [enduhub.com](https://enduhub.com):

```sh
node narzedzia/pobierz-z-enduhub.mjs
```

Skrypt znajduje wszystkie edycje biegu, pobiera wyniki i nadpisuje `dane/wyniki.js`. Różne zapisy tego samego klubu ujednolica według listy `KLUBY`, a nazwiska poprawia według listy `IMIONA` (obie na górze skryptu). Liczbę wolontariuszy wpisuje się ręcznie przy biegu (`wolontariusze: 9`); skrypt zachowa ją przy kolejnym pobraniu.

Format jednego biegu:

```js
{ nr: 9, data: '2026-12-06', wolontariusze: 11, wyniki: [
  { imie: 'Anna Nowak', klub: 'RunWaw', plec: 'K', czas: '24:13' },
  { imie: 'Jan Kowalski', plec: 'M', czas: '26:02' },
] },
```

- `imie`: imię i nazwisko; biegacz jest rozpoznawany po nim, więc trzeba je zawsze pisać tak samo
- `klub`: opcjonalny
- `plec`: `'K'` albo `'M'`
- `czas`: `mm:ss`

Kolejność wyników nie ma znaczenia. Najbliższy bieg to data ostatniego biegu w `wyniki.js` + 7 dni.

## Publikacja

Strona jest hostowana na GitHub Pages. Działa też na każdym innym hostingu statycznym (Netlify, Cloudflare Pages itp.).
