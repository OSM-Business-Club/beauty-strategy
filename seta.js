/* SETA: lo sfondo che scorre come smalto: magenta (apertura, lista d'attesa) o cipria (fondi chiari).
   Si ferma quando non è visibile. Senza WebGL resta il colore pieno del CSS. */
(function () {
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var F = [
    'precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float a(vec2 p){p.x+=.9*n(p*.7+t*.05);p.y+=1.1*n(p*.6-t*.04+4.);vec2 d=p-m*.35;float s=n(p*.9+t*.03)+.5*n(d*1.5-t*.05);return sin(s*5.2+p.x*.9)*.5+.5;}',
    'void main(){vec2 u=gl_FragCoord.xy/r.y*1.7;float e=.012;float c=a(u);',
    'vec3 N=normalize(vec3(c-a(u+vec2(e,0.)),c-a(u+vec2(0.,e)),e*2.2));',
    'float l=clamp(dot(N,normalize(vec3(-.45,.6,.65))),0.,1.);float s=pow(l,22.);',
    'vec3 k=mix(SCURO,LUCE,smoothstep(.1,.85,l));',
    'k+=s*RIFLESSO;gl_FragColor=vec4(k,1.);}'
  ].join('\n');

  function tinta(a, b, c) { return F.replace('SCURO', 'vec3(' + a + ')').replace('LUCE', 'vec3(' + b + ')').replace('RIFLESSO', 'vec3(' + c + ')'); }   // magenta, oppure cipria per i fondi chiari

  document.querySelectorAll('[data-seta]').forEach(function (cv) {
    var gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) { cv.remove(); return; }
    function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, V)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, cv.dataset.seta === 'chiara' ? tinta('.945,.74,.845', '1.,.955,.975', '.03,.05,.04') : tinta('.52,.115,.32', '.69,.18,.43', '.09,.06,.08'))); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    var m = [0, 0], g = [0, 0], vivo = false, ultimo = 0, base = 20;

    function misura() {
      var s = Math.min(.6, 900 / Math.max(cv.clientWidth, 1));   // metà risoluzione: la seta è morbida, il computer ringrazia
      cv.width = Math.max(2, cv.clientWidth * s | 0); cv.height = Math.max(2, cv.clientHeight * s | 0);
      gl.viewport(0, 0, cv.width, cv.height); disegna();
    }
    function disegna() { gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, base); gl.uniform2f(uM, m[0], m[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function giro(ora) {
      if (!vivo) return;
      if (ora - ultimo > 30) {
        base += Math.min(ora - ultimo, 60) / 1000 * 1.6; ultimo = ora;
        m[0] += (g[0] - m[0]) * .04; m[1] += (g[1] - m[1]) * .04; disegna();
      }
      requestAnimationFrame(giro);
    }
    new ResizeObserver(misura).observe(cv); misura();
    cv.addEventListener('webglcontextlost', function () { vivo = false; cv.style.display = 'none'; });
    if (fermo) return;
    addEventListener('pointermove', function (e) { g = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; }, { passive: true });
    var coperta = false, inVista = false;
    function stato() { var v = inVista && !coperta && !document.hidden; if (v && !vivo) { vivo = true; ultimo = performance.now(); requestAnimationFrame(giro); } else if (!v) vivo = false; }
    new IntersectionObserver(function (e) { inVista = e[0].isIntersecting; stato(); }).observe(cv);
    document.addEventListener('visibilitychange', stato);
    cv.addEventListener('coperta', function (e) { if (coperta !== e.detail) { coperta = e.detail; stato(); } });
  });
})();
