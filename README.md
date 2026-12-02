# Górskie 5km · 9 × Kopa Cwila

Strona biegu towarzyskiego na Kopie Cwila. Zwykły statyczny HTML + CSS + JS: bez budowania, bez zależności.

## Uruchomienie

Otwórz `index.html` w przeglądarce (działa nawet podwójnym kliknięciem) albo w VS Code przez **Live Server**.

## Struktura

```
index.html            Start
wyniki.html           Wyniki biegu / Rankingi
archiwum.html         Lista wszystkich biegów
trasa.html            Trasa
pierwszy-raz.html     Pierwszy raz
wolontariat.html      Wolontariat (grafik na najbliższy bieg)
aktualnosci.html      Aktualności
faq.html              FAQ
regulamin.html        Regulamin (link w stopce, FAQ i Pierwszy raz)
kontakt.html          Kontakt + formularz

dane/                 ← TU edytujesz treści, które się zmieniają
  ustawienia.js       nazwa, godzina, e-mail, biegi specjalne, grafik wolontariuszy
  wyniki.js           wyniki wszystkich biegów (pobierane z enduhub.com)
  aktualnosci.js      wpisy w aktualnościach

assets/
  css/style.css       wszystkie style (kolory jako zmienne na górze pliku)
  js/blokada.js       blokada podglądu hasłem (na czas przygotowań)
  js/wspolne.js       menu, stopka, profil trasy, przeliczanie wyników
  js/strony/*.js      logika poszczególnych podstron
  img/                favicon i (docelowo) zdjęcia

narzedzia/
  pobierz-z-enduhub.mjs   pobiera wyniki z enduhub.com do dane/wyniki.js

_archiwum/claude-design/           oryginalne pliki z Claude Design (tylko lokalnie, w .gitignore)
```

## Co gdzie zmieniać

| Chcę zmienić…                         | Plik |
|---------------------------------------|------|
| wyniki po biegu                       | `node narzedzia/pobierz-z-enduhub.mjs` (albo ręcznie w `dane/wyniki.js`) |
| grafik wolontariuszy                  | `dane/ustawienia.js` → `wolontariat` |
| dodać aktualność                      | `dane/aktualnosci.js` – dopisz na górze listy |
| e-mail, godzinę, nazwę biegu, link FB  | `dane/ustawienia.js` |
| bieg świąteczny / specjalny           | `dane/ustawienia.js` → `biegiSpecjalne` |
| pytania w FAQ                         | `faq.html` (każde pytanie to blok `<details>`) |
| opis trasy, kroki „Pierwszy raz”      | `trasa.html`, `pierwszy-raz.html` |
| pozycje w menu                        | `assets/js/wspolne.js` → `MENU` |
| kolory, czcionki                      | `assets/css/style.css` → sekcja 1 (`:root`) |

### Wyniki

Po każdym biegu, gdy wyniki są już na enduhub.com:

```
node narzedzia/pobierz-z-enduhub.mjs
```

Skrypt znajduje wszystkie edycje „Górskie 5 km - 9 x Kopa Cwila”, pobiera wyniki i nadpisuje `dane/wyniki.js`. Płeć bierze z kolumn M/K, poprawia błędny zapis czasu z biegu #1, a różne zapisy tego samego klubu ujednolica według listy `KLUBY` na górze skryptu (jest tam też lista `IMIONA` do poprawiania nazwisk). Liczby wolontariuszy nie ma na enduhub: wpisz ją ręcznie przy biegu (`wolontariusze: 9`), a skrypt zachowa ją przy kolejnym pobraniu.

Format:

```js
{ nr: 9, data: '2026-12-06', wolontariusze: 11, wyniki: [
  { imie: 'Anna Nowak', klub: 'RunWaw', plec: 'K', czas: '24:13' },
  { imie: 'Jan Kowalski', plec: 'M', czas: '26:02' },
] },
```

Pola: `imie` (imię i nazwisko), `klub` (opcjonalnie, można pominąć), `plec` (`'K'` albo `'M'`), `czas`.
Kolejność wyników nie ma znaczenia. Pozycje, liczbę biegów danej osoby, debiuty, rekordy życiowe, rankingi i rekordy trasy strona liczy sama.
Biegacza rozpoznaje po imieniu i nazwisku, więc trzeba je zawsze pisać tak samo.
Najbliższy bieg to ostatni bieg w `wyniki.js` + 7 dni.

## Do uzupełnienia

- **Liczba wolontariuszy** przy biegach w `dane/wyniki.js` (opcjonalnie).
- **Formularz kontaktowy**: załóż formularz na [Formspree](https://formspree.io) i wklej jego adres w `formularzKontaktowy` w `dane/ustawienia.js`.
- **Zdjęcia i mapa**: paskowane pola `class="zdjecie"` w `index.html` i `trasa.html`.
- **Dojazd**: `trasa.html`.

## Blokada hasłem

Na czas przygotowań każda strona pyta o hasło (`assets/js/blokada.js`). To tylko zasłona dla przypadkowych osób, a nie zabezpieczenie: pliki i tak są publiczne. Przeglądarka zapamiętuje hasło po pierwszym wpisaniu. Jak zmienić hasło albo wyłączyć blokadę, opisuje komentarz na górze pliku.

## Publikacja

Cały katalog (bez `narzedzia/`, choć nie zaszkodzi) można wrzucić na dowolny hosting statyczny: GitHub Pages, Netlify, Cloudflare Pages.
