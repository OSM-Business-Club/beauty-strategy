/* SETTORE: ogni pallina vale 100 imprese. I numeri e le fonti sono scritti nella pagina: qui c'è solo il disegno.
   Le 1.519 palline si disegnano in un colpo solo con la scheda grafica; senza WebGL si copiano una per una. */
(function () {
  var sez = document.querySelector('.settore'); if (!sez || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.getElementById('palline'), gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true }), x = gl ? null : cv.getContext('2d'), fissa = sez.querySelector('.settore-fissa'), voci = [].slice.call(sez.querySelectorAll('.settore-passi li'));
  var N = [933, 490, 96], ORO = 2.399963, P = [], COLORI = [[240, 127, 178], [255, 255, 255], [255, 201, 223]];
  N.forEach(function (n, g) { for (var i = 0; i < n; i++) P.push({ g: g, r: Math.sqrt((i + .5) / n), a: i * ORO, d: Math.random(), e: Math.random() * 6.28, soli: (i * .61803) % 1 < .443 }); });
  var dati = new Float32Array(P.length * 7), U = {}, acceso = false;
  sez.classList.add('settore-vivo');
  var W, H, D, alta, qs = -1, vista = false, corre = false, ultimo = 0, tempo = 0;
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function morb(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  var pr = gl && gl.createProgram(); if (gl) [[gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec2 r;uniform float d;varying vec4 k;varying float z;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);z=p.z*2.*d+2.;gl_PointSize=z;k=c;}'], [gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 k;varying float z;void main(){float m=clamp((.5-length(gl_PointCoord-.5))*z,0.,1.)*k.a;gl_FragColor=vec4(k.rgb*m,m);}']].forEach(function (s, i, l) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(pr, o); if (i === l.length - 1) gl.linkProgram(pr); });
  function accendi() {
    acceso = true; gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, dati.byteLength, gl.DYNAMIC_DRAW);
    [['p', 3, 0], ['c', 4, 12]].forEach(function (a) { var l = gl.getAttribLocation(pr, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 28, a[2]); }); U.r = gl.getUniformLocation(pr, 'r'); U.d = gl.getUniformLocation(pr, 'd');
  }
  function misura() { W = fissa.clientWidth; H = fissa.clientHeight; alta = W <= 760 || W <= 1020 && H > W; D = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * D; cv.height = H * D; if (gl) gl.viewport(0, 0, cv.width, cv.height); else x.setTransform(D, 0, 0, D, 0, 0); avvia(); }
  // centro e raggio dei tre gruppi a ogni passo: l'area del cerchio segue il numero di imprese
  function posti() {
    if (alta) { var u = Math.min(W * .4, H * .2), cy = H * .29; return [[[W / 2, cy, u], [W * .3, cy - u * .12, u * .74], [W * .27, cy - u * .1, u * .62], [W / 2, cy, u]], [[W * 1.4, cy, u * .7], [W * .76, cy + u * .35, u * .536], [W * .7, cy + u * .1, u * .45], [W * 1.5, cy, u * .4]], [[W * 1.4, cy, u * .2], [W * 1.3, cy, u * .2], [W * .49, cy + u * .72, u * .2], [W * .5, H * 1.2, u * .2]]]; }
    var R = Math.min(H * .39, W * .235), c = W * .71, y = H * .52;
    // due cerchi che si toccano, dentro lo spazio libero a destra del testo; il terzo nell'angolo in alto
    var r1 = Math.min(W * .165, H * .265), r2 = r1 * .7247, r3 = r1 * .3207, di = r1 + r2 + 12, dx = Math.min(W * .46 - r1 - r2, di * .8), dy = Math.sqrt(di * di - dx * dx);
    var x1 = W * .51 + (W * .46 - r1 - r2 - dx) / 2 + r1, y1 = y - (r1 + dy + r2) / 2 + r1, x3 = x1 + (r1 + r3 + 14) * .86, y3 = y1 - (r1 + r3 + 14) * .51;
    return [[[c, y, R], [x1, y1, r1], [x1, y1, r1], [c, y, R]], [[W + R, y, r2], [x1 + dx, y1 + dy, r2], [x1 + dx, y1 + dy, r2], [W + R, y + R, r2]], [[W + R, 0, r3], [W + R, -R, r3], [x3, y3, r3], [W + R, -R, r3]]];
  }
  function giro(ora) {
    var dt = Math.min(50, ora - ultimo) / 1000, su = -sez.getBoundingClientRect().top; ultimo = ora; tempo += dt;
    var q = tra(su, 0, sez.offsetHeight - H) * 3.6; qs = qs < 0 || Math.abs(q - qs) > 2 ? q : qs + (q - qs) * (1 - Math.exp(-dt * 20));
    var s = posti(), da = Math.min(3, Math.floor(qs)), a = Math.min(3, da + 1), f = qs - da, entra = tra(su, -H * .75, -H * .05), soli = morb(tra(qs, 2.65, 3.05)), j = 0;
    if (!gl) x.clearRect(0, 0, W, H);
    for (var i = 0; i < P.length; i++) {
      var p = P[i], g = p.g, A = s[g][da], B = s[g][a], k = morb(tra(f, .3 + p.d * .3, .7 + p.d * .3)), R = A[2] + (B[2] - A[2]) * k, an = p.a + tempo * .05, sp = Math.sin(3.1416 * k) * 60 + (1 - morb(tra(entra, p.d * .5, .5 + p.d * .5))) * W * .5;
      var px = A[0] + (B[0] - A[0]) * k + Math.cos(an) * p.r * R + Math.cos(p.e) * sp, py = A[1] + (B[1] - A[1]) * k + Math.sin(an) * p.r * R + Math.sin(p.e) * sp;
      var ra = R / Math.sqrt(N[g]) * .78 * (1 + .1 * Math.sin(tempo * 1.7 + p.e)), c = COLORI[g], bianco = g ? 0 : p.soli ? soli : 0; if (!g && soli) ra *= p.soli ? 1 + soli * .16 : 1 - soli * .35;
      if (px < -ra || px > W + ra || py < -ra || py > H + ra) continue;
      var op = !g && !p.soli ? 1 - soli * .62 : 1, r = c[0] + (255 - c[0]) * bianco, v = c[1] + (255 - c[1]) * bianco, b = c[2] + (255 - c[2]) * bianco;
      if (gl) { dati[j++] = px; dati[j++] = py; dati[j++] = ra; dati[j++] = r / 255; dati[j++] = v / 255; dati[j++] = b / 255; dati[j++] = op; }
      else { x.globalAlpha = op; x.fillStyle = 'rgb(' + r + ' ' + v + ' ' + b + ')'; x.beginPath(); x.arc(px, py, ra, 0, 6.2832); x.fill(); }
    }
    if (gl) { if (!acceso) accendi(); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.r, W, H); gl.uniform1f(U.d, D); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dati.subarray(0, j)); gl.drawArrays(gl.POINTS, 0, j / 7); } else x.globalAlpha = 1;
    var passo = Math.min(3, Math.floor(qs + .35)); if (sez.dataset.passo !== String(passo)) { sez.dataset.passo = passo; voci.forEach(function (li, i) { li.classList.toggle('ora', i === passo); li.classList.toggle('fatto', i < passo); }); }
    if (vista && !document.hidden) requestAnimationFrame(giro); else corre = false;
  }
  function avvia() { if (!corre && vista) { corre = true; ultimo = performance.now(); requestAnimationFrame(giro); } }
  new IntersectionObserver(function (e) { vista = e[0].isIntersecting; avvia(); }, { rootMargin: '10% 0px' }).observe(sez);
  document.addEventListener('visibilitychange', avvia); addEventListener('resize', misura); misura();
  cv.addEventListener('webglcontextlost', function () { vista = false; cv.style.display = 'none'; });
})();
