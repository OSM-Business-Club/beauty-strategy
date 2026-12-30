/* L'INTERNO DELLE VETRINE: si apre dal punto della porta cliccata. Testi in attivita-testi.js (generato) */
window.Attivita = (function () {
  var T = window.ATTIVITA_TESTI || [], fin, dove = 0, iscrivi, vai, porta;
  var ordine = [].map.call(document.querySelectorAll('#via li'), function (li) { return T.filter(function (t) { return t.tipo === li.dataset.tipo; })[0]; });
  function el(tag, classe, testo) { var e = document.createElement(tag); if (classe) e.className = classe; if (testo) e.textContent = testo; return e; }
  function riempi() {
    var t = ordine[dove], li = document.querySelectorAll('#via li')[dove], c = fin.querySelector('.interno-corpo'), v = fin.querySelector('.interno-vetrina');
    fin.setAttribute('aria-label', t.nome); v.textContent = ''; var s = li.querySelector('svg').cloneNode(true); s.style.willChange = 'auto'; s.querySelectorAll('.serranda,.buio,.luce').forEach(function (e) { e.removeAttribute('style'); }); v.appendChild(s);
    c.textContent = ''; c.scrollTop = 0; fin.querySelector('.interno-tutto').scrollTop = 0;
    var h = el('h2', '', t.nome); h.tabIndex = -1; c.appendChild(h); c.appendChild(el('p', 'interno-intro', t.intro));
    var ol = el('ol'); t.nodi.forEach(function (n) { var x = el('li'); x.appendChild(el('h3', '', n[0])); x.appendChild(el('p', '', n[2])); ol.appendChild(x); }); c.appendChild(ol);
    var n = el('div', 'interno-numero'); n.appendChild(el('p', '', 'Il numero da tenere d’occhio')); n.appendChild(el('strong', '', t.numero[0])); n.appendChild(el('p', '', t.numero[1])); c.appendChild(n);
    var a = el('p', 'azioni'), b = el('button', 'btn', 'È la mia attività: entro in lista'), l = el('a', 'freccia', t.pagina === 'guide.html' ? 'Leggi le guide' : 'Approfondisci'); b.type = 'button'; b.addEventListener('click', function () { chiudi(function () { iscrivi(t.tipo); }); }); l.href = t.pagina; a.appendChild(b); a.appendChild(l); c.appendChild(a);
    fin.querySelector('[data-prima]').querySelector('span').textContent = ordine[(dove + ordine.length - 1) % ordine.length].nome; fin.querySelector('[data-dopo]').querySelector('span').textContent = ordine[(dove + 1) % ordine.length].nome;
    fin.classList.remove('entra'); void fin.offsetWidth; fin.classList.add('entra'); h.focus({ preventScroll: true });
  }
  function crea() {
    fin = el('dialog', 'interno'); fin.innerHTML = '<div class="interno-tutto"><div class="interno-vetrina" aria-hidden="true"></div><div class="interno-corpo"></div></div><div class="interno-comandi"><button type="button" data-prima aria-label="Attività precedente"><i></i><span></span></button><button type="button" data-dopo aria-label="Attività successiva"><span></span><i></i></button><button type="button" data-esci>Torna in strada</button></div>';
    document.body.appendChild(fin);
    fin.querySelector('[data-prima]').addEventListener('click', function () { dove = (dove + ordine.length - 1) % ordine.length; riempi(); });
    fin.querySelector('[data-dopo]').addEventListener('click', function () { dove = (dove + 1) % ordine.length; riempi(); });
    fin.querySelector('[data-esci]').addEventListener('click', function () { chiudi(); });
    fin.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(); });
    fin.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') fin.querySelector('[data-dopo]').click(); if (e.key === 'ArrowLeft') fin.querySelector('[data-prima]').click(); });
  }
  function chiudi(poi) {
    if (!fin.open || fin.classList.contains('esce')) return; fin.classList.add('esce');
    setTimeout(function () { fin.classList.remove('esce'); fin.close(); document.documentElement.style.overflow = ''; var b = document.querySelectorAll('#via li')[dove].querySelector('button'); if (poi) poi(); else { b.focus({ preventScroll: true }); if (dove !== porta) vai(dove); } }, 300);
  }
  return { apri: function (i, f, v) {
    if (!ordine[i]) return f(document.querySelectorAll('#via li')[i].dataset.tipo);
    if (!fin) crea(); dove = porta = i; iscrivi = f; vai = v;
    var r = document.querySelectorAll('#via li')[i].querySelector('svg').getBoundingClientRect(); fin.style.setProperty('--ox', r.left + r.width * .42 + 'px'); fin.style.setProperty('--oy', r.top + r.height * .72 + 'px');
    document.documentElement.style.overflow = 'hidden'; fin.showModal(); riempi();
  } };
})();
