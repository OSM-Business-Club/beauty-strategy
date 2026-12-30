/* SETTORE: ogni pallina vale 100 imprese. I numeri e le fonti sono scritti nella pagina: qui c'è solo il disegno. */
(function () {
  var sez = document.querySelector('.settore'); if (!sez || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.getElementById('palline'), x = cv.getContext('2d'), fissa = sez.querySelector('.settore-fissa'), voci = [].slice.call(sez.querySelectorAll('.settore-passi li'));
  var N = [933, 490, 96], ORO = 2.399963, P = [];
  N.forEach(function (n, g) { for (var i = 0; i < n; i++) P.push({ g: g, i: i, r: Math.sqrt((i + .5) / n), a: i * ORO, d: Math.random(), e: Math.random() * 6.28, soli: (i * .61803) % 1 < .443 }); });
  sez.classList.add('settore-vivo');
  var W, H, alta, qs = -1, vista = false, corre = false, ultimo = 0, tempo = 0;
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function morb(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  function misura() { W = fissa.clientWidth; H = fissa.clientHeight; alta = W <= 760 || W <= 1020 && H > W; var d = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); avvia(); }
  // centro e raggio dei tre gruppi a ogni passo: l'area del cerchio segue il numero di imprese
  function posti() {
    if (alta) { var u = Math.min(W * .4, H * .21), cy = H * .3; return [[[W / 2, cy, u], [W * .3, cy - u * .12, u * .74], [W * .27, cy - u * .1, u * .62], [W / 2, cy, u]], [[W * 1.4, cy, u * .7], [W * .76, cy + u * .35, u * .536], [W * .7, cy + u * .1, u * .45], [W * 1.5, cy, u * .4]], [[W * 1.4, cy, u * .2], [W * 1.3, cy, u * .2], [W * .5, cy + u * .93, u * .2], [W * .5, H * 1.2, u * .2]]]; }
    var R = Math.min(H * .39, W * .235), c = W * .71, y = H * .52;
    // due cerchi che si toccano, dentro lo spazio libero a destra del testo; il terzo nell'angolo in alto
    var r1 = Math.min(W * .165, H * .265), r2 = r1 * .7247, r3 = r1 * .3207, di = r1 + r2 + 12, dx = Math.min(W * .46 - r1 - r2, di * .8), dy = Math.sqrt(di * di - dx * dx);
    var x1 = W * .51 + (W * .46 - r1 - r2 - dx) / 2 + r1, y1 = y - (r1 + dy + r2) / 2 + r1, x3 = x1 + (r1 + r3 + 14) * .86, y3 = y1 - (r1 + r3 + 14) * .51;
    return [[[c, y, R], [x1, y1, r1], [x1, y1, r1], [c, y, R]], [[W + R, y, r2], [x1 + dx, y1 + dy, r2], [x1 + dx, y1 + dy, r2], [W + R, y + R, r2]], [[W + R, 0, r3], [W + R, -R, r3], [x3, y3, r3], [W + R, -R, r3]]];
  }
  // un timbro già colorato per gruppo: copiarlo costa molto meno che ridisegnare 1.519 cerchi
  var TIMBRI = ['#f07fb2', '#ffffff', '#ffc9df'].map(function (c) { var t = document.createElement('canvas'), y = t.getContext('2d'); t.width = t.height = 32; y.fillStyle = c; y.beginPath(); y.arc(16, 16, 15.5, 0, 6.2832); y.fill(); return t; });
  function giro(ora) {
    var dt = Math.min(50, ora - ultimo) / 1000; ultimo = ora; tempo += dt;
    var q = tra(-sez.getBoundingClientRect().top, 0, sez.offsetHeight - H) * 3.6 ; qs = qs < 0 || Math.abs(q - qs) > 2 ? q : qs + (q - qs) * (1 - Math.exp(-dt * 20));
    var passo = Math.min(3, Math.floor(qs + .35)); if (sez.dataset.passo !== String(passo)) { sez.dataset.passo = passo; voci.forEach(function (li, i) { li.classList.toggle('ora', i === passo); li.classList.toggle('fatto', i < passo); }); }
    var s = posti(), da = Math.min(3, Math.floor(qs)), a = Math.min(3, da + 1), f = qs - da, entra = tra(-sez.getBoundingClientRect().top, -H * .75, -H * .05), soli = morb(tra(qs, 2.65, 3.05));
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i], g = p.g, A = s[g][da], B = s[g][a], k = morb(tra(f, .3 + p.d * .3, .7 + p.d * .3)), R = A[2] + (B[2] - A[2]) * k, an = p.a + tempo * .05, sp = Math.sin(3.1416 * k) * 60 + (1 - morb(tra(entra, p.d * .5, .5 + p.d * .5))) * W * .5;
      var px = A[0] + (B[0] - A[0]) * k + Math.cos(an) * p.r * R + Math.cos(p.e) * sp, py = A[1] + (B[1] - A[1]) * k + Math.sin(an) * p.r * R + Math.sin(p.e) * sp;
      var ra = R / Math.sqrt(N[g]) * .78 * (1 + .1 * Math.sin(tempo * 1.7 + p.e)), t = TIMBRI[g]; if (!g && soli) { ra *= p.soli ? 1 + soli * .16 : 1 - soli * .35; if (p.soli && soli > .5) t = TIMBRI[1]; }
      if (px < -ra || px > W + ra || py < -ra || py > H + ra) continue;
      x.globalAlpha = !g && soli && !p.soli ? 1 - soli * .62 : 1; x.drawImage(t, px - ra, py - ra, ra * 2, ra * 2);
    }
    x.globalAlpha = 1;
    if (vista && !document.hidden) requestAnimationFrame(giro); else corre = false;
  }
  function avvia() { if (!corre && vista) { corre = true; ultimo = performance.now(); requestAnimationFrame(giro); } }
  new IntersectionObserver(function (e) { vista = e[0].isIntersecting; avvia(); }, { rootMargin: '10% 0px' }).observe(sez);
  document.addEventListener('visibilitychange', avvia); addEventListener('resize', misura); misura();
})();
