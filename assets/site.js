(function () {
  var SPEICHER = 'videoquelle'; // merkt sich, ob der Besucher Bunny oder YouTube bevorzugt

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // --- Player-Inhalte ---------------------------------------------------
  function bunnyHtml(box) {
    return '<iframe src="' + esc(box.getAttribute('data-bunny')) + '" title="' + esc(box.getAttribute('data-titel')) +
      '" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }
  // YouTube wird erst nach Klick geladen (datenschutzfreundlich)
  function youtubeVorschauHtml(box) {
    return '<div class="yt-facade" role="button" tabindex="0" aria-label="Video über YouTube abspielen">' +
      '<img src="' + esc(box.getAttribute('data-bild')) + '" alt="">' +
      '<span class="play-knopf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>' +
      '<span class="yt-hinweis">Dieses Video wird über YouTube abgespielt. Mit dem Klick werden Daten an YouTube übertragen.</span></div>';
  }
  function starteYoutube(facade) {
    var box = facade.closest('.player-box');
    var id = box && box.getAttribute('data-yt');
    if (!/^[\w-]{11}$/.test(id || '')) return;
    facade.parentNode.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&rel=0" title="' + esc(box.getAttribute('data-titel')) +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  }

  function verfuegbar(box, quelle) {
    if (quelle === 'bunny') return !!box.getAttribute('data-bunny');
    if (quelle === 'youtube') return /^[\w-]{11}$/.test(box.getAttribute('data-yt') || '');
    return false;
  }
  function aktuelleQuelle(box) {
    var k = box.querySelector('.quellen button.aktiv');
    return k ? k.getAttribute('data-quelle') : '';
  }

  function setzeQuelle(box, quelle) {
    if (!verfuegbar(box, quelle) || aktuelleQuelle(box) === quelle) return;
    box.querySelector('.player').innerHTML = quelle === 'bunny' ? bunnyHtml(box) : youtubeVorschauHtml(box);
    box.querySelectorAll('.quellen button').forEach(function (k) {
      var an = k.getAttribute('data-quelle') === quelle;
      k.classList.toggle('aktiv', an);
      k.setAttribute('aria-pressed', an ? 'true' : 'false');
    });
  }

  // gespeicherte Vorliebe beim Laden anwenden
  var vorliebe = null;
  try { vorliebe = localStorage.getItem(SPEICHER); } catch (e) {}
  if (vorliebe) {
    document.querySelectorAll('.player-box').forEach(function (box) { setzeQuelle(box, vorliebe); });
  }

  // --- Klicks -----------------------------------------------------------
  document.addEventListener('click', function (e) {
    var knopf = e.target.closest('.quellen button');
    if (knopf && !knopf.disabled) {
      var q = knopf.getAttribute('data-quelle');
      setzeQuelle(knopf.closest('.player-box'), q);
      try { localStorage.setItem(SPEICHER, q); } catch (err) {}
      return;
    }
    var yt = e.target.closest('.yt-facade');
    if (yt) { starteYoutube(yt); return; }
    var mehr = e.target.closest('.mehr-knopf');
    if (mehr) {
      var box = mehr.closest('.beschreibung');
      var offen = box.classList.toggle('offen');
      mehr.textContent = offen ? 'Weniger anzeigen' : 'Mehr anzeigen';
    }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('yt-facade')) {
      e.preventDefault();
      starteYoutube(e.target);
    }
  });

  // "Mehr anzeigen" nur bei langen Beschreibungen zeigen
  document.querySelectorAll('.beschreibung').forEach(function (box) {
    var text = box.querySelector('.beschreibung-text');
    var knopf = box.querySelector('.mehr-knopf');
    if (!text || !knopf) return;
    if (text.scrollHeight > text.clientHeight + 4) text.classList.add('lang');
    else knopf.hidden = true;
  });

  // Suchleiste + Längen-Knöpfe auf Kategorie-, Reihen- und Längenseiten: filtert die Karten sofort
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  document.querySelectorAll('.filterleiste').forEach(function (leiste) {
    var bereich = leiste.closest('section') || document;
    var feld = leiste.querySelector('input');
    var leer = bereich.querySelector('.filter-leer');
    var knoepfe = leiste.querySelectorAll('.laenge-knoepfe button');
    var karten = Array.prototype.slice.call(bereich.querySelectorAll('.raster .karte[data-such]'));
    var laenge = '';
    karten.forEach(function (k) { k._such = norm(k.getAttribute('data-such')); });

    function filtern() {
      var woerter = norm(feld.value).split(/\s+/).filter(Boolean);
      var sichtbar = 0;
      karten.forEach(function (k) {
        var ok = (!laenge || k.getAttribute('data-laenge') === laenge) &&
          woerter.every(function (w) { return k._such.indexOf(w) !== -1; });
        k.hidden = !ok;
        if (ok) sichtbar++;
      });
      if (leer) leer.hidden = sichtbar > 0;
    }
    feld.addEventListener('input', filtern);
    knoepfe.forEach(function (b) {
      b.addEventListener('click', function () {
        laenge = b.getAttribute('data-laenge');
        knoepfe.forEach(function (x) { x.classList.toggle('aktiv', x === b); });
        filtern();
      });
    });
  });
})();
