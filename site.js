(function () {
  var C = window.SITE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Infos de l'entreprise (toujours en texte) ----------
  document.querySelectorAll('[data-cfg]').forEach(function (el) {
    var v = C[el.getAttribute('data-cfg')];
    if (v) el.textContent = v;
  });
  $('annee').textContent = new Date().getFullYear();

  function telLien(t) {
    var n = String(t || '').replace(/[^\d+]/g, '');
    if (n.charAt(0) === '0') n = '+33' + n.slice(1);
    return 'tel:' + n;
  }
  ['hero-tel', 'rdv-tel', 'pied-tel', 'mob-tel'].forEach(function (id) { var a = $(id); if (a) a.href = telLien(C.telephone); });
  $('hero-tel').textContent = 'Appeler le ' + (C.telephone || '');
  $('rdv-tel').textContent = C.telephone || '';
  $('pied-tel').textContent = C.telephone || '';
  $('pied-email').href = 'mailto:' + (C.email || '');
  $('pied-email').textContent = C.email || '';

  // ---------- Services : tuiles qui remplissent le formulaire ----------
  var liste = $('services-liste');
  var select = $('service');
  (C.services || []).forEach(function (s) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'service';
    var ico = document.createElement('span'); ico.className = 'ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = s.icone || '🌿';
    var h = document.createElement('h3'); h.textContent = s.titre;
    var p = document.createElement('p'); p.textContent = s.texte;
    var cta = document.createElement('span'); cta.className = 'cta'; cta.textContent = 'Je veux ça';
    b.append(ico, h, p, cta);
    b.addEventListener('click', function () { choisirService(s.titre); });
    liste.appendChild(b);
    var o = document.createElement('option'); o.textContent = s.titre; select.appendChild(o);
  });
  var autre = document.createElement('option'); autre.textContent = 'Autre / je ne sais pas encore'; select.appendChild(autre);

  function choisirService(titre) {
    select.value = titre;
    $('rdv').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var champ = $('champ-service');
    champ.classList.remove('flash'); void champ.offsetWidth; champ.classList.add('flash');
    setTimeout(function () { $('nom').focus({ preventScroll: true }); }, 600);
  }

  // ---------- Comparateurs avant / apres ----------
  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var r = box.querySelector('input[type=range]');
    var maj = function () { box.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', function () { box.classList.remove('indice'); maj(); });
    maj();
  });
  // Un seul petit mouvement au chargement, pour montrer qu'on peut glisser
  var premier = document.querySelector('[data-compare]');
  if (premier && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var r0 = premier.querySelector('input');
    var etapes = [28, 72, 50];
    premier.classList.add('indice');
    etapes.forEach(function (v, i) {
      setTimeout(function () {
        if (!premier.classList.contains('indice')) return;
        r0.value = v; premier.style.setProperty('--pos', v + '%');
        if (i === etapes.length - 1) setTimeout(function () { premier.classList.remove('indice'); }, 650);
      }, 900 + i * 700);
    });
  }

  // ---------- Formulaire ----------
  var d = $('date_souhaitee');
  var auj = new Date(); auj.setMinutes(auj.getMinutes() - auj.getTimezoneOffset());
  d.min = auj.toISOString().slice(0, 10);

  var form = $('form-rdv'), retour = $('retour'), btn = $('btn-envoyer');
  function afficher(type, texte) { retour.className = 'retour ' + type; retour.textContent = texte; }

  var client = null;
  try {
    if (window.supabase && C.SUPABASE_URL && C.SUPABASE_URL.indexOf('XXXX') === -1) {
      client = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    }
  } catch (e) { client = null; }


  // Alerte e-mail au paysagiste (la demande est deja enregistree : si l'alerte echoue, rien n'est perdu)
  function alerter(d) {
    if (!C.email_alerte) return;
    var corps = {
      _subject: 'Nouvelle demande de RDV – ' + d.nom + ' (' + d.service + ')',
      _template: 'table',
      _captcha: 'false',
      Nom: d.nom,
      'Téléphone': d.telephone,
      'E-mail': d.email || '—',
      Adresse: d.adresse,
      Travaux: d.service,
      'Date souhaitée': d.date_souhaitee || 'Pas de préférence',
      'Créneau': d.creneau,
      Message: d.message || '—',
      'Gérer la demande': location.href.replace(/[^\/]*$/, '') + 'admin.html'
    };
    try {
      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(C.email_alerte), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(corps)
      }).catch(function () {});
    } catch (e) {}
  }

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var val = function (id) { return $(id).value.trim(); };
    if (val('site_web')) { afficher('ok', 'Demande envoyée. Merci !'); form.reset(); return; } // robot
    if (val('nom').length < 2 || val('telephone').replace(/\D/g, '').length < 9 || val('adresse').length < 2) {
      afficher('erreur', 'Indiquez votre nom, un numéro de téléphone valide et la commune du jardin.');
      return;
    }
    if (!$('consent').checked) { afficher('erreur', 'Cochez la case d\'accord pour que nous puissions traiter votre demande.'); return; }
    if (!client) { afficher('erreur', 'Le formulaire n\'est pas encore activé. Appelez le ' + (C.telephone || '') + '.'); return; }

    btn.disabled = true; btn.textContent = 'Envoi…';
    var donnees = {
      nom: val('nom'), telephone: val('telephone'), email: val('email') || null, adresse: val('adresse'),
      service: val('service'), date_souhaitee: val('date_souhaitee') || null, creneau: val('creneau'), message: val('message') || null
    };
    try {
      var res = await client.from('demandes').insert(donnees);
      if (res.error) throw res.error;
      alerter(donnees);
      afficher('ok', '🌱 Demande envoyée ! On vous rappelle rapidement pour fixer la date.');
      form.reset();
    } catch (e) {
      afficher('erreur', 'La demande n\'a pas pu partir. Réessayez, ou appelez le ' + (C.telephone || '') + '.');
    } finally {
      btn.disabled = false; btn.textContent = 'Envoyer ma demande';
    }
  });
})();
