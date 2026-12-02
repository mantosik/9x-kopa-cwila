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
kontakt.html          Kontakt (e-mail i Facebook)

dane/                 ← TU edytujesz treści, które się zmieniają
  ustawienia.js       nazwa, godzina, e-mail, biegi specjalne, grafik wolontariuszy
  wyniki.js           wyniki wszystkich biegów (pobierane z enduhub.com)
  aktualnosci.js      wpisy w aktualnościach
  trasa.js            ślad pętli na mapie (współrzędne z GPX, pierwszy punkt = start i meta)

assets/
  css/style.css       wszystkie style (kolory jako zmienne na górze pliku)
  js/wspolne.js       menu, stopka, profil trasy, przeliczanie wyników
  js/strony/*.js      logika poszczególnych podstron
  img/                favicon, social-card.png (podgląd linku) i zdjęcia (ostatni-bieg.jpg na stronie głównej)

narzedzia/
  pobierz-z-enduhub.mjs   pobiera wyniki z enduhub.com do dane/wyniki.js
  social-card.html        źródło assets/img/social-card.png (polecenie do wygenerowania w środku)

_archiwum/claude-design/           oryginalne pliki z Claude Design (tylko lokalnie, w .gitignore)
```

## Co gdzie zmieniać

| Chcę zmienić…                         | Plik |
|---------------------------------------|------|
| wyniki po biegu                       | `node narzedzia/pobierz-z-enduhub.mjs` (albo ręcznie w `dane/wyniki.js`) |
| zdjęcie z ostatniego biegu           | podmień `assets/img/ostatni-bieg.jpg` (format 4:3) i popraw `alt` w `index.html` |
| grafik wolontariuszy                  | `dane/ustawienia.js` → `wolontariat` |
| dodać aktualność                      | `dane/aktualnosci.js` – dopisz na górze listy |
| e-mail, godzinę, nazwę biegu, link FB  | `dane/ustawienia.js` |
| bieg świąteczny / specjalny           | `dane/ustawienia.js` → `biegiSpecjalne` |
| obrazek podglądu linku (FB, Messenger) | `narzedzia/social-card.html`, potem wygeneruj PNG poleceniem z komentarza w pliku |
| pytania w FAQ                         | `faq.html` (każde pytanie to blok `<details>`) |
| opis trasy, kroki „Pierwszy raz”      | `trasa.html`, `pierwszy-raz.html` |
| ślad trasy na mapie                   | `dane/trasa.js` (lista `[szer, dł]`) |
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

## Publikacja

Cały katalog (bez `narzedzia/`, choć nie zaszkodzi) można wrzucić na dowolny hosting statyczny: GitHub Pages, Netlify, Cloudflare Pages.
