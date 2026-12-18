// Compteur de visites anonyme (aucun cookie, aucune donnee personnelle).
// Visible uniquement par l'admin dans admin.html.
(function () {
  var C = window.SITE_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return;
  var estAdmin = false;
  try { estAdmin = localStorage.getItem('bm_admin') === '1'; } catch (e) {}
  if (estAdmin || /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)) {
    window.bmStat = function () {};
    return;
  }

  function dejaCompte(type) {
    try {
      var k = 'bm_stat_' + type;
      if (sessionStorage.getItem(k)) return true;
      sessionStorage.setItem(k, '1');
    } catch (e) {}
    return false;
  }

  // Une seule fois par visite et par type : on compte des personnes, pas des clics repetes
  window.bmStat = function (type) {
    if (dejaCompte(type)) return;
    try {
      fetch(C.SUPABASE_URL + '/rest/v1/stats', {
        method: 'POST',
        keepalive: true,
        headers: { apikey: C.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ type: type, page: (location.pathname || '/').slice(0, 80) })
      }).catch(function () {});
    } catch (e) {}
  };

  window.bmStat('visite');

  // Clic sur un bouton "Demander un devis" (ou un service, ou le formulaire)
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('a, button');
    if (!el) return;
    var href = el.getAttribute('href') || '';
    if (/#rdv|service=/.test(href) || el.closest('.cat-liste') || el.closest('.carte-devis')) window.bmStat('clic_devis');
  }, true);
  var f = document.getElementById('form-rdv');
  if (f) f.addEventListener('focusin', function () { window.bmStat('clic_devis'); });
})();
