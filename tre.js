/* IL 3D: accende le scene della home (la via e l'attività in sezione) e della pagina OSM Beauty (le quattro aree e il podio) quando il computer le regge.
   Le scene stanno in scene3d.js (sorgente in STRUMENTI SITO/TRE). Senza 3D restano le immagini in img/attivita. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var prova = document.createElement('canvas').getContext('webgl2'); if (!prova) return; var perdi = prova.getExtension('WEBGL_lose_context'); if (perdi) perdi.loseContext();
  var pc = document.querySelector('.perchi'), box = document.getElementById('crescita'), mx = 0, my = 0;
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  function tela(dove, prima) { var c = document.createElement('canvas'); c.className = 'scena'; c.setAttribute('aria-hidden', 'true'); dove.insertBefore(c, prima); return c; }
  // gira solo mentre la sezione è sullo schermo; se la scheda grafica si arrende, tornano le immagini
  function motore(sez, c, classe, scena, prepara, passo) {
    var visibile = false, corre = false, ultimo = 0, vivo = true, conto = 0, somma = 0, k = 1;
    function giro(ora) { if (!visibile || !vivo || document.hidden) { corre = false; return; } var dt = Math.min(4, (ora - ultimo) / 16.7); ultimo = ora; passo(ora, dt);
      if (dt < 4) { somma += dt; if (++conto === 24) { if (somma / 24 > 1.18 && k > .6) { k = Math.max(.6, k * .84); scena.nitidezza(k); } conto = somma = 0; } }   // se il computer fatica, disegna un po' più piccolo e resta fluido
      requestAnimationFrame(giro); }
    function avvia() { if (!corre && visibile && vivo) { corre = true; ultimo = performance.now(); requestAnimationFrame(giro); } }
    c.addEventListener('webglcontextlost', function () { vivo = false; sez.classList.remove(classe); c.remove(); });
    prepara(); passo(0, 1); sez.classList.add(classe);
    new IntersectionObserver(function (e) { visibile = e[0].isIntersecting; avvia(); }, { rootMargin: '10% 0px' }).observe(sez); document.addEventListener('visibilitychange', avvia);
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (vivo) { prepara(); scena.nitidezza(k); passo(performance.now(), 1); } }, 80); });
  }
  function laCasa() {
    var c = tela(box, box.querySelector('.casa')), s = Scene3D.casa(c), sez = document.getElementById('risultati');
    motore(sez, c, 'con-3d', s, function () { s.misura(box.clientWidth, box.clientHeight); }, function (ora, dt) { var r = sez.getBoundingClientRect(); s.posa(+box.dataset.n || 0, Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))), mx, my, ora, dt); });
  }
  function laVia() {
    var fissa = pc.querySelector('.perchi-fissa'), c = tela(fissa, fissa.querySelector('h2')), s = Scene3D.via(c), v = window.Via, mira = -1;
    v.voci.forEach(function (li, i) { li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') mira = i; }); li.addEventListener('pointerleave', function () { if (mira === i) mira = -1; }); });
    // un negozio alla volta, nei momenti liberi; poi un giro di prova lungo la strada, così scorrendo non ci sono scatti
    var giro = 0; (function costruisci() { if (s.pezzo()) return calma(costruisci); if (!giro) prepara(); if (giro < 6) { s.posa(-giro++ * v.passo() * 2, v.voci.map(function () { return 1; }), .5, 0); return calma(costruisci); } accendi(); })();
    function prepara() { s.misura(fissa.clientWidth, fissa.clientHeight, v.passo(), parseFloat(getComputedStyle(v.voci[0]).height) - v.passo() + 16); }
    function accendi() { motore(pc, c, 'con-3d', s, prepara, function (ora) { v.disegna(); var k = v.stato(); s.posa(k.x0, k.luci, k.q, ora, mira); }); }
  }
  function leAree() {
    var v = window.Campi, c = tela(v.tela, v.tela.querySelector('.campi-testi')), s = Scene3D.aree(c); (function costruisci() { if (s.pezzo()) return calma(costruisci); motore(v.sez, c, 'con-3d', s, function () { s.misura(v.tela.clientWidth, v.tela.clientHeight); }, function (ora, dt) { v.disegna(); s.posa(v.stato(), mx, my, ora, dt); }); })();
  }
  function ilPodio() {
    var sez = document.getElementById('intorno'), b = sez.querySelector('.cerchi'), c = tela(b, b.firstChild), s = Scene3D.podio(c); motore(sez, c, 'con-3d', s, function () { s.misura(b.clientWidth, b.clientHeight); }, function (ora, dt) { s.posa(+sez.dataset.n || 0, mx, my, ora, dt); });
  }
  function carica() {
    var j = document.createElement('script'); j.src = 'scene3d.js'; j.onload = function () {
      var pronto = document.fonts ? document.fonts.load('800 40px Archivo') : Promise.resolve();
      pronto.then(function () { if (box) calma(laCasa); if (window.Via && pc.classList.contains('guidata')) calma(laVia); if (window.Campi && window.Campi.sez.classList.contains('guidata-campi')) calma(leAree); if (window.Campi) calma(ilPodio); });
    }; document.head.appendChild(j);
  }
  function calma(f) { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 200); }
  if (document.readyState === 'complete') calma(carica); else addEventListener('load', function () { calma(carica); });
})();
