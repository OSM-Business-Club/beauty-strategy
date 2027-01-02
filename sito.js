/* BEAUTY STRATEGY, proposta 2 — animazioni, conto alla rovescia, scelta dei temi e modulo */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DATA_EVENTO = new Date(2027, 4, 3);                      // quando c'è l'orario di inizio: new Date(2027, 4, 3, ora, minuti)
  
  /* ---------- menu ---------- */
  var testata = $('#testata'), btnMenu = $('.menu-btn');
  function menu(si) { testata.classList.toggle('aperto', si); btnMenu.setAttribute('aria-expanded', si); $('.vo', btnMenu).textContent = si ? 'Chiudi il menu' : 'Apri il menu'; document.body.style.overflow = si ? 'hidden' : ''; }
  if (btnMenu) {
    btnMenu.addEventListener('click', function () { menu(!testata.classList.contains('aperto')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && testata.classList.contains('aperto')) { menu(false); btnMenu.focus(); } });
    matchMedia('(min-width: 1021px)').addEventListener('change', function () { menu(false); });
  }


  /* ---------- titoli parola per parola ---------- */
  $$('main h2').forEach(function (h) {
    var i = 0;
    (function dividi(n) { [].slice.call(n.childNodes).forEach(function (c) {
      if (c.nodeType === 1) return dividi(c);
      if (c.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(function (p) { if (!p.trim()) { f.appendChild(document.createTextNode(p)); return; } var b = document.createElement('b'); b.textContent = p; b.style.setProperty('--i', i++); f.appendChild(b); });
      n.replaceChild(f, c);
    }); })(h);
    h.classList.add('parole');
  });
  $$('.parole, .persone figure, .scelte, .passi li, .tabella, .modi, .mese, .referto, .mesi, .elenco-guide').forEach(function (h) {
    var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting || e[0].boundingClientRect.top < 0) { h.classList.add('visto'); o.disconnect(); if (h.closest('.passi') && innerWidth > 1020) $('#crescita').dataset.n = $$('.passi .visto').length; } }, { rootMargin: h.closest('.passi') ? '0px 0px -30% 0px' : '0px 0px -10% 0px' }); o.observe(h);
  });

  /* ---------- salti lunghi: dal menu si arriva subito, con una dissolvenza, senza attraversare tutta la pagina ---------- */
  function salta(meta, poi) {
    var radice = document.documentElement, lontano = Math.abs(meta.getBoundingClientRect().top) > innerHeight * 2.5;
    function vai() { radice.style.scrollBehavior = 'auto'; meta.scrollIntoView(); radice.style.scrollBehavior = ''; }
    if (!lontano && !fermo) { meta.scrollIntoView(); if (poi) setTimeout(poi, 700); return; }
    if (fermo || !document.startViewTransition) { vai(); if (poi) poi(); return; }
    document.startViewTransition(function () { vai(); return new Promise(function (ok) { setTimeout(ok, 60); }); }).finished.then(function () { if (poi) poi(); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var meta = document.getElementById(a.getAttribute('href').slice(1)); if (!meta) return; e.preventDefault();
    history.pushState(null, '', a.getAttribute('href') === '#inizio' ? location.pathname : a.getAttribute('href')); salta(meta, function () { meta.setAttribute('tabindex', '-1'); meta.focus({ preventScroll: true }); });
  });

  /* ---------- scorrimento: testata, tondo, cifre, galleria ---------- */
  var PASSO = 1.8;   // la via: quanti pixel scorre per ogni pixel di rotella (più alto = più veloce)
  var ap = $('.apertura'), tondo = $('#muro-tondo'), pc = $('.perchi'), via = $('#via'), voci = $$('#via li'), sole = $('#sole'), palazzi = $('#palazzi'), corsa = 0, largaVoce = 0, segni = $$('.segno'), prima = 0, attesa = false, px = 0, py = 0;
  // la via: ogni negozio ricorda i suoi pezzi, così a ogni fotogramma si toccano solo quelli che cambiano davvero
  var negozi = voci.map(function (li) { return { li: li, testi: $$('p, button', li), o: -1, t: -1, x: 0 }; });
  var alba = document.createElement('div'); alba.className = 'alba'; $('.perchi-fissa').prepend(alba); var W = 0;
  function tra(v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); }
  function morbida(t) { return t * t * (3 - 2 * t); }
  function misura() {
    corsa = 0; via.style.transform = ''; pc.classList.toggle('guidata', !fermo && innerHeight > 480);   // con "riduci movimento" la via si scorre di lato
    if (pc.classList.contains('guidata')) { via.scrollLeft = 0; via.removeAttribute('tabindex'); largaVoce = voci[0].offsetWidth; W = document.documentElement.clientWidth; negozi.forEach(function (n) { n.x = n.li.offsetLeft; }); corsa = Math.max(1, via.offsetWidth - document.documentElement.clientWidth); pc.style.setProperty('--alta', innerHeight + corsa / PASSO + 'px'); }
    disegna();
  }
  function disegna() {
    attesa = false; var y = scrollY, H = innerHeight;
    var piena = y > ap.offsetHeight - 90; testata.classList.toggle('piena', piena);
    if (Math.abs(y - prima) > 6) { testata.classList.toggle('via', y > 60 && y > prima && !testata.classList.contains('aperto')); prima = y; }
    if (fermo) return;
    segni.forEach(function (g) { var r = g.parentNode.getBoundingClientRect(); if (r.top < H && r.bottom > 0) g.style.transform = 'rotate(' + ((r.top - H / 2) * -.09).toFixed(2) + 'deg)'; });   // i visi sullo sfondo girano con lo scorrimento
    if (y < H) tondo.style.transform = 'translate(' + px * 18 + 'px,' + py * 18 + 'px)';
    if (corsa) {
      var r = pc.getBoundingClientRect();
      if (r.top < H && r.bottom > 0) {
        var x = Math.min(corsa, Math.max(0, -r.top * PASSO)), q = x / corsa; via.style.transform = 'translateX(' + -x + 'px)'; palazzi.style.transform = 'translateX(' + -x * .22 + 'px)';
        alba.style.opacity = tra(q, .08, .85).toFixed(3); var ora = 0; negozi.forEach(function (n, i) { if (n.x - x < W * .5) ora = i; }); if (ora !== qui) { qui = ora; segmenti.forEach(function (b, i) { b.classList.toggle('qui', i === ora); b.classList.toggle('passata', i < ora); }); } sole.style.transform = 'translateY(' + (1 - morbida(tra(q, .02, .8))) * 68 + 'vh) rotate(' + (Math.min(q, .8) - .8) * 450 + 'deg)';
        negozi.forEach(function (n) {
          var cx = n.x - x + largaVoce / 2; if (cx < -largaVoce || cx > W + largaVoce) { n.o = cx < 0 ? 1 : 0; return; }
          var o = Math.round(morbida(tra(cx, W + largaVoce * .1, Math.max(W * .62, largaVoce * .75))) * 60) / 60, t = Math.round((.25 + .75 * tra(cx, W + largaVoce * .2, Math.max(W * .68, largaVoce * .8))) * 20) / 20;
          n.o = o;
          if (t !== n.t) { n.t = t; n.testi.forEach(function (e) { e.style.opacity = t; }); }
        });
      }
    }
  }
  function chiedi() { if (!attesa) { attesa = true; requestAnimationFrame(function () { if (attesa) disegna(); }); } }
  addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', misura);
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || scrollY > innerHeight) return; px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; chiedi(); }, { passive: true });
  // la barra in basso: undici tappe, si clicca per arrivare davanti a quella porta
  var tappe = $('#tappe'), segmenti = voci.map(function (li, i) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span></span>'; b.firstChild.textContent = $('h3', li).textContent; b.addEventListener('click', function () { vai(i); }); tappe.appendChild(b); return b; }), qui = -1;
  function vai(i) { if (corsa) { var meta = Math.min(corsa, Math.max(0, negozi[i].x + largaVoce / 2 - W * .45)); scrollTo({ top: pc.getBoundingClientRect().top + scrollY + meta / PASSO, behavior: fermo ? 'auto' : 'smooth' }); } else via.scrollTo({ left: voci[i].offsetLeft - 20 }); }
  // entrare: si apre l'interno (attivita.js); dall'interno si può andare al modulo con il tipo già scelto
  function iscrivi(tipo) { $('#tipo').value = tipo; $('#tipo').removeAttribute('aria-invalid'); salta($('#lista'), function () { $('#nome').focus({ preventScroll: true }); }); }
  voci.forEach(function (li, i) { li.addEventListener('click', function () { if (window.Attivita) Attivita.apri(i, iscrivi, vai); else iscrivi(li.dataset.tipo); }); });
  // ciò che serve alla scena 3D (tre.js) per restare agganciata ai testi
  window.Via = { voci: voci, passo: function () { return largaVoce; }, disegna: function () { if (attesa) disegna(); }, stato: function () { var x = Math.min(corsa, Math.max(0, -pc.getBoundingClientRect().top * PASSO)); return { x0: negozi[0].x - x, q: x / (corsa || 1), luci: negozi.map(function (n) { return Math.max(0, n.o); }) }; } };
  misura(); addEventListener('load', misura);

  /* ---------- conto alla rovescia ---------- */
  var conto = $('#conto'), dd = {}; $$('dd', conto).forEach(function (x) { dd[x.dataset.u] = x; });
  function batti() {
    var s = Math.floor((DATA_EVENTO - new Date()) / 1000);
    if (s <= 0) { conto.hidden = true; clearInterval(orologio); return; }
    dd.g.textContent = Math.floor(s / 86400); dd.h.textContent = Math.floor(s / 3600) % 24; dd.m.textContent = Math.floor(s / 60) % 60; dd.s.textContent = s % 60;
  }
  var orologio = setInterval(batti, 1000); batti();

  /* ---------- argomenti scelti ---------- */
  var tasti = $$('#scelte button'), quanti = $('#quanti'), scelti = $('#scelti');
  function argomenti() { return tasti.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return $('span', b).textContent; }); }
  var esame = '';
  function aggiorna() { var a = argomenti(); quanti.textContent = a.length ? (a.length === 1 ? '1 argomento scelto' : a.length + ' argomenti scelti') : ''; scelti.hidden = !a.length && !esame; scelti.textContent = (a.length ? 'Vorresti parlare di: ' + a.join(', ') + '. ' : '') + (esame ? 'Risultato del check-up: ' + esame + '.' : ''); }
  tasti.forEach(function (b, i) { b.style.setProperty('--i', i); b.addEventListener('click', function (e) {
    if (e.detail) { var r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }   // il bianco si allarga da dove tocchi
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); aggiorna(); }); });

  // dal check-up: #esame=Numeri-42_Prezzi-33… e #tipo=…  I dati stanno dopo il cancelletto, quindi non arrivano a nessun server finché non si invia il modulo
  (function () {
    if (location.hash === '#academy') { $('#info-academy').checked = true; history.replaceState(null, '', location.pathname + location.search); setTimeout(function () { $('#lista').scrollIntoView(); $('#nome').focus({ preventScroll: true }); }, 400); return; }
    var m = /^#(?=.)(?:esame=([^&]+))?&?(?:tipo=(.+))?$/.exec(location.hash); if (!m) return;
    try { esame = decodeURIComponent(m[1] || '').split('_').map(function (x) { return /^([A-Za-z]+)-(\d{1,3})$/.exec(x); }).filter(Boolean).map(function (x) { return x[1] + ' ' + x[2]; }).join(', '); var t = decodeURIComponent(m[2] || ''); if ([].some.call($('#tipo').options, function (o) { return o.value === t; })) $('#tipo').value = t; } catch (e) {}
    history.replaceState(null, '', location.pathname); aggiorna(); addEventListener('load', function () { setTimeout(function () { document.documentElement.style.scrollBehavior = 'auto'; $('#lista').scrollIntoView(); document.documentElement.style.scrollBehavior = ''; }, 60); });
  })();

  /* ---------- grafico: sul computer cresce riga per riga, su telefono e tablet quando arriva in vista ---------- */
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting && innerWidth <= 1020) { e[0].target.dataset.n = 4; o.disconnect(); } }, { threshold: .5 }).observe($('#crescita'));

  /* ---------- team: sul telefono i ritratti prendono colore quando sono al centro ---------- */
  if (matchMedia('(hover: none)').matches) $$('.persone figure').forEach(function (x) { new IntersectionObserver(function (e) { x.classList.toggle('colore', e[0].isIntersecting); }, { rootMargin: '-35% 0px -35% 0px' }).observe(x); });

  $$('.tabella > div').forEach(function (d, i) { d.style.setProperty('--i', i); });

  /* ---------- salva la data: scarica un appuntamento di due giornate ---------- */
  $('#calendario').addEventListener('click', function () {
    var g = function (n) { var x = new Date(DATA_EVENTO.getFullYear(), DATA_EVENTO.getMonth(), DATA_EVENTO.getDate() + n); return '' + x.getFullYear() + ('0' + (x.getMonth() + 1)).slice(-2) + ('0' + x.getDate()).slice(-2); };
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OSM Beauty//Beauty Strategy//IT', 'BEGIN:VEVENT', 'UID:beauty-strategy-2027@osm-beauty', 'DTSTAMP:20261230T090000Z', 'DTSTART;VALUE=DATE:' + g(0), 'DTEND;VALUE=DATE:' + g(2), 'SUMMARY:Beauty Strategy', "DESCRIPTION:L'evento dell'anno per chi fa impresa nel beauty. Sede e orari in arrivo.", 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'beauty-strategy.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  });

  /* ---------- pass: si compila mentre scrivi, segue il mouse, si gira quando sei in lista ---------- */
  var pass = $('#pass'), lista = $('#lista');
  function compila() { $('#pass-nome').textContent = ($('#nome').value.trim() + ' ' + $('#cognome').value.trim()).trim() || 'Il tuo nome'; $('#pass-attivita').textContent = $('#attivita').value.trim() || 'La tua attività'; }
  if (!fermo) lista.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; var r = pass.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / 620)), y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 420));
    pass.style.setProperty('--ry', x * 20 + 'deg'); pass.style.setProperty('--rx', y * -14 + 'deg'); pass.style.setProperty('--luce', 50 - x * 50 + '%');
  }, { passive: true });

  /* ---------- modulo ----------
     Per ora i dati arrivano via email con Web3Forms, come nei siti OSM Business Club. */
  var WEB3FORMS_KEY = 'a3fa3367-8427-4e0c-8e6a-5fdefbdc670d', INFORMATIVA = '30/12/2026';
  var f = $('#modulo'), esito = $('.esito', f), invia = $('button[type=submit]', f), testo = invia.textContent;
  function mostra(tipo, t, c) { esito.className = 'esito intero ' + tipo; esito.textContent = t; if (c) { c.setAttribute('aria-invalid', 'true'); c.focus(); } }
  f.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); pass.classList.remove('fatto'); compila(); }); compila();
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (invia.disabled) return;
    esito.textContent = '';
    var manca = $$('[required]', f).filter(function (c) { return c.type === 'checkbox' ? !c.checked : !c.value.trim(); })[0];
    if (manca) return mostra('errore', manca.type === 'checkbox' ? "Conferma di aver letto l'informativa privacy." : 'Compila il campo «' + $('label[for="' + manca.id + '"]').textContent + '».', manca);
    if (!$('#email').checkValidity()) return mostra('errore', "Controlla l'indirizzo email: sembra incompleto.", $('#email'));
    if ($('#telefono').value.replace(/\D/g, '').length < 6) return mostra('errore', 'Controlla il numero di telefono: sembra incompleto.', $('#telefono'));
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
    if (d.botcheck) return;
    d.access_key = WEB3FORMS_KEY; d.from_name = 'Sito Beauty Strategy'; d.subject = "Beauty Strategy, lista d'attesa: " + d.Nome + ' ' + d.Cognome;
    d['Altre comunicazioni OSM Beauty'] = $('#comunicazioni').checked ? 'SÌ' : 'NO'; d['Informativa letta'] = 'versione del ' + INFORMATIVA;
    d['Argomenti di interesse'] = argomenti().join(', ') || 'nessuno indicato'; if (esame) d['Risultato del check-up'] = esame;
    invia.disabled = true; invia.textContent = 'Invio in corso…';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); }).then(function (r) { if (String(r.success) !== 'true') throw new Error(r.message); f.reset(); pass.classList.add('fatto'); if (innerWidth <= 1020) pass.scrollIntoView({ block: 'center' }); tasti.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); aggiorna(); $$('[aria-invalid]', f).forEach(function (c) { c.removeAttribute('aria-invalid'); }); mostra('ok', 'Grazie, sei in lista. Ti scriviamo quando aprono le iscrizioni.'); })
      .catch(function () { mostra('errore', 'Non siamo riusciti a inviare i tuoi dati. Riprova tra poco.'); })
      .then(function () { invia.disabled = false; invia.textContent = testo; });
  });
})();
