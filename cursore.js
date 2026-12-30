/* IL CURSORE: la O di OSM Beauty (img/cursore.svg, in stile.css) e un anello rosa che la insegue con un po' di ritardo.
   Solo con il mouse. Sui campi da compilare resta il cursore per scrivere. */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var TASTI = 'a, button, summary, label, select, input[type=checkbox], input[type=radio], input[type=range], [role=button], .via li';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var a = document.createElement('div'), x = 0, y = 0, ax = 0, ay = 0, k = 1, mk = 1, giu = false, dentro = false, corre = false, ultimo = 0, nato = false;
  a.className = 'anello-cursore'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = '<i></i>'; document.body.appendChild(a);
  function giro(ora) {
    var dt = Math.min(50, ora - ultimo) / 1000; ultimo = ora; var p = 1 - Math.exp(-dt * 9), q = 1 - Math.exp(-dt * 14), dx = x - ax, dy = y - ay;
    ax += dx * p; ay += dy * p; mk = giu ? .7 : dentro ? 1.55 : 1; k += (mk - k) * q;
    var v = Math.min(.32, Math.hypot(dx, dy) / 420), g = Math.atan2(dy, dx);      // quando corre si allunga nella direzione del movimento
    a.style.transform = 'translate3d(' + ax.toFixed(2) + 'px,' + ay.toFixed(2) + 'px,0) rotate(' + g.toFixed(3) + 'rad) scale(' + (k * (1 + v)).toFixed(3) + ',' + (k * (1 - v)).toFixed(3) + ')';
    if (Math.abs(dx) + Math.abs(dy) > .1 || Math.abs(mk - k) > .004) requestAnimationFrame(giro); else corre = false;
  }
  function avvia() { if (!corre) { corre = true; ultimo = performance.now(); requestAnimationFrame(giro); } }
  function guarda(t) {
    if (!t || !t.closest) return; var casa = t.closest('dialog[open]') || document.body; if (a.parentNode !== casa) casa.appendChild(a);   // una finestra aperta sta sopra a tutto: l'anello ci entra
    dentro = !!t.closest(TASTI); a.classList.toggle('tocca', dentro); a.classList.toggle('scrive', !!t.closest('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range])'));
  }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!nato) { nato = true; ax = x; ay = y; } a.classList.add('vivo'); guarda(e.target); avvia();
  }, { passive: true });
  addEventListener('scroll', function () { if (nato && !corre) { guarda(document.elementFromPoint(x, y)); avvia(); } }, { passive: true });
  addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { giu = true; avvia(); } }, { passive: true }); addEventListener('pointerup', function () { giu = false; avvia(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { a.classList.remove('vivo'); nato = false; });
})();
