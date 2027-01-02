/* MONETE: la scena "Una cliente paga 60 euro". 60 monete in 3D; scorrendo se ne vanno IVA, personale, prodotti e costi fissi.
   Senza WebGL, o con "riduci movimento", resta il conto scritto: le informazioni non si perdono. */
(function () {
  var sez = document.querySelector('.c60'); if (!sez || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cv = document.getElementById('monete'), gl = cv.getContext('webgl', { alpha: true, antialias: true, stencil: false });
  if (!gl) return;
  var V = [
    'attribute vec3 p,n;uniform mat3 R;uniform vec3 T;uniform vec4 cam;uniform float S;varying vec3 N,O,P;',
    'void main(){vec3 q=R*p*S+T;N=R*n;O=p;P=q;float w=cam.z-q.z;',
    'gl_Position=vec4(q.x*cam.w/cam.y+cam.x*w,q.y*cam.w,(w*1.02-2.02),w);}'].join('\n');
  var F = [
    'precision highp float;varying vec3 N,O,P;uniform mat3 R;uniform sampler2D f;uniform vec3 scuro,chiaro;uniform vec2 su;uniform float cz,asse;',
    'float h(vec2 u){return texture2D(f,u*.5+.5).r;}',
    // stanza finta: tre luci morbide, è questo che fa sembrare metallo la moneta
    'float luce(vec3 r){float a=smoothstep(.15,.95,dot(r,normalize(vec3(-.55,.75,.45))));float b=smoothstep(.72,.98,dot(r,normalize(vec3(.8,.25,.6))));float c=smoothstep(.6,1.,dot(r,normalize(vec3(.1,-.8,.5))));return a*.95+b*.9+c*.35;}',
    'void main(){vec3 n=normalize(N);float r=length(O.xz);float faccia=step(.5,abs(normalize(O*vec3(0.,1.,0.)+vec3(0.,1e-4,0.)).y))*step(r,.93);float rilievo=0.;',
    'if(r<.93){float s=O.y>0.?1.:-1.;vec2 u=vec2(O.x,O.z*s);float e=.014;rilievo=h(u);vec3 g=vec3(h(u+vec2(e,0.))-h(u-vec2(e,0.)),0.,s*(h(u+vec2(0.,e))-h(u-vec2(0.,e))));n=normalize(n-R*g*.9);}',
    'else{float a=atan(O.z,O.x);if(abs(O.y)<.085)n=normalize(n+R*vec3(-sin(a),0.,cos(a))*sin(a*90.)*.35);}',
    'vec3 v=normalize(vec3(0.,0.,cz)-P);vec3 rf=reflect(-v,n);float l=luce(rf);float d=clamp(dot(n,normalize(vec3(-.4,.8,.6))),0.,1.);',
    'float fr=pow(1.-clamp(dot(n,v),0.,1.),3.);vec3 c=mix(scuro,chiaro,clamp(d*.55+l*.6,0.,1.));c=mix(c,vec3(1.),clamp(l*l*.55+fr*.25,0.,.85));c*=.86+rilievo*.2;',
    'gl_FragColor=vec4(c,1.);}'].join('\n');
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
  // le monete si preparano dopo l'apertura della pagina, nei momenti liberi: finché non sono pronte c'è già tutto il testo
  var pr = null, U = {}, pronte = false, nv = 0, attesa = gl.getExtension('KHR_parallel_shader_compile');
  function prepara() {
    if (pr) return; pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr);
    (function aspetta() { if (attesa && !gl.getProgramParameter(pr, attesa.COMPLETION_STATUS_KHR)) return setTimeout(aspetta, 40); if (gl.getProgramParameter(pr, gl.LINK_STATUS)) accendi(); })();
  }
  function accendi() {
  gl.useProgram(pr); gl.enable(gl.DEPTH_TEST);
  // profilo della moneta (raggio, altezza, normale) fatto girare attorno all'asse
  var prof = [[0, .075, 0, 1], [.84, .075, 0, 1], [.87, .1, -.5, .87], [.93, .1, .2, .98], [1, .07, .8, .6], [1, -.07, .8, -.6], [.93, -.1, .2, -.98], [.87, -.1, -.5, -.87], [.84, -.075, 0, -1], [0, -.075, 0, -1]], G = 48, v = [];
  function pt(i, a) { var q = prof[i], c = Math.cos(a), s = Math.sin(a); return [q[0] * c, q[1], q[0] * s, q[2] * c, q[3], q[2] * s]; }
  for (var i = 0; i < prof.length - 1; i++) for (var k = 0; k < G; k++) { var a = k / G * 6.28319, b = (k + 1) / G * 6.28319; [[i, a], [i, b], [i + 1, a], [i + 1, a], [i, b], [i + 1, b]].forEach(function (x) { v.push.apply(v, pt(x[0], x[1])); }); }
  nv = v.length / 6; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  ['p', 'n'].forEach(function (x, i) { var l = gl.getAttribLocation(pr, x); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12); });
  'R T cam S f scuro chiaro cz'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  // rilievo della faccia: 1 €
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  function incidi() {
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512);
    x.filter = 'blur(2px)'; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(256, 256, 196, 0, 7); x.stroke();
    x.font = '800 250px Archivo, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1\u20ac', 256, 270, 300);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  incidi(); pronte = true; avvia(); if (document.fonts) document.fonts.load('800 250px Archivo').then(function () { incidi(); avvia(); });
  }

  var GRUPPI = [11, 22, 4, 14], VALORI = [60, 49.18, 27.18, 22.68, 8.68], monete = [], n = 0;
  for (var i = 0; i < 60; i++) {
    var strato = 9 - (i / 6 | 0), col = i % 6, an = col / 6 * 6.28319, g = 0, som = 0; while (g < 4 && i >= som + GRUPPI[g]) som += GRUPPI[g++];
    monete.push({ x: Math.cos(an) * 2.35 + (Math.random() - .5) * .12, z: Math.sin(an) * 2.35 + (Math.random() - .5) * .12, y: (strato - 4.5) * .215, giro: Math.random() * 6.28, g: g, rit: g < 4 ? (i - som) / GRUPPI[g] : i - som, a: Math.random() * 6.28, b: Math.random(), c: Math.random() });
  }
  function rot(ax, ay, az, t) { var c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [c + ax * ax * k, ay * ax * k + az * s, az * ax * k - ay * s, ax * ay * k - az * s, c + ay * ay * k, az * ay * k + ax * s, ax * az * k + ay * s, ay * az * k - ax * s, c + az * az * k]; }
  function per(A, B) { var o = []; for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) o.push(A[r] * B[c * 3] + A[3 + r] * B[c * 3 + 1] + A[6 + r] * B[c * 3 + 2]); return o; }
  function app(A, x, y, z) { return [A[0] * x + A[3] * y + A[6] * z, A[1] * x + A[4] * y + A[7] * z, A[2] * x + A[5] * y + A[8] * z]; }
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function morb(t) { return t * t * (3 - 2 * t); }

  sez.classList.add('c60-viva');
  var fissa = sez.querySelector('.c60-fissa'), voci = [].slice.call(sez.querySelectorAll('.c60-passi li')), cifra = document.getElementById('c60-cifra'), W, H, alta, qs = -1, corre = false, vista = false, ultimo = 0, tempo = 0, scritto = -1;
  function misura() { W = fissa.clientWidth; H = fissa.clientHeight; alta = W <= 1020 && H > W * .9 || W <= 760; var d = Math.min(devicePixelRatio || 1, 1.25); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); avvia(); }
  function euro(x) { return x.toFixed(2).replace('.', ','); }
  function giro(ora) {
    var dt = Math.min(50, ora - ultimo) / 1000; ultimo = ora; tempo += dt;
    var q = tra(-sez.getBoundingClientRect().top, 0, sez.offsetHeight - H) * 5; qs = qs < 0 || Math.abs(q - qs) > 2 ? q : qs + (q - qs) * (1 - Math.exp(-dt * 20));
    var passo = Math.min(5, Math.floor(qs + .7)); if (sez.dataset.passo !== String(passo)) { sez.dataset.passo = passo; voci.forEach(function (li, i) { li.classList.toggle('ora', i === passo); li.classList.toggle('fatto', i < passo); }); }
    var val = 60; for (var g = 0; g < 4; g++) val -= (VALORI[g] - VALORI[g + 1]) * morb(tra(qs, g + .3, g + .95)); if (val !== scritto) { scritto = val; cifra.textContent = euro(val); }
    if (!pronte) { if (vista && !document.hidden) requestAnimationFrame(giro); else corre = false; return; }
    var fine = morb(tra(qs, 4.05, 4.75)), scura = fine;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var asp = W / H, dist = alta ? 17.5 : 12.5, fuoco = alta ? Math.min(2.5, 4.1 * asp) : 2.6;
    var cx = alta ? 0 : .4, alto = alta ? .4 * dist / fuoco : -.1;
    gl.uniform4f(U.cam, cx, asp, dist, fuoco); gl.uniform1f(U.cz, dist);
    gl.uniform3f(U.scuro, .5 + .1 * scura, .08 + .22 * scura, .29 + .1 * scura); gl.uniform3f(U.chiaro, .9 + .1 * scura, .42 + .38 * scura, .64 + .24 * scura);
    var base = per(rot(1, 0, 0, .52), rot(0, 1, 0, tempo * .22 + qs * .5)); n = 0;
    monete.forEach(function (m) {
      var p = app(base, m.x, m.y, m.z), R = per(base, rot(0, 1, 0, m.giro)), s = 1;
      if (m.g < 4) {
        var t = tra(qs, m.g + .28 + m.rit * .3, m.g + .72 + m.rit * .3); if (t >= 1) return;
        if (t > 0) { // si stacca, gira su se stessa e vola via: qualcuna passa accanto a chi guarda
          var e = t * t, su = Math.sin(Math.min(1, t * 1.6) * 1.57) * 1.5; p = [p[0] + Math.cos(m.a) * e * 9, p[1] + su + e * (5 + m.b * 5), p[2] + e * (m.c > .55 ? 9 : -4)];
          R = per(rot(Math.cos(m.a), Math.sin(m.a) * .6, .5, 0), per(rot(1, 0, 0, t * (4 + m.b * 5)), per(rot(0, 0, 1, t * (2 + m.c * 4)), R)));
        }
      } else if (fine > 0) { // le nove che restano si mettono in fila, di fronte
        var i = m.rit, r = i / 3 | 0, c = i % 3, k = morb(tra(fine, i * .04, .64 + i * .04)), arrivo = [(c - 1) * 2.25, (1 - r) * 2.25 + Math.sin(tempo * 1.3 + i) * .06, 0];
        var Rf = per(rot(0, 1, 0, Math.sin(tempo * .8 + c * .7 + r * .4) * .5 + (1 - k) * 5), rot(1, 0, 0, 1.5708)); p = p.map(function (x, j) { return x + (arrivo[j] - x) * k; }); R = k > .5 ? Rf : per(rot(1, 0, 0, k * 1.1), R);
      }
      gl.uniformMatrix3fv(U.R, false, R); gl.uniform3f(U.T, p[0], p[1] + alto, p[2]); gl.uniform1f(U.S, s); gl.drawArrays(gl.TRIANGLES, 0, nv); n++;
    });
    if (vista && !document.hidden) requestAnimationFrame(giro); else corre = false;
  }
  function avvia() { if (!corre && vista) { corre = true; ultimo = performance.now(); requestAnimationFrame(giro); } }
  new IntersectionObserver(function (e) { vista = e[0].isIntersecting; if (vista) prepara(); avvia(); }, { rootMargin: '10% 0px' }).observe(sez);
  document.addEventListener('visibilitychange', avvia); addEventListener('resize', misura); misura();
  function presto() { setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(prepara, { timeout: 3000 }); else prepara(); }, 2600); } if (document.readyState === 'complete') presto(); else addEventListener('load', presto);
  cv.addEventListener('webglcontextlost', function () { vista = false; sez.classList.remove('c60-viva'); });
})();
