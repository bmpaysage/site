(function () {
  var C = window.SITE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var lienOk = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };

  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var v = C[el.getAttribute('data-cfg')]; if (v) el.textContent = v;
  });
  var an = $('annee'); if (an) an.textContent = new Date().getFullYear();

  // Telephone et e-mail
  var n = String(C.telephone || '').replace(/[^\d+]/g, '');
  if (n.charAt(0) === '0') n = '+33' + n.slice(1);
  $('c-tel').href = 'tel:' + n; $('c-tel-num').textContent = C.telephone || '';
  $('c-mail').href = 'mailto:' + (C.email || ''); $('c-mail-txt').textContent = C.email || '';
  var pt = $('pied-tel'); if (pt) { pt.href = 'tel:' + n; pt.textContent = C.telephone || ''; }
  var pe = $('pied-email'); if (pe) { pe.href = 'mailto:' + (C.email || ''); pe.textContent = C.email || ''; }

  // Puces "ce que vous voulez faire" -> formulaire avec le service deja choisi
  var puces = $('puces-services');
  (C.categories || []).forEach(function (cat) {
    (cat.services || []).forEach(function (s) {
      var a = document.createElement('a');
      a.className = 'puce puce-' + (cat.couleur || 'vert');
      a.href = 'index.html?service=' + encodeURIComponent(s.titre) + '#rdv';
      a.textContent = s.titre;
      puces.appendChild(a);
    });
  });

  // Facebook : cache tant que le lien n'est pas rempli
  if (lienOk(C.lien_facebook)) { $('c-fb').href = C.lien_facebook; } else { $('c-fb').hidden = true; }

  // Avis Google
  var voir = lienOk(C.lien_avis_google), laisser = lienOk(C.lien_laisser_avis);
  if (voir) $('c-voir-avis').href = C.lien_avis_google; else $('c-voir-avis').hidden = true;
  if (laisser) $('c-laisser-avis').href = C.lien_laisser_avis; else $('c-laisser-avis').hidden = true;
  if (!voir && !laisser) $('c-avis').hidden = true;
  if (C.note_google && C.nombre_avis) {
    var note = $('c-note'); note.hidden = false;
    note.textContent = '★ ' + C.note_google + ' / 5 sur ' + C.nombre_avis + ' avis';
  }
})();
