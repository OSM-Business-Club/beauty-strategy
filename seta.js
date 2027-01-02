/* SETA: lo sfondo che scorre come smalto: magenta (apertura, lista d'attesa) o cipria (fondi chiari).
   Un solo motore disegna per tutte le sezioni e copia il risultato dove serve: la scheda grafica lavora una volta sola.
   Mentre si scorre la seta sta ferma, così tutta la potenza va allo scorrimento. Senza WebGL resta il colore pieno del CSS. */
(function () {
  var tele = [].slice.call(document.querySelectorAll('[data-seta]')); if (!tele.length) return;
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, LATO = 560, motore = document.createElement('canvas'); motore.width = motore.height = LATO;
  var gl = motore.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) { tele.forEach(function (c) { c.remove(); }); return; }
  var V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var F = [
    'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 scuro,luce,riflesso;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float a(vec2 p){p.x+=.9*n(p*.7+t*.05);p.y+=1.1*n(p*.6-t*.04+4.);vec2 d=p-m*.35;float s=n(p*.9+t*.03)+.5*n(d*1.5-t*.05);return sin(s*5.2+p.x*.9)*.5+.5;}',
    'void main(){vec2 u=gl_FragCoord.xy/r.y*1.7;float e=.012;float c=a(u);',
    'vec3 N=normalize(vec3(c-a(u+vec2(e,0.)),c-a(u+vec2(0.,e)),e*2.2));',
    'float l=clamp(dot(N,normalize(vec3(-.45,.6,.65))),0.,1.);float s=pow(l,22.);',
    'gl_FragColor=vec4(mix(scuro,luce,smoothstep(.1,.85,l))+s*riflesso,1.);}'
  ].join('\n');
  var TINTE = { chiara: [[.945, .74, .845], [1, .955, .975], [.03, .05, .04]], magenta: [[.52, .115, .32], [.69, .18, .43], [.09, .06, .08]] };
  function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var attesa = gl.getExtension('KHR_parallel_shader_compile'), pr = gl.createProgram(), U = {}, pronto = false;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);

  var viste = tele.map(function (cv) { return { cv: cv, x: cv.getContext('2d', { alpha: false }), t: TINTE[cv.dataset.seta] || TINTE.magenta, base: 20, vista: false, coperta: false, fatta: false }; });
  var m = [0, 0], g = [0, 0], corre = false, ultimo = 0, scorso = 0;
  function misura(v) { var w = v.cv.clientWidth, h = v.cv.clientHeight; if (w < 2 || h < 2) return; var k = Math.min(.6, LATO / Math.max(w, h)), a = Math.max(2, w * k | 0), b = Math.max(2, h * k | 0); if (v.cv.width === a && v.cv.height === b && v.fatta) return; v.cv.width = a; v.cv.height = b; v.fatta = false; disegna(v); }
  function disegna(v) {
    if (!pronto) return; var w = v.cv.width, h = v.cv.height; gl.viewport(0, 0, w, h);
    gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, v.base); gl.uniform2f(U.m, m[0], m[1]); gl.uniform3fv(U.scuro, v.t[0]); gl.uniform3fv(U.luce, v.t[1]); gl.uniform3fv(U.riflesso, v.t[2]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    v.x.drawImage(motore, 0, LATO - h, w, h, 0, 0, w, h); if (!v.fatta) { v.fatta = true; v.cv.classList.add('pronta'); }
  }
  function serve(v) { return v.vista && !v.coperta; }
  function giro(ora) {
    if (document.hidden || !viste.some(serve)) { corre = false; return; }
    if (ora - ultimo > 40 && ora - scorso > 160) {
      var dt = Math.min(ora - ultimo, 60) / 1000 * 1.6; ultimo = ora; m[0] += (g[0] - m[0]) * .05; m[1] += (g[1] - m[1]) * .05;
      viste.forEach(function (v) { if (serve(v)) { v.base += dt; disegna(v); } });
    }
    requestAnimationFrame(giro);
  }
  function avvia() { if (pronto && !fermo && !corre) { corre = true; requestAnimationFrame(giro); } }
  function accendi() {
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { tele.forEach(function (c) { c.remove(); }); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    'r t m scuro luce riflesso'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    pronto = true; viste.forEach(function (v) { if (v.vista) disegna(v); }); avvia();
  }
  // la scheda grafica prepara il disegno per conto suo: nel frattempo la pagina resta libera
  (function aspetta() { if (attesa && !gl.getProgramParameter(pr, attesa.COMPLETION_STATUS_KHR)) return setTimeout(aspetta, 24); accendi(); })();

  var occhio = new IntersectionObserver(function (e) { e.forEach(function (x) { var v = viste[tele.indexOf(x.target)]; v.vista = x.isIntersecting; if (v.vista && !v.fatta) { misura(v); disegna(v); } }); avvia(); }, { rootMargin: '30% 0px' });
  var metro = new ResizeObserver(function (e) { e.forEach(function (x) { misura(viste[tele.indexOf(x.target)]); }); });
  tele.forEach(function (cv, i) { occhio.observe(cv); metro.observe(cv); cv.addEventListener('coperta', function (e) { viste[i].coperta = e.detail; avvia(); }); });
  addEventListener('scroll', function () { scorso = performance.now(); }, { passive: true });
  addEventListener('pointermove', function (e) { g = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; }, { passive: true });
  document.addEventListener('visibilitychange', avvia); motore.addEventListener('webglcontextlost', function () { pronto = false; viste.forEach(function (v) { v.vista = false; }); });
})();
