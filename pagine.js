/* PAGINE INTERNE: menu, testata che si nasconde scorrendo, viso dello sfondo che gira */
(function () {
  var t = document.getElementById('testata'), b = document.querySelector('.menu-btn'), prima = 0, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function menu(si) { t.classList.toggle('aperto', si); b.setAttribute('aria-expanded', si); b.querySelector('.vo').textContent = si ? 'Chiudi il menu' : 'Apri il menu'; document.body.style.overflow = si ? 'hidden' : ''; }
  b.addEventListener('click', function () { menu(!t.classList.contains('aperto')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && t.classList.contains('aperto')) { menu(false); b.focus(); } });
  document.querySelectorAll('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  matchMedia('(min-width: 1021px)').addEventListener('change', function () { menu(false); });
  var visi = [].slice.call(document.querySelectorAll('.segno .faccia'));
  addEventListener('scroll', function () { var y = scrollY; if (Math.abs(y - prima) > 6) { t.classList.toggle('via', y > 120 && y > prima && !t.classList.contains('aperto')); prima = y; } if (!fermo) visi.forEach(function (g) { g.style.transform = 'rotate(' + y * .06 + 'deg)'; }); }, { passive: true });
})();
