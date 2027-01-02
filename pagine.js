/* PAGINE INTERNE: menu, testata che si nasconde scorrendo, viso dello sfondo che gira */
(function () {
  var t = document.getElementById('testata'), b = document.querySelector('.menu-btn'), prima = 0, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function menu(si) { t.classList.toggle('aperto', si); b.setAttribute('aria-expanded', si); b.querySelector('.vo').textContent = si ? 'Chiudi il menu' : 'Apri il menu'; document.body.style.overflow = si ? 'hidden' : ''; }
  b.addEventListener('click', function () { menu(!t.classList.contains('aperto')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && t.classList.contains('aperto')) { menu(false); b.focus(); } });
  document.querySelectorAll('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  matchMedia('(min-width: 1021px)').addEventListener('change', function () { menu(false); });
  document.querySelectorAll('.modi, .persone figure').forEach(function (x) { new IntersectionObserver(function (e, o) { if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) { x.classList.add('visto'); o.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(x); });
  if (matchMedia('(hover: none)').matches) document.querySelectorAll('.persone figure').forEach(function (x) { new IntersectionObserver(function (e) { x.classList.toggle('colore', e[0].isIntersecting); }, { rootMargin: '-35% 0px -35% 0px' }).observe(x); });
  // le quattro aree di OSM Beauty: se ne apre una alla volta
  var aree = [].slice.call(document.querySelectorAll('#aree article'));
  aree.forEach(function (a) { a.addEventListener('click', function (e) { if (e.target.closest('a')) return; aree.forEach(function (x) { x.classList.toggle('aperta', x === a); x.querySelector('button').setAttribute('aria-expanded', x === a); }); }); });
  var visi = [].slice.call(document.querySelectorAll('.segno'));
  var attesa = false; addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(passo); } }, { passive: true });
  function passo() { attesa = false; var y = scrollY; if (Math.abs(y - prima) > 6) { t.classList.toggle('via', y > 120 && y > prima && !t.classList.contains('aperto')); prima = y; } if (!fermo) visi.forEach(function (g) { g.style.transform = 'rotate(' + y * .06 + 'deg)'; }); }
})();
