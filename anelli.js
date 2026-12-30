/* I PUNTEGGI AD ANELLI: Anelli(ul) trasforma un elenco <li style="--v:.42"><span>Nome</span><b>42</b></li> in un grafico; l'elenco resta per chi usa un lettore di schermo */
window.Anelli = function (ul) {
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, C = ['#ffd9e8', '#fbb6d2', '#f58fbc', '#ea69a3', '#d24d8b', '#b53a75'], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), dati = [];
  function el(t, a, dentro) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (dentro || svg).appendChild(e); return e; }
  svg.setAttribute('viewBox', '0 0 500 500'); svg.setAttribute('class', 'anelli'); svg.setAttribute('aria-hidden', 'true');
  [].forEach.call(ul.children, function (li, i) {
    var r = 232 - i * 34, v = parseFloat(li.style.getPropertyValue('--v')) || 0, tre = 1.5 * Math.PI * r, g = el('g', { 'class': 'anello-v', style: '--i:' + i }), arco = 'M250 ' + (250 - r) + 'A' + r + ' ' + r + ' 0 1 1 ' + (250 - r) + ' 250';
    el('path', { d: arco, 'class': 'pista' }, g); el('path', { d: arco, 'class': 'pieno', stroke: C[i % 6], 'stroke-dasharray': v * tre + ' ' + 9999, style: '--l:' + v * tre + 'px', visibility: v ? 'visible' : 'hidden' }, g);
    var t = el('text', { x: 238, y: 250 - r + 8, 'text-anchor': 'end' }, g); t.appendChild(document.createTextNode(li.firstElementChild.textContent + '\u00a0')); var n = el('tspan', { fill: C[i % 6] }, t); n.textContent = fermo ? Math.round(v * 100) : 0; dati.push([n, v * 100]);
  });
  var viso = el('svg', { x: 222, y: 222, width: 56, height: 56, viewBox: '-11 6 740 740', color: '#fff' }); el('use', { href: '#t-viso' }, viso);
  ul.classList.add('vo'); ul.parentNode.insertBefore(svg, ul);
  new IntersectionObserver(function (e, o) { if (!e[0].isIntersecting) return; o.disconnect(); svg.classList.add('visto'); if (fermo) return; var t0 = 0; requestAnimationFrame(function passo(t) { t0 = t0 || t; var fine = true; dati.forEach(function (d, i) { var k = Math.min(1, Math.max(0, (t - t0 - 200 - i * 110) / 1300)); if (k < 1) fine = false; d[0].textContent = Math.round(d[1] * (1 - Math.pow(1 - k, 3))); }); if (!fine) requestAnimationFrame(passo); }); }, { threshold: .35 }).observe(svg);
  addEventListener('beforeprint', function () { svg.classList.add('visto'); dati.forEach(function (d) { d[0].textContent = Math.round(d[1]); }); });
};
(function () { var u = document.querySelector('.referto ul'); if (u) Anelli(u); })();
