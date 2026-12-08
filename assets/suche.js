(function () {
  var feld = document.getElementById('suchfeld');
  var ziel = document.getElementById('treffer');
  var info = document.getElementById('suchinfo');
  var daten = window.SUCHINDEX || [];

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
      '<p class="meta"><span class="kat"><i></i>' + esc(v.k) + '</span><time datetime="' + esc(v.i) + '">' + esc(v.d) + '</time></p></div></a>';
  }

  function suchen() {
    var woerter = norm(feld.value).split(/\s+/).filter(Boolean);
    var treffer = daten.filter(function (v) {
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
    info.textContent = woerter.length
      ? treffer.length + (treffer.length === 1 ? ' Treffer' : ' Treffer') + ' für „' + feld.value.trim() + '“'
      : 'Alle ' + daten.length + ' Videos, neueste zuerst';
    var url = new URL(location.href);
    if (feld.value.trim()) url.searchParams.set('q', feld.value.trim()); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }

  feld.value = new URLSearchParams(location.search).get('q') || '';
  feld.addEventListener('input', suchen);
  suchen();
})();
