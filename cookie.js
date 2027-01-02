/* COOKIE. Oggi il sito usa solo memoria tecnica: l'avviso informa e basta, non c'è nulla da accettare o rifiutare.
   Quando si aggiunge un servizio esterno (video, mappa) basta scriverlo in CATEGORIE, per esempio
     video: { nome: 'Video', testo: 'Interviste ospitate su YouTube (Google).' }
   aumentare VERSIONE e aggiornare privacy.html: l'avviso mostra da solo Accetta, Rifiuta e Personalizza.
   Il servizio va fatto partire con BeautyCookie.quando('video', funzione), mai prima del consenso. */
(function () {
  var CHIAVE = 'beauty-cookie', VERSIONE = 1, DURATA = 182 * 864e5, CATEGORIE = {};
  var chiavi = Object.keys(CATEGORIE), attese = [], stato = leggi(), avviso, finestra;
  function leggi() { try { var s = JSON.parse(localStorage.getItem(CHIAVE) || 'null'); if (s && s.v === VERSIONE && Date.now() - s.data < DURATA) return s; } catch (e) {} return { v: VERSIONE, data: 0, letto: false, si: {} }; }
  function applica() { attese = attese.filter(function (a) { if (!stato.si[a.k]) return true; a.fn(); return false; }); }
  function salva(si) {
    var tolto = chiavi.some(function (k) { return stato.si[k] && !si[k]; });
    stato = { v: VERSIONE, data: Date.now(), letto: true, si: si }; try { localStorage.setItem(CHIAVE, JSON.stringify(stato)); } catch (e) {}
    if (avviso) { avviso.remove(); avviso = null; } applica(); if (tolto) location.reload();
  }
  function tutte(v) { var s = {}; chiavi.forEach(function (k) { s[k] = v; }); return s; }
  function crea(tag, classe, html) { var e = document.createElement(tag); e.className = classe; e.innerHTML = html; return e; }
  function preferenze() {
    if (finestra) finestra.remove();
    finestra = crea('dialog', 'ck-finestra', '<h2>Preferenze cookie</h2><div class="ck-voce"><strong>Necessari</strong><em>Sempre attivi</em><span>Ricordano che hai letto l’avviso. Non raccolgono dati su di te.</span></div>' +
      chiavi.map(function (k) { return '<label class="ck-voce"><strong>' + CATEGORIE[k].nome + '</strong><input type="checkbox" data-k="' + k + '"' + (stato.si[k] ? ' checked' : '') + '><span>' + CATEGORIE[k].testo + '</span></label>'; }).join('') +
      (chiavi.length ? '' : '<p>Al momento il sito non usa altri cookie: niente pubblicità, niente statistiche delle visite.</p>') +
      '<div class="ck-tasti"><button type="button" class="btn">' + (chiavi.length ? 'Salva le mie scelte' : 'Ho capito') + '</button></div>');
    finestra.setAttribute('aria-label', 'Preferenze cookie');
    finestra.querySelector('.btn').addEventListener('click', function () { var s = {}; finestra.querySelectorAll('[data-k]').forEach(function (c) { s[c.dataset.k] = c.checked; }); finestra.close(); salva(s); });
    document.body.appendChild(finestra); finestra.showModal();
  }
  function mostra() {
    if (stato.letto || avviso) return;
    avviso = crea('section', 'ck-avviso', '<p>' + (chiavi.length ? 'Usiamo solo strumenti necessari. ' + chiavi.map(function (k) { return CATEGORIE[k].nome; }).join(' e ') + ' di servizi esterni partono soltanto se li accetti.' : 'Questo sito usa solo cookie e strumenti tecnici necessari: niente pubblicità, niente profilazione.') + '</p><div class="ck-tasti">' +
      (chiavi.length ? '<button type="button" class="btn" data-no>Rifiuta</button><button type="button" class="btn" data-si>Accetta</button><button type="button" class="link" data-pref>Personalizza</button>' : '<button type="button" class="btn" data-no>Ho capito</button>') + '<a href="privacy.html">Privacy e cookie</a></div>');
    avviso.setAttribute('role', 'region'); avviso.setAttribute('aria-label', 'Avviso sui cookie');
    avviso.addEventListener('click', function (e) { if (e.target.closest('[data-no]')) salva(tutte(false)); else if (e.target.closest('[data-si]')) salva(tutte(true)); else if (e.target.closest('[data-pref]')) preferenze(); });
    document.body.appendChild(avviso);
  }
  window.BeautyCookie = { quando: function (k, fn) { attese.push({ k: k, fn: fn }); applica(); }, preferenze: preferenze };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-cookie]')) preferenze(); });
  // con soli strumenti tecnici l'avviso aspetta la fine dell'ingresso, per non coprire il titolo
  if (chiavi.length || !document.querySelector('.apertura')) mostra(); else setTimeout(mostra, 3400);
})();
