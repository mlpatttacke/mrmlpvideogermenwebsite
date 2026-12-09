(function () {
  var feld = document.getElementById('suchfeld');
  var ziel = document.getElementById('treffer');
  var info = document.getElementById('suchinfo');
  var daten = window.SUCHINDEX || [];
  var filterKat = document.getElementById('filter-kat');
  var filterLaenge = document.getElementById('filter-laenge');

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  daten.forEach(function (v) { v._such = norm([v.t, v.k, v.s, v.g, v.x].join(' ')); v._titel = norm(v.t); });

  function karte(v) {
    var bild = v.b ? '<img src="' + esc(v.b) + '" alt="" loading="lazy">' : '<div class="platzhalter">' + esc(v.k) + '</div>';
    var dauer = v.l ? '<span class="dauer">' + esc(v.l) + '</span>' : '';
    return '<a class="karte" href="' + esc(v.u) + '" style="--k:' + esc(v.f) + '">' +
      '<div class="thumb">' + bild + dauer + '</div>' +
      '<div class="karte-text"><h3>' + esc(v.t) + '</h3>' +
      (v.s ? '<p class="reihe-label">' + esc(v.s) + '</p>' : '') +
      '<p class="meta"><span class="kat"><i></i>' + esc(v.k) + '</span><time datetime="' + esc(v.i) + '">' + esc(v.d) + '</time></p></div></a>';
  }

  function suchen() {
    var woerter = norm(feld.value).split(/\s+/).filter(Boolean);
    var kat = filterKat ? filterKat.value : '';
    var laenge = filterLaenge ? filterLaenge.value : '';
    var treffer = daten.filter(function (v) {
      if (kat && v.k !== kat) return false;
      if (laenge && v.m !== laenge) return false;
      return woerter.every(function (w) { return v._such.indexOf(w) !== -1; });
    });
    // Titeltreffer zuerst, sonst neueste zuerst (Reihenfolge des Index)
    if (woerter.length) {
      treffer.sort(function (a, b) {
        var at = woerter.every(function (w) { return a._titel.indexOf(w) !== -1; }) ? 0 : 1;
        var bt = woerter.every(function (w) { return b._titel.indexOf(w) !== -1; }) ? 0 : 1;
        return at - bt;
      });
    }
    ziel.innerHTML = treffer.map(karte).join('');
    if (woerter.length) info.textContent = treffer.length + ' Treffer für „' + feld.value.trim() + '“';
    else if (kat || laenge) info.textContent = treffer.length + (treffer.length === 1 ? ' Video' : ' Videos') + ', neueste zuerst';
    else info.textContent = 'Alle ' + daten.length + ' Videos, neueste zuerst';
    if (!treffer.length) ziel.innerHTML = '<p class="leer-hinweis">Keine passenden Videos gefunden.</p>';
    var url = new URL(location.href);
    [['q', feld.value.trim()], ['kat', kat], ['laenge', laenge]].forEach(function (p) {
      if (p[1]) url.searchParams.set(p[0], p[1]); else url.searchParams.delete(p[0]);
    });
    history.replaceState(null, '', url);
  }

  var params = new URLSearchParams(location.search);
  feld.value = params.get('q') || '';
  if (filterKat) { filterKat.value = params.get('kat') || ''; filterKat.addEventListener('change', suchen); }
  if (filterLaenge) { filterLaenge.value = params.get('laenge') || ''; filterLaenge.addEventListener('change', suchen); }
  feld.addEventListener('input', suchen);
  suchen();
})();
