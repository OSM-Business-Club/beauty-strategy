/* ACADEMY BEAUTY: il 2027 in 3D (WebGL2), 365 tessere e undici giorni in aula. Più sotto, le date dell'elenco */
(function () {
  var D = [['01-18', 'gennaio'], ['02-15', 'febbraio'], ['03-15', 'marzo'], ['04-19', 'aprile'], ['05-17', 'maggio'], ['06-21', 'giugno'], ['07-19', 'luglio'], ['09-20', 'settembre'], ['10-18', 'ottobre'], ['11-22', 'novembre'], ['12-13', 'dicembre']];
  /* elenco: i giorni passati si spengono, il prossimo è in evidenza */
  var o = new Date(), oggi = o.getFullYear() + '-' + ('0' + (o.getMonth() + 1)).slice(-2) + '-' + ('0' + o.getDate()).slice(-2), trovata = false, lista = document.querySelector('.ac-date');
  [].forEach.call(lista.children, function (li, i) { li.style.setProperty('--i', i); var t = li.querySelector('time'); if (!t) return; if (t.dateTime < oggi) li.classList.add('passata'); else if (!trovata) { trovata = true; li.classList.add('prossima'); } });
  new IntersectionObserver(function (e, x) { if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) { lista.classList.add('visto'); x.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' }).observe(lista);

  /* prossima giornata, calendario e richiesta di informazioni */
  var avanti = [].map.call(lista.querySelectorAll('time'), function (t) { return t.dateTime; }).filter(function (x) { return x >= oggi; }), bCal = document.getElementById('date-calendario'), pros = document.getElementById('prossima');
  if (avanti.length) { pros.textContent = 'Prossima giornata: ' + new Date(avanti[0] + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.'; pros.hidden = false; } else bCal.hidden = true;
  bCal.addEventListener('click', function () {
    var righe = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OSM Beauty//Academy Beauty//IT'];
    avanti.forEach(function (g) { var dopo = new Date(Date.parse(g + 'T00:00Z') + 864e5).toISOString().slice(0, 10); righe.push('BEGIN:VEVENT', 'UID:academy-beauty-' + g + '@osm-beauty', 'DTSTAMP:20261230T090000Z', 'DTSTART;VALUE=DATE:' + g.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + dopo.replace(/-/g, ''), 'SUMMARY:Academy Beauty', 'LOCATION:Hotel & Meeting Centergross\\, Via Saliceto 8\\, Bentivoglio (BO)', 'END:VEVENT'); });
    righe.push('END:VCALENDAR', ''); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([righe.join('\r\n')], { type: 'text/calendar' })); a.download = 'academy-beauty-2027.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  });
  var f = document.getElementById('modulo-academy'), esito = f.querySelector('.esito'), invia = f.querySelector('button'), scritta = invia.textContent;   // stesso invio della lista d'attesa (sito.js)
  function mostra(tipo, t, c) { esito.className = 'esito intero ' + tipo; esito.textContent = t; if (c) { c.setAttribute('aria-invalid', 'true'); c.focus(); } }
  f.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (invia.disabled) return; esito.textContent = ''; var mail = document.getElementById('a-email'), tel = document.getElementById('a-telefono');
    var manca = [].filter.call(f.querySelectorAll('[required]'), function (c) { return c.type === 'checkbox' ? !c.checked : !c.value.trim(); })[0];
    if (manca) return mostra('errore', manca.type === 'checkbox' ? "Conferma di aver letto l'informativa privacy." : 'Compila il campo «' + f.querySelector('label[for="' + manca.id + '"]').textContent + '».', manca);
    if (tel.value.replace(/\D/g, '').length < 6) return mostra('errore', 'Controlla il numero di telefono: sembra incompleto.', tel);
    if (!mail.checkValidity()) return mostra('errore', "Controlla l'indirizzo email: sembra incompleto.", mail);
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); }); if (d.botcheck) return;
    d.access_key = 'a3fa3367-8427-4e0c-8e6a-5fdefbdc670d'; d.from_name = 'Sito Beauty Strategy'; d.subject = 'Academy Beauty, richiesta informazioni: ' + d.Nome + ' ' + d.Cognome; d['Altre comunicazioni OSM Beauty'] = document.getElementById('a-comunicazioni').checked ? 'SÌ' : 'NO'; d['Informativa letta'] = 'versione del 30/12/2026';
    invia.disabled = true; invia.textContent = 'Invio in corso…';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); })
      .then(function (r) { if (String(r.success) !== 'true') throw new Error(r.message); f.reset(); [].forEach.call(f.querySelectorAll('[aria-invalid]'), function (c) { c.removeAttribute('aria-invalid'); }); mostra('ok', 'Grazie, abbiamo ricevuto la tua richiesta. Ti ricontattiamo noi.'); })
      .catch(function () { mostra('errore', 'Non siamo riusciti a inviare i tuoi dati. Riprova tra poco.'); }).then(function () { invia.disabled = false; invia.textContent = scritta; });
  });

  var s = document.getElementById('anno'), fissa = s.firstElementChild, tela = document.getElementById('anno-tela'), gl = tela.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }), fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) return;
  var VS = '#version 300 es\nin vec3 p; in vec3 n; in vec4 t; uniform mat4 m; uniform vec2 sposta; uniform float ora, luce, alza; out vec3 col; out float neb;\nvoid main(){ float aula = t.z, wk = -t.y; float fatto = smoothstep(0., 1.2, luce - t.w); float h = mix(.36 + .16 * sin(wk * .55 + t.x * .5 - ora * 1.1) + .1 * sin(t.x * 1.3 + ora * .7), mix(.5, 3.4, alza) , aula); vec3 q = vec3(p.x * .88 + t.x, (p.y + .5) * h * (1. + .5 * fatto * (1. - aula)), p.z * .88 + t.y); vec4 c = m * vec4(q, 1.); c.xy += sposta * c.w; gl_Position = c; float l = n.y > .5 ? 1. : n.z > .5 ? .62 : .42; vec3 b = mix(vec3(.24, .085, .165), vec3(.72, .19, .455), fatto); b = mix(b, vec3(1., .91, .955), aula); col = mix(b * l, mix(vec3(.62, .16, .39), vec3(.95, .6, .77), l * 1.4 - .4), aula * step(l, .9)); neb = c.w; }';
  var FS = '#version 300 es\nprecision mediump float; in vec3 col; in float neb; uniform vec2 nebbia; out vec4 f; void main(){ f = vec4(mix(col, vec3(.075, .063, .075), smoothstep(nebbia.x, nebbia.y, neb)), 1.); }';
  function sh(t, x) { var a = gl.createShader(t); gl.shaderSource(a, x); gl.compileShader(a); if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(a)); return a; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  var cubo = []; [[0, 1, 2], [2, 0, 1], [1, 2, 0]].forEach(function (a) { [-1, 1].forEach(function (v) { [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (c) { var P = [0, 0, 0], N = [0, 0, 0]; P[a[0]] = c[0] / 2; P[a[1]] = c[1] / 2; P[a[2]] = v / 2; N[a[2]] = v; cubo.push(P[0], P[1], P[2], N[0], N[1], N[2]); }); }); });
  var tess = [], aule = [], g0 = Date.UTC(2027, 0, 1);
  for (var i = 0; i < 365; i++) { var d = new Date(g0 + i * 864e5), wd = (d.getUTCDay() + 6) % 7, wk = Math.floor((i + 4) / 7), k = -1; D.forEach(function (x, j) { if (d.toISOString().slice(5, 10) === x[0]) k = j; }); if (k >= 0) aule.push(wk); tess.push(wd - 3, -wk, k >= 0 ? 1 : 0, wk + wd / 7); }   // il 1° gennaio 2027 è venerdì
  function buf(a, l) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); l.forEach(function (x) { var q = gl.getAttribLocation(pr, x[0]); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, x[1], gl.FLOAT, false, x[2], x[3]); if (x[4]) gl.vertexAttribDivisor(q, 1); }); }
  buf(cubo, [['p', 3, 24, 0], ['n', 3, 24, 12]]); buf(tess, [['t', 4, 16, 0, 1]]); gl.enable(gl.DEPTH_TEST); gl.clearColor(.075, .063, .075, 1);
  var U = {}; ['m', 'sposta', 'ora', 'luce', 'alza', 'nebbia'].forEach(function (x) { U[x] = gl.getUniformLocation(pr, x); });
  function mat(o, a, fov, asp) { var f = [a[0] - o[0], a[1] - o[1], a[2] - o[2]], L = Math.hypot(f[0], f[1], f[2]); f = f.map(function (x) { return x / L; }); var r = [-f[2], 0, f[0]], R = Math.hypot(r[0], r[2]); r = [r[0] / R, 0, r[2] / R]; var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], y = 1 / Math.tan(fov / 2), x = y / asp, N = .1, F = 400, A = (F + N) / (N - F), B = 2 * F * N / (N - F);
    function dot(v) { return v[0] * o[0] + v[1] * o[1] + v[2] * o[2]; }
    return [r[0] * x, u[0] * y, -f[0] * A, f[0], r[1] * x, u[1] * y, -f[1] * A, f[1], r[2] * x, u[2] * y, -f[2] * A, f[2], -dot(r) * x, -dot(u) * y, dot(f) * A + B, -dot(f)]; }
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); } function morbida(t) { return t * t * t * (t * (t * 6 - 15) + 10); } function mix(a, b, k) { return a + (b - a) * k; }
  s.classList.add('guidata-anno');
  var titolo = s.querySelector('.anno-titolo'), data = document.getElementById('anno-data'), fine = s.querySelector('.anno-fine'), num = data.querySelector('b'), mese = data.querySelector('span'), qui = -1, pv = null, vivo = false;
  function misura() { var d = Math.min(devicePixelRatio || 1, 1.75); tela.width = tela.clientWidth * d; tela.height = tela.clientHeight * d; gl.viewport(0, 0, tela.width, tela.height); }
  function giro(ms) {
    if (!vivo) return; var r = s.getBoundingClientRect(), p = tra(-r.top, 0, r.height - fissa.offsetHeight); pv = pv === null ? p : pv + (p - pv) * .22; p = fermo ? 1 : pv;
    var asp = tela.width / tela.height, alto = asp < 1, v = tra(p, .1, .74), w = mix(-1.5, 50, v), k = morbida(tra(p, .76, .95)), ap = 1 - tra(p, 0, .12);
    var occhio = [mix(1.4, .2, ap), mix(5.2, 5.6, ap), -w + mix(6.2, 8.5, ap)], mira = [-.6, .4, -w - 5];
    var dist = alto ? 0 : 60 / (.728 * asp), fo = alto ? [15, 34, 12] : [dist * .62, dist * .78, -26], fm = alto ? [0, 0, -23] : [0, 0, -26];
    var oc = [0, 1, 2].map(function (i) { return mix(occhio[i], fo[i], k); }), mi = [0, 1, 2].map(function (i) { return mix(mira[i], fm[i], k); });
    gl.uniformMatrix4fv(U.m, false, mat(oc, mi, .698, asp)); gl.uniform2f(U.sposta, alto ? mix(.2, .1, k) : mix(mix(.46, .72, ap), 0, k), mix(alto ? mix(-.62, -.86, ap) : -.12, alto ? -.6 : -.36, k)); gl.uniform1f(U.ora, fermo ? 0 : ms / 1000); gl.uniform1f(U.luce, mix(w + 2.5, 60, k)); gl.uniform1f(U.alza, mix(.75, 1, tra(p, 0, .15))); gl.uniform2f(U.nebbia, mix(14, 150, k), mix(46, 320, k));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, 365);
    if (!fermo) { var j = 0; aule.forEach(function (x, i) { if (x < w + 4.4 && i) j = i; }); if (j !== qui) { qui = j; num.textContent = +D[j][0].slice(3); mese.textContent = D[j][1]; data.classList.remove('cambia'); void data.offsetWidth; data.classList.add('cambia'); }
      var a = 1 - tra(p, .05, .11), b = Math.min(tra(p, .11, .15), 1 - tra(p, .75, .79)), c = tra(p, .88, .95); titolo.style.opacity = a; titolo.style.transform = 'translateY(' + (1 - a) * -60 + 'px)'; titolo.style.visibility = a ? '' : 'hidden'; data.style.opacity = b; fine.style.opacity = c; fine.style.transform = 'translateY(' + (1 - c) * 40 + 'px)'; requestAnimationFrame(giro); }
  }
  addEventListener('resize', function () { misura(); if (fermo) giro(0); }); misura();
  if (fermo) { s.classList.add('anno-fermo'); misura(); vivo = true; giro(0); }
  else new IntersectionObserver(function (e) { var era = vivo; vivo = e[0].isIntersecting; if (vivo && !era) requestAnimationFrame(giro); }).observe(s);
})();
