// Mapa trasy (Leaflet). Ślad pętli jest w dane/trasa.js.
(function () {
  const el = document.getElementById('mapa');
  if (!el || !window.L || !window.TRASA) return;

  const mapa = L.map(el, {
    scrollWheelZoom: false,
    zoomSnap: 0.25,
    // Na dotyku jeden palec przewija stronę, nie mapę. Zoom szczypaniem i +/− zostają.
    dragging: !L.Browser.mobile,
  });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(mapa);

  const css = getComputedStyle(document.documentElement);
  const kolor = css.getPropertyValue('--zielony').trim() || '#1F7A4D';
  const ciemny = css.getPropertyValue('--ciemny').trim() || '#0E3B27';
  const linia = L.polyline(window.TRASA, { color: kolor, weight: 5, opacity: 0.9, lineJoin: 'round' }).addTo(mapa);

  const start = window.TRASA[0];
  L.marker(start, {
    icon: L.divIcon({ className: 'mapa__start', html: '<span>Start / Meta</span>', iconSize: null }),
    keyboard: false,
  }).addTo(mapa);
  L.circleMarker(start, { radius: 7, color: '#fff', weight: 3, fillColor: ciemny, fillOpacity: 1 }).addTo(mapa);

  // Dopasowanie do szerokości kontenera: mniejszy margines na wąskim ekranie,
  // ułamkowy zoom (zoomSnap) i ponowne dopasowanie po zmianie rozmiaru/obrocie.
  const dopasuj = () => {
    mapa.invalidateSize();
    const m = el.clientWidth < 600 ? 24 : 40;
    mapa.fitBounds(linia.getBounds(), { padding: [m, m] });
  };
  dopasuj();
  if (window.ResizeObserver) {
    let szer = el.clientWidth, wys = el.clientHeight;
    new ResizeObserver(() => {
      if (el.clientWidth === szer && el.clientHeight === wys) return;
      szer = el.clientWidth; wys = el.clientHeight;
      dopasuj();
    }).observe(el);
  }
})();
