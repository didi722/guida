// Home: la fila degli articoli del blog. Si scorre con le frecce, con due dita sul trackpad, con il dito sul telefono e con le frecce della tastiera.
// Senza JavaScript resta una fila che scorre da sola con il trackpad o il tocco (le frecce restano nascoste).
(function () {
  'use strict';
  var root = document.querySelector('[data-post-rail]');
  if (!root) return;
  var track = root.querySelector('[data-post-track]');
  var nav = root.querySelector('[data-post-nav]');
  if (!track || !nav) return;
  var prev = nav.querySelector('[data-post="prev"]');
  var next = nav.querySelector('[data-post="next"]');
  var cards = Array.prototype.slice.call(track.children);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function overflows() { return track.scrollWidth - track.clientWidth > 4; }
  function update() {
    nav.hidden = !overflows();
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  }
  function indexNow() {
    var x = track.scrollLeft + 4;
    for (var i = 0; i < cards.length; i++) if (cards[i].offsetLeft + cards[i].offsetWidth / 2 > x) return i;
    return cards.length - 1;
  }
  function goTo(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    var left = Math.max(0, cards[i].offsetLeft - track.offsetLeft);
    if (track.scrollTo) track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    else track.scrollLeft = left;
  }
  prev.addEventListener('click', function () { goTo(indexNow() - 1); });
  next.addEventListener('click', function () { goTo(indexNow() + 1); });
  track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', update);
  track.tabIndex = 0; // con la tastiera: ← → fanno scorrere la fila
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(indexNow() + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(indexNow() - 1); }
  });
  update();
})();
