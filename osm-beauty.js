/* OSM BEAUTY: le quattro parole che cambiano scorrendo (in primo piano le scene 3D di tre.js), la fila dei mestieri, il podio con l'impresa */
(function () {
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, s = document.getElementById('campi'), fissa = s.firstElementChild, parole = [].slice.call(s.querySelectorAll('.campi-parole b')), testi = [].slice.call(s.querySelectorAll('article')), attesa = false, facce = document.querySelector('.noi-facce'), fila = document.getElementById('mestieri'), intorno = document.getElementById('intorno'), pos = 0, qui = -1;
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); } function morbida(t) { return t * t * (3 - 2 * t); }
  if (!fermo && innerHeight > 480) s.classList.add('guidata-campi');
  function misura() { var W = s.clientWidth - 2 * parseFloat(getComputedStyle(testi[0].parentNode).paddingLeft || 0); parole.forEach(function (b) { b.style.fontSize = '100px'; var w = b.offsetWidth; b.style.fontSize = Math.min(W / w * 99, innerHeight * .33) + 'px'; }); disegna(); }
  function disegna() {
    attesa = false; if (!fermo && scrollY < innerHeight) facce.style.transform = 'translateY(' + scrollY * .18 + 'px)';
    if (!s.classList.contains('guidata-campi')) return; var r = s.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    var p = tra(-r.top, 0, r.height - fissa.offsetHeight) * (parole.length - .3) - .15;
    pos = Math.max(0, Math.min(parole.length - 1, p)); pos = Math.floor(pos) + morbida(tra(pos % 1, .72, 1)) * (pos < parole.length - 1 ? 1 : 0); var ora = Math.round(pos); if (ora !== qui) { qui = ora; s.dataset.n = ora; }
    parole.forEach(function (b, i) { var dentro = i ? morbida(tra(p, i - .22, i + .16)) : 1, fuori = i < parole.length - 1 ? morbida(tra(p, i + .78, i + 1.16)) : 0;
      b.style.transform = 'translateY(' + ((1 - dentro) - fuori) * 105 + '%)'; b.style.visibility = dentro > 0 && fuori < 1 ? '' : 'hidden';
      var o = Math.min(i ? tra(p, i, i + .14) : 1, 1 - (i < parole.length - 1 ? tra(p, i + .76, i + .9) : 0)); testi[i].style.opacity = o; testi[i].style.visibility = o > 0 ? '' : 'hidden'; });
  }
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(disegna); } }, { passive: true }); addEventListener('resize', misura); if (document.fonts) document.fonts.ready.then(misura); misura();
  // la fila dei mestieri si muove con le due frecce, di tante attività quante se ne vedono intere
  var voci = [].slice.call(fila.children), frecce = document.getElementById('mestieri-frecce'), tasti = [].slice.call(frecce.children), meta = null, fermata = 0;
  function passo() { return voci[1].offsetLeft - voci[0].offsetLeft; } function fine() { return fila.scrollWidth - fila.clientWidth; }
  function stato() { var x = meta === null ? fila.scrollLeft : meta; frecce.hidden = fine() < 4; tasti[0].setAttribute('aria-disabled', x < 4); tasti[1].setAttribute('aria-disabled', x > fine() - 4); }
  frecce.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
    var verso = +b.dataset.verso, lato = parseFloat(getComputedStyle(fila).paddingLeft), intere = Math.max(1, Math.floor((fila.clientWidth - lato) / passo())), x = meta === null ? fila.scrollLeft : meta, n = verso > 0 ? Math.floor(x / passo() + .02) + intere : Math.ceil(x / passo() - .02) - intere;
    meta = Math.max(0, Math.min(fine(), n * passo())); fila.scrollTo({ left: meta, behavior: fermo ? 'auto' : 'smooth' }); stato(); });
  fila.addEventListener('scroll', function () { clearTimeout(fermata); fermata = setTimeout(function () { meta = null; stato(); }, 140); }, { passive: true }); addEventListener('resize', function () { meta = null; stato(); }); stato();
  window.Campi = { sez: s, tela: fissa, disegna: disegna, stato: function () { return pos; } };
  var cer = document.querySelectorAll('.cer'); if (innerWidth <= 760 || innerWidth <= 1020 && innerHeight > innerWidth) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { [].forEach.call(cer, function (c, i) { setTimeout(function () { c.classList.add('visto'); intorno.dataset.n = i + 1; }, i * 450); }); o.disconnect(); } }, { threshold: .5 }).observe(document.querySelector('.cerchi')); [].forEach.call(document.querySelectorAll('.intorno article'), function (a, i) { new IntersectionObserver(function (e) { if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) { a.classList.add('visto'); cer[i].classList.add('visto'); intorno.dataset.n = Math.max(+intorno.dataset.n || 0, i + 1); } }, { rootMargin: '0px 0px -28% 0px' }).observe(a); });
})();
