// Kod wspólny dla wszystkich podstron:
//  - nagłówek z menu i stopka (żeby nie powtarzać ich w każdym pliku HTML;
//    nagłówek ma też statyczną kopię w HTML, żeby strona nie skakała przy ładowaniu),
//  - profil trasy (SVG),
//  - przeliczanie wyników (pozycje, liczba biegów, debiuty, rekordy),
//  - drobne funkcje do formatowania dat i czasów.
// Wszystko jest dostępne jako window.Strona.

(function () {
  'use strict';

  const U = window.USTAWIENIA;

  // Kolejność i nazwy w menu. Klucz = nazwa pliku bez ".html".
  const MENU = [
    ['index', 'Start'],
    ['wyniki', 'Wyniki'],
    ['archiwum', 'Archiwum'],
    ['kalendarz', 'Kalendarz'],
    ['trasa', 'Trasa'],
    ['pierwszy-raz', 'Pierwszy raz'],
    ['wolontariat', 'Wolontariat'],
    ['aktualnosci', 'Aktualności'],
    ['faq', 'FAQ'],
    ['kontakt', 'Kontakt'],
  ];

  // Dodatkowe linki tylko w stopce.
  const STOPKA = [
    ['regulamin', 'Regulamin'],
  ];

  const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  const DZIEN = 864e5;

  // ---------- formatowanie ----------

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const czasNaSekundy = (t) => String(t).split(':').map(Number).reduce((a, x) => a * 60 + x, 0);

  const formatCzas = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sek = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sek}` : `${m}:${sek}`;
  };

  const dataISO = (iso) => { const [r, m, d] = iso.split('-').map(Number); return Date.UTC(r, m - 1, d); };
  const naISO = (t) => new Date(t).toISOString().slice(0, 10);

  // formatData(t) → "29 listopada 2026", formatData(t, false) → "29 listopada"
  const formatData = (t, zRokiem = true) => {
    const d = new Date(t);
    return d.getUTCDate() + ' ' + MIESIACE[d.getUTCMonth()] + (zRokiem ? ' ' + d.getUTCFullYear() : '');
  };

  const liczba = (n) => n.toLocaleString('pl-PL');

  // ---------- wyniki ----------

  let dane = null;

  // Godzina po starcie biegu z danego dnia (czas lokalny, z godziną z ustawień)
  function poStarcie(data) {
    const iso = naISO(data);
    const [g, min] = (U.biegiSpecjalne?.[iso]?.godzina || U.godzina || '11:00').split(':').map(Number);
    const [r, m, d] = iso.split('-').map(Number);
    return new Date(r, m - 1, d, g + 1, min || 0).getTime();
  }

  // Komunikat "czekamy na wyniki" (do elementu o podanym id); ukryty, gdy nie ma na co czekać
  function pokazCzekamy(id) {
    const el = document.getElementById(id);
    const b = przygotujDane().bezWynikow;
    if (!el) return;
    el.hidden = !b;
    if (b) el.textContent = `Bieg #${b.nr} (${formatData(b.data, false)}) już za nami – czekamy na wyniki z enduhub. Pojawią się tu, gdy tylko zostaną opublikowane.`;
  }

  function przygotujDane() {
    if (dane) return dane;
    const biegacze = new Map();
    const biegi = [...(window.WYNIKI || [])]
      .sort((a, b) => a.nr - b.nr)
      .map((b) => {
        const wyniki = b.wyniki
          .map((w) => ({ imie: w.imie, klub: w.klub || '', kobieta: /^k/i.test(w.plec), czas: czasNaSekundy(w.czas) }))
          .sort((a, c) => a.czas - c.czas);
        wyniki.forEach((w, i) => {
          w.poz = i + 1;
          let p = biegacze.get(w.imie);
          if (!p) biegacze.set(w.imie, (p = { imie: w.imie, kobieta: w.kobieta, liczba: 0, rekord: Infinity }));
          p.liczba++;
          w.liczba = p.liczba;
          w.debiut = p.liczba === 1;
          // Bieg poza rekordami (np. zmieniona trasa): liczy się do frekwencji i debiutów, ale nie do rekordów.
          if (b.bezRekordow) return;
          // Życiówka tylko wtedy, gdy był już wcześniej czas liczony do rekordów
          // (sam wcześniejszy start w biegu poza rekordami się nie liczy).
          w.rekordZyciowy = Number.isFinite(p.rekord) && w.czas < p.rekord;
          if (w.rekordZyciowy) w.poprawa = p.rekord - w.czas;
          p.rekord = Math.min(p.rekord, w.czas);
        });
        return { nr: b.nr, data: dataISO(b.data), wolontariusze: b.wolontariusze ?? null, zrodlo: b.zrodlo || '', bezRekordow: !!b.bezRekordow, uwaga: b.uwaga || '', wyniki };
      });

    const rekord = (kobieta) => {
      let best = null;
      biegi.filter((b) => !b.bezRekordow).forEach((b) => b.wyniki.forEach((w) => {
        if (w.kobieta === kobieta && (!best || w.czas < best.czas)) best = { ...w, nr: b.nr };
      }));
      return best;
    };

    const ostatni = biegi[biegi.length - 1];
    let nastepny = { nr: ostatni ? ostatni.nr + 1 : 1, data: ostatni ? ostatni.data + 7 * DZIEN : Date.now() };
    // Bieg, który już się odbył (godzinę po starcie), a jego wyników jeszcze nie ma – wtedy
    // "najbliższy" jest dopiero kolejny.
    let bezWynikow = null;
    if (ostatni && Date.now() >= poStarcie(nastepny.data)) {
      bezWynikow = nastepny;
      nastepny = { nr: nastepny.nr + 1, data: nastepny.data + 7 * DZIEN };
    }
    dane = {
      biegi,
      biegacze: [...biegacze.values()],
      ostatni,
      bezWynikow,
      nastepny,
      rekordK: rekord(true),
      rekordM: rekord(false),
    };
    return dane;
  }

  // Liczba wolontariuszy jest opcjonalna – pokazujemy ją tylko, gdy jest wpisana.
  const statystykiBiegu = (b) => [
    { wartosc: b.wyniki.length, opis: 'biegaczy' },
    b.wolontariusze != null && { wartosc: b.wolontariusze, opis: 'wolontariuszy' },
    { wartosc: b.wyniki.filter((w) => w.debiut).length, opis: 'debiutów' },
    !b.bezRekordow && { wartosc: b.wyniki.filter((w) => w.rekordZyciowy).length, opis: 'rekordów życiowych' },
  ].filter(Boolean);

  // Odznaki przy wyniku: { tekst, klasa }
  const odznaki = (w) => {
    const o = [];
    if (w.debiut) o.push({ tekst: 'Debiut', klasa: 'odznaka--debiut' });
    else if (w.rekordZyciowy) o.push({ tekst: 'Rekord życiowy', klasa: 'odznaka--rekord' });
    return o;
  };

  // Rekord z wyników albo – dopóki wyników danego biegu nie ma – szybszy rekord wstępny z ustawień
  // (wtedy r.wstepny = true).
  const rekordyTrasy = () => {
    const d = przygotujDane();
    const ostatniNr = d.ostatni ? d.ostatni.nr : 0;
    const zWstepnym = (r, kobieta) => (U.rekordyWstepne || [])
      .filter((x) => x.nr > ostatniNr && /^k/i.test(x.plec) === kobieta)
      .map((x) => ({ imie: x.imie, czas: czasNaSekundy(x.czas), nr: x.nr, wstepny: true }))
      .reduce((best, x) => (!best || x.czas < best.czas ? x : best), r);
    return [
      { opis: 'Rekord trasy · kobiety', r: zWstepnym(d.rekordK, true) },
      { opis: 'Rekord trasy · mężczyźni', r: zWstepnym(d.rekordM, false) },
    ].filter((x) => x.r);
  };

  // ---------- wolontariat ----------

  const brakujacyWolontariusze = () => U.wolontariat.reduce((a, r) => a + Math.max(0, r.potrzeba - r.zapisani), 0);
  const opisWolontariatu = () => { if (!U.wolontariat.length) return 'Szukamy wolontariuszy'; const n = brakujacyWolontariusze(); return n > 0 ? `Brakuje ${n} wolontariuszy` : 'Grafik pełny'; };

  // ---------- kawałki HTML ----------

  // Wiersz "pozycja · nazwisko · wartość" (top 10, podia, rankingi)
  const wierszPozycji = (poz, imie, wartosc) => `
    <div class="pozycja">
      <span class="pozycja__nr">${esc(poz)}</span>
      <span class="pozycja__imie">${esc(imie)}</span>
      <span class="pozycja__wartosc">${esc(wartosc)}</span>
    </div>`;

  const statystyka = (s) => `
    <div class="stat">
      <span class="stat__wartosc">${esc(s.wartosc)}</span>
      <span class="stat__opis">${esc(s.opis)}</span>
    </div>`;

  // Profil trasy: 9 "garbów" (podbiegów)
  function profilSVG(wariant) {
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const x = i / 180, y = Math.pow(Math.sin(x * Math.PI * 9), 2);
      pts.push((x * 1000).toFixed(1) + ',' + (160 - y * 130).toFixed(1));
    }
    const linia = pts.join(' ');
    const rozciagnij = wariant !== 'karta' ? ' preserveAspectRatio="none"' : '';
    const kreska = wariant === 'stopka' ? '' : `<polyline class="profil__linia" points="${linia}" vector-effect="non-scaling-stroke"/>`;
    return `<svg class="profil profil--${wariant}" viewBox="0 0 1000 170"${rozciagnij} aria-hidden="true">
      <polygon class="profil__pole" points="0,170 ${linia} 1000,170"/>${kreska}</svg>`;
  }

  function naglowek(aktywna) {
    const linki = MENU.map(([k, nazwa]) =>
      `<a href="${k}.html" class="menu__link${k === aktywna ? ' menu__link--aktywny' : ''}"${k === aktywna ? ' aria-current="page"' : ''}>${nazwa}</a>`
    ).join('');
    return `
      <header class="naglowek">
        <div class="kontener naglowek__wnetrze">
          <a href="index.html" class="logo">
            <span class="logo__znak">9×</span>
            <span class="logo__tekst"><strong>${esc(U.nazwa)}</strong><small>${esc(U.podtytul)}</small></span>
          </a>
          <nav class="menu" aria-label="Menu główne">${linki}</nav>
        </div>
      </header>`;
  }

  function stopka() {
    const linki = [...MENU, ...STOPKA].map(([k, nazwa]) => `<a href="${k}.html">${nazwa}</a>`).join('');
    const A = U.autor || {};
    const autor = !A.nazwa ? '' : `<small class="stopka__drobne">Strona: ${A.link
      ? `<a href="${esc(A.link)}" target="_blank" rel="noopener">${esc(A.nazwa)}</a>`
      : esc(A.nazwa)}</small>`;
    return `
      ${profilSVG('stopka')}
      <footer class="stopka">
        <div class="kontener stopka__wnetrze">
          <div class="stopka__gora">
            <div class="stopka__opis">
              <strong>${esc(U.nazwa)} · 9 × Kopa Cwila</strong>
              <span>Każda niedziela, ${esc(U.godzina)} · Warszawa · Bieg darmowy, prowadzony przez wolontariuszy</span>
              ${U.facebook ? `<a class="stopka__fb" href="${esc(U.facebook)}" target="_blank" rel="noopener">Śledź nas na Facebooku →</a>` : ''}
            </div>
            <nav class="stopka__menu" aria-label="Menu w stopce">${linki}</nav>
          </div>
          <div class="stopka__dol">
            <small class="stopka__drobne">Niezależna inicjatywa lokalna. Udział na własną odpowiedzialność.</small>
            ${autor}
          </div>
        </div>
      </footer>`;
  }

  // Wstawia HTML do elementu o danym id (jeśli istnieje)
  const wstaw = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  // ---------- start każdej strony ----------

  document.addEventListener('DOMContentLoaded', () => {
    const strona = document.body.dataset.strona;
    document.getElementById('naglowek')?.insertAdjacentHTML('afterend', naglowek(strona));
    document.getElementById('naglowek')?.remove();
    document.getElementById('stopka')?.insertAdjacentHTML('afterend', stopka());
    document.getElementById('stopka')?.remove();

    document.querySelectorAll('[data-profil]').forEach((el) => { el.innerHTML = profilSVG(el.dataset.profil); });

    // Proste podstawienia w treści: <span data-pole="godzina"></span>
    const pola = {
      godzina: U.godzina,
      miejsce: U.miejsce,
      'brakujacy-wolontariusze': opisWolontariatu(),
    };
    if (window.WYNIKI) {
      const d = przygotujDane();
      pola['nastepny-nr'] = d.nastepny.nr;
      pola['nastepny-data'] = 'niedziela, ' + formatData(d.nastepny.data, false);
    }
    document.querySelectorAll('[data-pole]').forEach((el) => {
      if (el.dataset.pole in pola) el.textContent = pola[el.dataset.pole];
    });
    document.querySelectorAll('[data-email]').forEach((el) => {
      const adres = U[el.dataset.email];
      el.href = 'mailto:' + adres;
      if (!el.textContent.trim()) el.textContent = adres;
    });
    // Linki do Facebooka: <a data-facebook>…</a> (ukryte, gdy brak adresu w ustawieniach)
    document.querySelectorAll('[data-facebook]').forEach((el) => {
      if (!U.facebook) { (el.closest('[data-facebook-blok]') || el).remove(); return; }
      el.href = U.facebook; el.target = '_blank'; el.rel = 'noopener';
    });
  });

  window.Strona = {
    esc, formatCzas, formatData, dataISO, naISO, liczba, DZIEN,
    przygotujDane, pokazCzekamy, statystykiBiegu, odznaki, rekordyTrasy,
    brakujacyWolontariusze, opisWolontariatu,
    wierszPozycji, statystyka, profilSVG, wstaw,
  };
})();
