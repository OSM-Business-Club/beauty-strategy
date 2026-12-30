/* CALCOLATORI: tutto avviene nel browser, nessun dato viene inviato */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  function leggi(id, min, max) {   // accetta 1.200,50 · 1200,50 · 15.40 · 1.200
    var c = $(id), s = c.value.trim().replace(/[\s€%]/g, ''); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    var n = /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN, ok = n >= min && n <= max; if (ok) c.removeAttribute('aria-invalid'); else c.setAttribute('aria-invalid', 'true'); return ok ? n : NaN;
  }
  function num(n, d) { var s = Math.abs(n).toFixed(d || 0).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, '.'); return (n < 0 && +n.toFixed(d || 0) !== 0 ? '−' : '') + s.join(','); }
  function eur(n, d) { return num(n, d) + '\u00a0€'; }
  function iva(k) { return 1 + document.querySelector('[name=iva' + k + ']:checked').value / 100; }
  function legenda(id, righe) { $(id).innerHTML = righe.map(function (r) { return '<li>' + (r[2] ? '<b style="background:' + r[2] + '"></b>' : '') + '<span>' + r[0] + '</span><strong>' + r[1] + '</strong></li>'; }).join(''); }
  function manca(g, f) { $(g).textContent = '–'; $(g).classList.remove('sotto'); $(f).textContent = 'Controlla i numeri nei campi segnati in rosso.'; }
  function cursori() { document.querySelectorAll('.scorri').forEach(function (l) { var i = l.querySelector('input'); l.querySelector('output').textContent = i.value + (i.id === 's-agenda' ? '%' : ''); }); }

  function servizio() {
    var p = leggi('s-prezzo', .01, 1e5), t = leggi('s-durata', 1, 1440), m = leggi('s-prodotti', 0, 1e5), l = leggi('s-lavoro', 0, 1e4), f = leggi('s-fissi', 0, 1e7), o = leggi('s-ore', 1, 1e5), a = +$('s-agenda').value / 100, v = iva(1);
    if (isNaN(p + t + m + l + f + o)) { $('s-legenda').innerHTML = $('s-striscia').innerHTML = ''; return manca('s-resto', 's-frase'); }
    function resto(p, a) { return p / v - (l + f / o) / a * t / 60 - m; }
    var iv = p - p / v, la = l / a * t / 60, fi = f / o / a * t / 60, r = resto(p, a), tot = Math.max(p, iv + la + m + fi);
    $('s-resto').textContent = eur(r, 2); $('s-resto').classList.toggle('sotto', r < 0);
    var righe = [['IVA', iv, '#8f6f80'], ['Lavoro', la, '#8c2257'], ['Prodotti e materiale', m, '#c33c80'], ['Costi fissi', fi, '#f07fb2'], ['Resta a te', r, '#fff']];
    $('s-striscia').innerHTML = righe.map(function (x) { return '<i style="background:' + x[2] + ';--v:' + Math.max(0, x[1] / tot) * .97 + '"></i>'; }).join('');
    legenda('s-legenda', righe.map(function (x) { return [x[0], eur(x[1], 2), x[2]]; }));
    var fr = r < 0 ? 'Con questi numeri ogni servizio ti costa più di quanto incassi. ' : ''; if (a < 1) { var b = Math.min(1, a + .1); var pc = Math.round(b * 100); fr += 'Con l’agenda piena ' + (pc > 79 && pc < 90 ? 'all’' : 'al ') + pc + '% resterebbero ' + eur(resto(p, b), 2) + '. '; }
    $('s-frase').textContent = fr + 'Con 5 euro in più sul prezzo ne resterebbero ' + eur(resto(p + 5, a), 2) + '.';
  }
  function pareggio() {
    var f = leggi('p-fissi', 0, 1e8), c = leggi('p-variabili', 0, 99), i = leggi('p-incasso', 1, 1e9), g = leggi('p-giorni', 1, 31), s = leggi('p-scontrino', .01, 1e6), v = iva(2);
    if (isNaN(f + c + i + g + s)) { $('p-legenda').innerHTML = $('p-mese').innerHTML = ''; return manca('p-pari', 'p-frase'); }
    g = Math.round(g); var pari = f / (1 - c / 100) * v, giorno = Math.max(1, Math.ceil(pari / (i / g) - 1e-9)), utile = i / v * (1 - c / 100) - f;
    $('p-pari').textContent = eur(pari);
    $('p-frase').textContent = giorno > g ? 'Con l’incasso di adesso non ci arrivi: ogni mese mancano ' + eur(pari - i) + '.' : giorno === g ? 'Ci arrivi l’ultimo giorno di apertura: per te non resta quasi niente.' : 'Ci arrivi il ' + giorno + '° giorno di apertura su ' + g + '. ' + (g - giorno === 1 ? 'Solo l’ultimo giorno lavori' : 'Negli altri ' + (g - giorno) + ' lavori') + ' per far guadagnare la tua impresa.';
    var h = ''; for (var k = 1; k <= g; k++) h += '<i style="--i:' + k + '"' + (k > giorno ? ' class="tuo"' : '') + '>' + k + '</i>'; $('p-mese').innerHTML = h;
    legenda('p-legenda', [['Giorni che pagano i costi', Math.min(giorno, g), '#43303a'], ['Giorni che lavori per l’impresa', Math.max(0, g - giorno), '#f07fb2'], ['Incasso necessario ogni giorno', eur(pari / g)], ['Clienti necessari ogni giorno', num(Math.ceil(pari / g / s - 1e-9))], [utile < 0 ? 'Perdita del mese' : 'Resta a fine mese, prima delle tasse', eur(utile)]]);
  }
  function ritorno() {
    var c = leggi('r-clienti', 1, 1e7), s = leggi('r-spesa', .01, 1e6), n = leggi('r-visite', .1, 400), p = +$('r-persi').value, r = +$('r-recupero').value;
    if (isNaN(c + s + n)) { $('r-legenda').innerHTML = ''; $('r-perso').textContent = '–'; $('r-frase').textContent = 'Controlla i numeri nei campi segnati in rosso.'; return; }
    var persi = Math.round(c * p / 100), rec = Math.round(persi * r / 100), a = s * n;
    $('r-perso').textContent = eur(persi * a); $('r-frase').textContent = 'Richiamandoli e facendone tornare ' + num(rec) + ' su ' + num(persi) + ', in un anno rientrano ' + eur(rec * a) + ' di incasso.';
    legenda('r-legenda', [['Clienti che non tornano', num(persi)], ['Quanto spende un cliente in un anno', eur(a)], ['Contatti al giorno per sentirli tutti in tre mesi', num(Math.ceil(persi / 65))]]);
  }
  function tutto() { cursori(); servizio(); pareggio(); ritorno(); }
  document.querySelectorAll('.calc').forEach(function (s) { s.addEventListener('input', tutto); s.addEventListener('change', tutto); }); tutto();
})();
