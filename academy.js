/* ACADEMY BEAUTY: il giorno in aula si stringe fino al suo posto nel mese, materie, date passate, richiesta di informazioni */
(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var scena = $('.ac-scena'); if (!scena) return;
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fissa = $('.ac-fissa'), lastra = $('.ac-lastra'), scritta = $('.ac-lastra > div'), testo = $('.ac-testo'), aula = $('.ac-giorni .aula'), giorni = $$('.ac-giorni i:not(.aula)'), posto = null, attesa = false;
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function morbida(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function misura() {
    var si = !fermo && innerHeight > 560; scena.classList.toggle('guidata-ac', si); posto = null;
    if (si) { var f = fissa.getBoundingClientRect(), a = aula.getBoundingClientRect(); posto = { t: a.top - f.top, r: f.right - a.right, b: f.bottom - a.bottom, l: a.left - f.left }; }
    else { [lastra, scritta, testo].forEach(function (x) { x.removeAttribute('style'); }); giorni.forEach(function (g) { g.classList.add('acceso'); }); }
    disegna();
  }
  function disegna() {
    attesa = false; if (!posto) return;
    var r = scena.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    var p = tra(-r.top, 0, r.height - fissa.offsetHeight), k = morbida(tra(p, .12, .56)), q = tra(p, .28, .44);
    lastra.style.clipPath = 'inset(' + posto.t * k + 'px ' + posto.r * k + 'px ' + posto.b * k + 'px ' + posto.l * k + 'px)';
    lastra.style.visibility = k === 1 ? 'hidden' : '';
    scritta.style.opacity = 1 - tra(p, .14, .27); scritta.style.transform = 'translateY(' + tra(p, .1, .3) * -40 + 'px)';
    testo.style.opacity = q; testo.style.transform = 'translateX(' + (1 - q) * -50 + 'px)';
    var n = Math.round(tra(p, .56, .9) * giorni.length);
    giorni.forEach(function (g, i) { g.classList.toggle('acceso', (i + giorni.length - 14) % giorni.length < n); });   // si accendono dal giorno dopo l'aula
  }
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(disegna); } }, { passive: true });
  addEventListener('resize', misura); addEventListener('load', misura); if (document.fonts) document.fonts.ready.then(misura); misura();

  /* materie */
  var tasti = $$('.ac-parole button'), nome = $('#ac-nome'), dom = $('#ac-risponde');
  tasti.forEach(function (b) { b.addEventListener('click', function () {
    tasti.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); nome.textContent = b.textContent; dom.textContent = b.dataset.domanda;
    dom.classList.remove('cambia'); void dom.offsetWidth; dom.classList.add('cambia');
  }); });

  /* date: quelle passate si spengono, la prossima è in evidenza */
  var o = new Date(), oggi = o.getFullYear() + '-' + ('0' + (o.getMonth() + 1)).slice(-2) + '-' + ('0' + o.getDate()).slice(-2), trovata = false;
  $$('.ac-date li').forEach(function (li, i) {
    li.style.setProperty('--i', i); var t = li.querySelector('time'); if (!t) return;
    if (t.dateTime < oggi) li.classList.add('passata'); else if (!trovata) { trovata = true; li.classList.add('prossima'); }
  });
  var date = $('.ac-date'); new IntersectionObserver(function (e, oss) { if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) { date.classList.add('visto'); oss.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(date);

  /* "Chiedi informazioni": porta al modulo con la casella già spuntata */
  $('#ac-chiedi').addEventListener('click', function () { $('#info-academy').checked = true; setTimeout(function () { $('#nome').focus({ preventScroll: true }); }, 900); });
})();
