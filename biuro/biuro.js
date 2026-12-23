// Biuro zawodów – aplikacja dla wolontariuszy (zapisy na miejscu i czasy po biegu).
//
// Działa bez internetu: sw.js trzyma kopię aplikacji i danych strony.
// Tylko CZYTA dane strony (dane/wyniki.js, dane/ustawienia.js) – do podpowiedzi
// nazwisk, debiutów, życiówek i rekordów trasy. Niczego nie wysyła na serwer:
// wszystko zostaje na urządzeniu (localStorage), a wynik to plik CSV, który
// wolontariusz wysyła organizatorowi.

(function () {
  'use strict';

  const S = window.Strona;
  const U = window.USTAWIENIA;
  const DZIEN = S.DZIEN;
  const KLUCZ = 'gorskie5km-biuro';
  const KLUCZ_ARCHIWUM = 'gorskie5km-biuro-archiwum';
  const ARCHIWUM_MAX = 10;

  const $ = (s) => document.querySelector(s);
  const esc = S.esc;

  // ---------- znani biegacze (z wyników na stronie) ----------

  const bezPolskich = (s) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '');

  const dane = S.przygotujDane();
  const znani = new Map(); // imie → { imie, klub, plec, liczba, rekord }
  [...(window.WYNIKI || [])].sort((a, b) => a.nr - b.nr).forEach((b) => b.wyniki.forEach((w) => {
    let z = znani.get(w.imie);
    if (!z) znani.set(w.imie, (z = { imie: w.imie, klub: '', plec: /^k/i.test(w.plec) ? 'K' : 'M' }));
    if (w.klub) z.klub = w.klub; // ostatni podany klub
  }));
  dane.biegacze.forEach((b) => {
    const z = znani.get(b.imie);
    z.liczba = b.liczba;
    z.rekord = b.rekord; // Infinity, gdy brak czasu liczonego do rekordów
    z.klucz = bezPolskich(b.imie);
  });
  const kluby = [...new Set([...znani.values()].map((z) => z.klub).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pl'));

  const rekordyTrasy = S.rekordyTrasy();
  const rekordTrasy = (plec) => rekordyTrasy.find((x) => x.opis.includes(plec === 'K' ? 'kobiety' : 'mężczyźni'))?.r || null;

  // ---------- stan (zapisuje się na urządzeniu po każdej zmianie) ----------

  // Dzisiaj, jeśli niedziela, w przeciwnym razie najbliższa niedziela
  function domyslnyBieg() {
    const t = new Date();
    const dzis = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
    const data = dzis + ((7 - new Date(dzis).getUTCDay()) % 7) * DZIEN;
    const o = dane.ostatni;
    const nr = o ? o.nr + Math.max(1, Math.round((data - o.data) / (7 * DZIEN))) : 1;
    return { nr, data: S.naISO(data) };
  }

  const nowyStan = (wolontariusze = 1) => ({ ...domyslnyBieg(), wolontariusze, osoby: [], zmieniono: 0, wyslano: 0 });

  const czytaj = (klucz, domyslnie) => {
    try { return JSON.parse(localStorage.getItem(klucz)) ?? domyslnie; } catch { return domyslnie; }
  };

  let stan = czytaj(KLUCZ, null) || nowyStan();
  // Pusta lista z poprzedniej niedzieli → od razu nowy bieg
  if (!stan.osoby.length && stan.data < domyslnyBieg().data) stan = nowyStan(stan.wolontariusze);

  function zapisz(zmiana = true) {
    if (zmiana) stan.zmieniono = Date.now();
    try {
      localStorage.setItem(KLUCZ, JSON.stringify(stan));
    } catch {
      alert('Nie udało się zapisać danych na urządzeniu! Wyślij plik z ekranu „Podsumowanie”, żeby niczego nie stracić.');
    }
    rysuj();
  }

  const noweId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const osoba = (id) => stan.osoby.find((o) => o.id === id);
  const sekundy = (czas) => (czas ? czas.split(':').map(Number).reduce((a, x) => a * 60 + x, 0) : null);

  // Co wiemy o osobie z poprzednich biegów
  function info(o) {
    const z = znani.get(o.imie);
    const s = sekundy(o.czas);
    const rt = rekordTrasy(o.plec);
    return {
      debiut: !z,
      bieg: z ? z.liczba + 1 : 1,
      rekord: z && Number.isFinite(z.rekord) ? z.rekord : null,
      zyciowka: s != null && z && Number.isFinite(z.rekord) && s < z.rekord,
      rekordTrasy: s != null && rt && s < rt.czas,
    };
  }

  // ---------- drobiazgi ----------

  let toastTimer;
  function toast(tekst) {
    const el = $('#toast');
    el.textContent = tekst;
    el.classList.add('toast--widoczny');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('toast--widoczny'), 2500);
  }

  const dataTekst = (iso) => S.formatData(S.dataISO(iso));
  const godzina = (t) => new Date(t).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
  const dzienIGodzina = (t) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const ladneImie = (s) => s.trim().replace(/\s+/g, ' ').replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  const poImieniu = (a, b) => a.imie.localeCompare(b.imie, 'pl');

  function odznakiHTML(i, zCzasem) {
    const o = [];
    if (i.debiut) o.push('<span class="odznaka odznaka--debiut">Debiut</span>');
    else if (!zCzasem) o.push(`<span class="odznaka">${i.bieg}. bieg</span>`);
    if (zCzasem && i.rekordTrasy) o.push('<span class="odznaka odznaka--trasa">Rekord trasy!</span>');
    else if (zCzasem && i.zyciowka) o.push('<span class="odznaka odznaka--rekord">Życiówka</span>');
    return o.join('');
  }

  // ---------- karty ----------

  let karta = sessionStorage.getItem('biuro-karta') || 'zapisy';
  function pokazKarte(k) {
    karta = k;
    sessionStorage.setItem('biuro-karta', k);
    document.querySelectorAll('.karta').forEach((b) => b.setAttribute('aria-current', b.dataset.karta === k ? 'page' : 'false'));
    document.querySelectorAll('.ekran').forEach((e) => { e.hidden = e.id !== 'ekran-' + k; });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.karta').forEach((b) => b.addEventListener('click', () => pokazKarte(b.dataset.karta)));

  // ---------- rysowanie ----------

  function rysuj() {
    const zCzasem = stan.osoby.filter((o) => o.czas);
    // Na telefonie bez roku (klasa .szeroki), żeby nagłówek się mieścił
    const d = new Date(S.dataISO(stan.data));
    $('#bieg-opis').innerHTML = `Bieg #${stan.nr} · ${esc(S.formatData(d, false))}<span class="szeroki"> ${d.getUTCFullYear()}</span>`;
    $('#licznik-zapisy').textContent = stan.osoby.length || '';
    $('#licznik-meta').textContent = stan.osoby.length ? `${zCzasem.length}/${stan.osoby.length}` : '';

    // Zapisy z poprzedniej niedzieli wciąż na liście
    const stary = stan.data < domyslnyBieg().data;
    const el = $('#stary-bieg');
    el.hidden = !stary;
    if (stary) {
      el.innerHTML = `Na liście są zapisy z biegu #${stan.nr} (${esc(dataTekst(stan.data))}). ` +
        (stan.wyslano >= stan.zmieniono ? 'Plik został już wysłany – ' : 'Wyślij plik, a potem ') +
        '<button type="button" class="link" data-idz="podsumowanie">zacznij nowy bieg</button>.';
    }

    rysujZapisy();
    rysujPodpowiedzi();
    rysujMete();
    rysujPodsumowanie();
  }

  function rysujZapisy() {
    const spec = U.biegiSpecjalne?.[stan.data];
    const el = $('#edycja-specjalna');
    el.hidden = !spec?.nazwa;
    if (spec?.nazwa) el.innerHTML = `<strong>${esc(spec.nazwa)}</strong>${spec.opis ? '<br>' + esc(spec.opis.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')) : ''}`;

    const lista = [...stan.osoby].reverse(); // ostatnio zapisani na górze
    $('#ile-zapisanych').textContent = lista.length ? `(${lista.length})` : '';
    $('#brak-zapisanych').hidden = lista.length > 0;
    $('#lista-zapisanych').innerHTML = lista.map((o) => {
      const i = info(o);
      return `<button type="button" class="wiersz" data-edytuj="${o.id}">
        <span class="wiersz__imie">${esc(o.imie)}${o.klub ? `<small>${esc(o.klub)}</small>` : ''}</span>
        <span class="wiersz__odznaki">${odznakiHTML(i, false)}${o.uwagi ? `<span class="odznaka odznaka--uwaga">${esc(o.uwagi)}</span>` : ''}</span>
        <span class="wiersz__plec">${o.plec}</span>
      </button>`;
    }).join('');
  }

  function rysujPodpowiedzi() {
    const tekst = $('#szukaj').value.trim();
    const el = $('#podpowiedzi');
    if (tekst.length < 2) { el.innerHTML = ''; return; }
    const slowa = bezPolskich(tekst).split(/\s+/);
    const trafienia = [...znani.values()]
      .filter((z) => slowa.every((s) => z.klucz.includes(s)))
      .sort((a, b) => b.liczba - a.liczba || a.imie.localeCompare(b.imie, 'pl'))
      .slice(0, 8);
    el.innerHTML = trafienia.map((z) => {
      const zapisany = stan.osoby.some((o) => o.imie === z.imie);
      return `<button type="button" class="wiersz wiersz--podpowiedz${zapisany ? ' wiersz--zapisany' : ''}" data-dodaj="${esc(z.imie)}">
        <span class="wiersz__imie">${esc(z.imie)}${z.klub ? `<small>${esc(z.klub)}</small>` : ''}</span>
        <span class="wiersz__odznaki">${zapisany ? '<span class="odznaka odznaka--ok">Już zapisany</span>' : `<span class="odznaka">${z.liczba + 1}. bieg</span>`}</span>
        <span class="wiersz__plec">${z.plec}</span>
      </button>`;
    }).join('') + `<button type="button" class="wiersz wiersz--nowy" data-nowa>
        <span class="wiersz__imie">+ Nowa osoba: „${esc(ladneImie(tekst))}”</span>
      </button>`;
  }

  function wierszMety(o) {
    const i = info(o);
    return `<button type="button" class="wiersz" data-czas="${o.id}">
      <span class="wiersz__imie">${esc(o.imie)}${o.klub ? `<small>${esc(o.klub)}</small>` : ''}</span>
      <span class="wiersz__odznaki">${o.czas ? odznakiHTML(i, true) : ''}</span>
      <span class="wiersz__czas${o.czas ? '' : ' wiersz__czas--brak'}">${o.czas || '–:––'}</span>
    </button>`;
  }

  function rysujMete() {
    const slowa = bezPolskich($('#szukaj-meta').value.trim()).split(/\s+/).filter(Boolean);
    const pasuje = (o) => slowa.every((s) => bezPolskich(o.imie).includes(s));
    const bez = stan.osoby.filter((o) => !o.czas && pasuje(o)).sort(poImieniu);
    const z = stan.osoby.filter((o) => o.czas && pasuje(o)).sort((a, b) => sekundy(a.czas) - sekundy(b.czas));
    $('#ile-bez-czasu').textContent = `(${bez.length})`;
    $('#ile-z-czasem').textContent = `(${z.length})`;
    $('#lista-bez-czasu').innerHTML = bez.map(wierszMety).join('');
    $('#lista-z-czasem').innerHTML = z.map(wierszMety).join('');
    $('#brak-meta').hidden = stan.osoby.length > 0;
  }

  function rysujPodsumowanie() {
    $('#pole-nr').value = stan.nr;
    $('#pole-data').value = stan.data;
    $('#wol-ile').textContent = stan.wolontariusze;

    const z = stan.osoby.filter((o) => o.czas);
    const inf = z.map(info);
    const staty = [
      { wartosc: stan.osoby.length, opis: 'zapisanych' },
      { wartosc: z.length, opis: 'z czasem' },
      { wartosc: stan.osoby.length - z.length, opis: 'bez czasu', uwaga: stan.osoby.length > z.length },
      { wartosc: stan.osoby.filter((o) => !znani.has(o.imie)).length, opis: 'debiutów' },
      { wartosc: inf.filter((i) => i.zyciowka).length, opis: 'życiówek' },
    ];
    $('#statystyki').innerHTML = staty.map((s) =>
      `<div class="stat${s.uwaga ? ' stat--uwaga' : ''}"><span class="stat__wartosc">${s.wartosc}</span><span class="stat__opis">${s.opis}</span></div>`).join('');

    const bez = stan.osoby.length - z.length;
    const ostrz = $('#ostrzezenie-eksport');
    ostrz.hidden = !bez;
    ostrz.textContent = bez ? `${bez} ${bez === 1 ? 'osoba nie ma' : 'osób nie ma'} wpisanego czasu – w pliku będą z pustym czasem.` : '';

    $('#wyslano').textContent = !stan.wyslano ? 'Plik nie był jeszcze wysyłany.'
      : stan.wyslano >= stan.zmieniono ? `Wysłano o ${godzina(stan.wyslano)}. Od tego czasu nic się nie zmieniło.`
      : `Wysłano o ${godzina(stan.wyslano)}, ale potem były zmiany – wyślij jeszcze raz.`;

    const grupa = (plec, tytul) => {
      const lista = stan.osoby.filter((o) => o.czas && o.plec === plec).sort((a, b) => sekundy(a.czas) - sekundy(b.czas));
      if (!lista.length) return '';
      return `<div class="ranking__grupa"><h3>${tytul}</h3>${lista.map((o, n) =>
        `<div class="ranking__wiersz"><span class="ranking__poz">${n + 1}</span><span class="ranking__imie">${esc(o.imie)} ${odznakiHTML(info(o), true)}</span><span class="ranking__czas">${o.czas}</span></div>`).join('')}</div>`;
    };
    $('#ranking').innerHTML = (grupa('K', 'Kobiety') + grupa('M', 'Mężczyźni')) || '<p class="pusto">Brak czasów.</p>';

    const archiwum = czytaj(KLUCZ_ARCHIWUM, []);
    $('#archiwum').innerHTML = archiwum.map((a, n) => `
      <div class="wiersz wiersz--archiwum">
        <span class="wiersz__imie">Bieg #${a.nr} · ${esc(dataTekst(a.data))}<small>${a.osoby.length} osób · ${a.wyslano ? 'wysłano ' + esc(dzienIGodzina(a.wyslano)) : '<span class="niewyslany">nie wysłano</span>'}</small></span>
        <span class="wiersz__akcje">
          <button type="button" class="przycisk" data-archiwum="podglad" data-n="${n}">Podgląd</button>
          <button type="button" class="przycisk" data-archiwum="wyslij" data-n="${n}">${a.wyslano ? 'Wyślij ponownie' : 'Wyślij'}</button>
          <button type="button" class="przycisk przycisk--ostrozny" data-archiwum="usun" data-n="${n}">Usuń</button>
        </span>
      </div>`).join('');
  }

  // ---------- zapisy ----------

  function dodajZnanego(imie) {
    const istniejaca = stan.osoby.find((o) => o.imie === imie);
    if (istniejaca) { toast(`${imie} już jest na liście`); return; }
    const z = znani.get(imie);
    stan.osoby.push({ id: noweId(), imie: z.imie, plec: z.plec, klub: z.klub, uwagi: '', czas: '', dodano: Date.now() });
    $('#szukaj').value = '';
    zapisz();
    toast(`Zapisano: ${imie} (${z.liczba + 1}. bieg)`);
    $('#szukaj').focus();
  }

  $('#szukaj').addEventListener('input', rysujPodpowiedzi);
  $('#szukaj').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const pierwsza = $('#podpowiedzi [data-dodaj]:not(.wiersz--zapisany)');
    const jedyna = $('#podpowiedzi').querySelectorAll('[data-dodaj]').length === 1;
    if (pierwsza && jedyna) dodajZnanego(pierwsza.dataset.dodaj);
  });
  $('#podpowiedzi').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.dodaj) dodajZnanego(b.dataset.dodaj);
    else if ('nowa' in b.dataset) otworzOsobe(null, ladneImie($('#szukaj').value));
  });
  $('#lista-zapisanych').addEventListener('click', (e) => {
    const b = e.target.closest('[data-edytuj]');
    if (b) otworzOsobe(osoba(b.dataset.edytuj));
  });

  // ---------- okno osoby (nowa / edycja) ----------

  const oknoOsoba = $('#okno-osoba');
  const formOsoba = $('#form-osoba');
  let edytowana = null;
  $('#kluby').innerHTML = kluby.map((k) => `<option value="${esc(k)}">`).join('');

  function otworzOsobe(o, imie = '') {
    edytowana = o;
    $('#osoba-tytul').textContent = o ? 'Popraw dane' : 'Nowa osoba – debiut';
    $('#osoba-imie').value = o ? o.imie : imie;
    $('#osoba-klub').value = o ? o.klub : '';
    $('#osoba-uwagi').value = o ? o.uwagi : '';
    formOsoba.plec.value = o ? o.plec : '';
    $('#osoba-blad').textContent = '';
    $('#osoba-usun').hidden = !o;
    oknoOsoba.showModal();
    if (!o) setTimeout(() => (formOsoba.plec.value ? $('#osoba-klub') : $('#osoba-imie')).focus(), 50);
  }

  formOsoba.addEventListener('submit', (e) => {
    e.preventDefault();
    const imie = ladneImie($('#osoba-imie').value);
    const plec = formOsoba.plec.value;
    const blad = !imie.includes(' ') ? 'Podaj imię i nazwisko.'
      : !plec ? 'Wybierz płeć.'
      : stan.osoby.some((x) => x.imie === imie && x !== edytowana) ? 'Ta osoba już jest na liście.'
      : '';
    $('#osoba-blad').textContent = blad;
    if (blad) return;
    const pola = { imie, plec, klub: $('#osoba-klub').value.trim(), uwagi: $('#osoba-uwagi').value.trim() };
    if (edytowana) Object.assign(edytowana, pola);
    else {
      stan.osoby.push({ id: noweId(), ...pola, czas: '', dodano: Date.now() });
      $('#szukaj').value = '';
      toast(znani.has(imie) ? `Zapisano: ${imie}` : `Zapisano: ${imie} – debiut!`);
    }
    oknoOsoba.close();
    zapisz();
  });
  $('#osoba-anuluj').addEventListener('click', () => oknoOsoba.close());
  $('#osoba-usun').addEventListener('click', () => {
    if (!edytowana) return;
    const tekst = edytowana.czas ? `Usunąć ${edytowana.imie} z listy? Ta osoba ma już wpisany czas ${edytowana.czas}.` : `Usunąć ${edytowana.imie} z listy?`;
    if (!confirm(tekst)) return;
    stan.osoby = stan.osoby.filter((x) => x !== edytowana);
    oknoOsoba.close();
    zapisz();
  });

  // ---------- meta: wpisywanie czasu ----------

  const oknoCzas = $('#okno-czas');
  let mierzona = null;
  let cyfry = '';

  // "2413" → 24:13, "10213" → 1:02:13 (cyfry wpisuje się od lewej, jak w kalkulatorze)
  function zCyfr(c) {
    const p = c.padStart(4, '0');
    const s = +p.slice(-2), m = +p.slice(-4, -2), h = +(p.slice(0, -4) || 0);
    const ok = c.length > 0 && s < 60 && (h === 0 || m < 60) && h + m + s > 0;
    return { ok, sek: h * 3600 + m * 60 + s, ekran: (h ? h + ':' : '') + p.slice(-4, -2) + ':' + p.slice(-2) };
  }

  function rysujCzas() {
    const c = zCyfr(cyfry);
    const ekran = $('#czas-ekran');
    ekran.textContent = c.ekran;
    ekran.classList.toggle('czas__ekran--pusty', !cyfry);
    let ostrz = '';
    if (cyfry && !c.ok) ostrz = 'Nieprawidłowy czas – sekundy muszą być mniejsze niż 60.';
    else if (cyfry.length >= 3 && c.ok) {
      const rt = rekordTrasy(mierzona.plec);
      const z = znani.get(mierzona.imie);
      if (c.sek < 15 * 60) ostrz = 'Poniżej 15 minut – na pewno?';
      else if (rt && c.sek < rt.czas) ostrz = `Szybciej niż rekord trasy (${S.formatCzas(rt.czas)}) – upewnij się!`;
      else if (z && Number.isFinite(z.rekord) && c.sek < z.rekord - 180) ostrz = `Ponad 3 minuty szybciej niż życiówka (${S.formatCzas(z.rekord)}) – upewnij się.`;
      else if (c.sek > 90 * 60) ostrz = 'Ponad 90 minut – na pewno?';
    }
    $('#czas-ostrzezenie').textContent = ostrz;
    $('#czas-zapisz').disabled = !c.ok;
  }

  function otworzCzas(o) {
    mierzona = o;
    cyfry = o.czas ? o.czas.replace(/:/g, '').replace(/^0+/, '') : '';
    const i = info(o);
    $('#czas-imie').textContent = o.imie;
    $('#czas-info').textContent = i.debiut ? 'Debiut' : `${i.bieg}. bieg${i.rekord ? ' · życiówka ' + S.formatCzas(i.rekord) : ''}`;
    $('#czas-usun').hidden = !o.czas;
    rysujCzas();
    oknoCzas.showModal();
  }

  function klawisz(k) {
    if (k === 'b') cyfry = cyfry.slice(0, -1);
    else if (k === 'c') cyfry = '';
    else if (cyfry.length < 5 && !(k === '0' && !cyfry)) cyfry += k;
    rysujCzas();
  }

  function zapiszCzas() {
    const c = zCyfr(cyfry);
    if (!c.ok) return;
    mierzona.czas = S.formatCzas(c.sek);
    const i = info(mierzona);
    oknoCzas.close();
    zapisz();
    toast(`${mierzona.imie}: ${mierzona.czas}${i.rekordTrasy ? ' – rekord trasy!' : i.zyciowka ? ' – życiówka!' : ''}`);
    $('#szukaj-meta').value = '';
    rysujMete();
  }

  $('#klawiatura').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) klawisz(b.dataset.k); });
  oknoCzas.addEventListener('keydown', (e) => {
    if (/^\d$/.test(e.key)) klawisz(e.key);
    else if (e.key === 'Backspace') klawisz('b');
    else if (e.key === 'Enter') { e.preventDefault(); zapiszCzas(); }
  });
  $('#czas-zapisz').addEventListener('click', zapiszCzas);
  $('#czas-anuluj').addEventListener('click', () => oknoCzas.close());
  $('#czas-usun').addEventListener('click', () => {
    if (!confirm(`Usunąć czas ${mierzona.czas} (${mierzona.imie})?`)) return;
    mierzona.czas = '';
    oknoCzas.close();
    zapisz();
  });
  $('#szukaj-meta').addEventListener('input', rysujMete);
  ['#lista-bez-czasu', '#lista-z-czasem'].forEach((s) => $(s).addEventListener('click', (e) => {
    const b = e.target.closest('[data-czas]');
    if (b) otworzCzas(osoba(b.dataset.czas));
  }));

  // ---------- podsumowanie ----------

  $('#pole-nr').addEventListener('change', (e) => { const n = parseInt(e.target.value, 10); if (n > 0) { stan.nr = n; zapisz(); } else rysuj(); });
  $('#pole-data').addEventListener('change', (e) => { if (e.target.value) { stan.data = e.target.value; zapisz(); } else rysuj(); });
  $('#wol-minus').addEventListener('click', () => { if (stan.wolontariusze > 0) { stan.wolontariusze--; zapisz(); } });
  $('#wol-plus').addEventListener('click', () => { stan.wolontariusze++; zapisz(); });

  // CSV: średnik + BOM, żeby Excel po polsku od razu dobrze otworzył
  // Wiersze pliku (to samo widać w podglądzie): najpierw z czasem od najszybszych, potem bez czasu
  const NAGLOWKI = ['Imię i nazwisko', 'Płeć', 'Klub', 'Czas', 'Uwagi'];
  function wierszePliku(s) {
    const zCzasem = s.osoby.filter((o) => o.czas).sort((a, b) => sekundy(a.czas) - sekundy(b.czas));
    const bez = s.osoby.filter((o) => !o.czas).sort(poImieniu);
    return [...zCzasem, ...bez].map((o) => [o.imie, o.plec, o.klub, o.czas, o.uwagi]);
  }
  function csv(s) {
    const pole = (v) => (/[;"\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
    return '\ufeff' + [NAGLOWKI, ...wierszePliku(s)].map((w) => w.map((x) => pole(String(x ?? ''))).join(';')).join('\r\n') + '\r\n';
  }

  function opis(s) {
    const z = s.osoby.filter((o) => o.czas).length;
    return `${U.nazwa} · bieg #${s.nr} · ${dataTekst(s.data)}\n` +
      `Uczestnicy: ${s.osoby.length}${z < s.osoby.length ? ` (z czasem: ${z})` : ''}\n` +
      `Wolontariusze: ${s.wolontariusze}`;
  }

  const plik = (s) => new File([csv(s)], `gorskie5km-bieg-${s.nr}-${s.data}.csv`, { type: 'text/csv' });

  function pobierz(f) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  // Zwraca true, gdy plik poszedł (udostępniony albo pobrany)
  async function wyslij(s) {
    const f = plik(s);
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f], title: f.name, text: opis(s) });
        return true;
      } catch (e) {
        if (e.name === 'AbortError') return false;
      }
    }
    pobierz(f);
    return true;
  }

  $('#wyslij').addEventListener('click', async () => {
    if (!stan.osoby.length) { toast('Lista jest pusta'); return; }
    if (await wyslij(stan)) { stan.wyslano = Date.now(); zapisz(false); }
  });
  $('#pobierz').addEventListener('click', () => {
    if (!stan.osoby.length) { toast('Lista jest pusta'); return; }
    pobierz(plik(stan));
  });
  // Podgląd pliku: dokładnie te wiersze, które trafią do CSV
  const oknoPodglad = $('#okno-podglad');
  function podglad(s) {
    const z = s.osoby.filter((o) => o.czas).length;
    $('#podglad-tytul').textContent = `Bieg #${s.nr} · ${dataTekst(s.data)}`;
    $('#podglad-info').textContent = `${s.osoby.length} osób (z czasem: ${z}) · wolontariusze: ${s.wolontariusze} · ` +
      (s.wyslano ? 'wysłano ' + dzienIGodzina(s.wyslano) : 'nie wysłano');
    const wiersze = wierszePliku(s);
    $('#podglad-tabela').innerHTML = !wiersze.length ? '<p class="pusto">Brak osób.</p>'
      : `<table><thead><tr>${NAGLOWKI.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${
        wiersze.map((w) => `<tr>${w.map((x, i) => `<td${i === 3 ? ' class="czas-kom"' : ''}>${esc(x || (i === 3 ? '–' : ''))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    oknoPodglad.showModal();
  }
  $('#podglad-zamknij').addEventListener('click', () => oknoPodglad.close());
  $('#podglad').addEventListener('click', () => podglad(stan));

  $('#archiwum').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-archiwum]');
    if (!b) return;
    const archiwum = czytaj(KLUCZ_ARCHIWUM, []);
    const n = +b.dataset.n;
    const a = archiwum[n];
    if (!a) return;
    const zapiszArchiwum = () => { localStorage.setItem(KLUCZ_ARCHIWUM, JSON.stringify(archiwum)); rysujPodsumowanie(); };
    if (b.dataset.archiwum === 'podglad') podglad(a);
    else if (b.dataset.archiwum === 'wyslij') {
      if (await wyslij(a)) { a.wyslano = Date.now(); zapiszArchiwum(); }
    } else if (b.dataset.archiwum === 'usun') {
      const pytanie = a.wyslano
        ? `Usunąć bieg #${a.nr} (${dataTekst(a.data)}) z tego urządzenia?`
        : `Plik z biegu #${a.nr} (${dataTekst(a.data)}) NIE został wysłany. Usunąć go na zawsze? Tego nie da się cofnąć.`;
      if (!confirm(pytanie)) return;
      archiwum.splice(n, 1);
      zapiszArchiwum();
      toast(`Usunięto bieg #${a.nr}`);
    }
  });

  $('#nowy-bieg').addEventListener('click', () => {
    if (stan.osoby.length) {
      const pytanie = stan.wyslano >= stan.zmieniono
        ? `Zamknąć bieg #${stan.nr} i zacząć nowy?`
        : `Plik z biegu #${stan.nr} nie został wysłany po ostatnich zmianach! Na pewno zacząć nowy bieg? (Stary zostanie na liście poniżej.)`;
      if (!confirm(pytanie)) return;
      const archiwum = czytaj(KLUCZ_ARCHIWUM, []);
      archiwum.unshift(stan);
      localStorage.setItem(KLUCZ_ARCHIWUM, JSON.stringify(archiwum.slice(0, ARCHIWUM_MAX)));
    }
    stan = nowyStan(stan.wolontariusze);
    zapisz(false);
    pokazKarte('zapisy');
    toast(`Nowy bieg #${stan.nr} · ${dataTekst(stan.data)}`);
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-idz]');
    if (b) pokazKarte(b.dataset.idz);
  });

  // ---------- status: internet i praca offline ----------

  let gotowyOffline = false;
  function rysujStatus() {
    const online = navigator.onLine;
    const el = $('#status');
    const o = dane.ostatni;
    // Na telefonie widać tylko "Online"/"Offline" – gotowość do pracy bez sieci pokazuje kolor kropki
    el.innerHTML = (online ? 'Online' : 'Offline') + `<span class="szeroki"> · ${gotowyOffline ? 'działa bez internetu' : 'jeszcze nie działa bez internetu'}</span>`;
    el.className = 'status' + (gotowyOffline ? ' status--ok' : ' status--uwaga');
    el.title = (gotowyOffline ? 'Działa bez internetu' : 'Jeszcze nie działa bez internetu') +
      (o ? `. Lista biegaczy: wyniki do biegu #${o.nr} (${S.formatData(o.data)})` : '');
  }
  window.addEventListener('online', rysujStatus);
  window.addEventListener('offline', rysujStatus);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      gotowyOffline = true;
      rysujStatus();
    }).catch(rysujStatus);
  }
  // Prośba, żeby Safari nie usuwało danych aplikacji
  navigator.storage?.persist?.();

  // ---------- start ----------

  zapisz(false);
  pokazKarte(karta);
  rysujStatus();
})();
