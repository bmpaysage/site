// Pages "Paysagiste a <ville>" : remplit les infos depuis config.js
(function () {
  var C = window.SITE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var v = C[el.getAttribute('data-cfg')]; if (v) el.textContent = v;
  });
  var an = $('annee'); if (an) an.textContent = new Date().getFullYear();
  var n = String(C.telephone || '').replace(/[^\d+]/g, '');
  if (n.charAt(0) === '0') n = '+33' + n.slice(1);
  document.querySelectorAll('.lien-tel').forEach(function (a) { a.href = 'tel:' + n; if (!a.textContent.trim()) a.textContent = C.telephone || ''; });
  var pt = $('pied-tel'); if (pt) { pt.href = 'tel:' + n; pt.textContent = C.telephone || ''; }
  var pe = $('pied-email'); if (pe) { pe.href = 'mailto:' + (C.email || ''); pe.textContent = C.email || ''; }
  var puces = $('puces-services');
  if (puces) (C.categories || []).forEach(function (cat) {
    (cat.services || []).forEach(function (s) {
      var a = document.createElement('a');
      a.className = 'puce puce-' + (cat.couleur || 'vert');
      a.href = 'index.html?service=' + encodeURIComponent(s.titre) + '#rdv';
      a.textContent = s.titre;
      puces.appendChild(a);
    });
  });
})();
