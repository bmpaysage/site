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
  $('hero-tel').textContent = C.telephone || 'Appeler';
  $('rdv-tel').textContent = C.telephone || '';
  $('pied-tel').textContent = C.telephone || '';
  $('pied-email').href = 'mailto:' + (C.email || '');
  $('pied-email').textContent = C.email || '';

  // ---------- Services : 3 parties, chaque ligne remplit le formulaire ----------
  var liste = $('services-liste');
  var select = $('service');
  var cats = C.categories || [{ titre: 'Nos services', couleur: 'vert', services: C.services || [] }];
  cats.forEach(function (cat) {
    var bloc = document.createElement('div');
    bloc.className = 'categorie cat-' + (cat.couleur || 'vert');
    var tete = document.createElement('div'); tete.className = 'cat-tete';
    var h = document.createElement('h3'); h.textContent = cat.titre; tete.appendChild(h);
    if (cat.intro) { var pi = document.createElement('p'); pi.textContent = cat.intro; tete.appendChild(pi); }
    if (cat.impot) { var bi = document.createElement('a'); bi.className = 'cat-impot'; bi.href = '#credit-impot'; bi.textContent = '50 % de crédit d\'impôt'; tete.appendChild(bi); }
    bloc.appendChild(tete);
    var ul = document.createElement('ul'); ul.className = 'cat-liste';
    var groupe = document.createElement('optgroup'); groupe.label = cat.titre;
    (cat.services || []).forEach(function (s) {
      var li = document.createElement('li');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'service';
      var t = document.createElement('h4'); t.textContent = s.titre;
      var p = document.createElement('p'); p.textContent = s.texte;
      var cta = document.createElement('span'); cta.className = 'cta'; cta.textContent = 'Demander un devis';
      b.append(t, p, cta);
      b.addEventListener('click', function () { choisirService(s.titre); });
      li.appendChild(b); ul.appendChild(li);
      var o = document.createElement('option'); o.textContent = s.titre; groupe.appendChild(o);
    });
    bloc.appendChild(ul);
    liste.appendChild(bloc);
    select.appendChild(groupe);
  });
  var autre = document.createElement('option'); autre.textContent = 'Autre / je ne sais pas encore'; select.appendChild(autre);
  try {
    var demande = new URLSearchParams(location.search).get('service');
    if (demande) { select.value = demande; }
  } catch (e) {}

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
    var ph = box.querySelector('img');
    var ratio = function () { if (ph.naturalWidth) box.style.setProperty('--ratio', ph.naturalWidth / ph.naturalHeight); };
    if (ph.complete) ratio(); else ph.addEventListener('load', ratio);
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


  // ---------- Aide a la saisie de l'adresse + zone d'intervention ----------
  var champAdr = $('adresse'), listeAdr = $('adresse-suggestions'), infoAdr = $('adresse-info');
  var adrChoisie = null, minuterie = null, idxActif = -1, resultats = [], reqNo = 0;
  var RAYON = Number(C.rayon_km) || 30;
  function distanceKm(lat, lon) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (lat - C.centre_lat) * rad, dLon = (lon - C.centre_lon) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(C.centre_lat * rad) * Math.cos(lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  var cacheAdr = {};
  async function chercherAdresse(q, limite) {
    q = q.replace(/[-']/g, ' ').replace(/\s+/g, ' ').trim();
    var cle = q.toLowerCase() + '|' + limite;
    if (cacheAdr[cle]) return cacheAdr[cle];
    var p = 'q=' + encodeURIComponent(q) + '&limit=' + Math.max(limite, 8) + '&autocomplete=1&lat=' + C.centre_lat + '&lon=' + C.centre_lon;
    var urls = ['https://data.geopf.fr/geocodage/search?' + p, 'https://api-adresse.data.gouv.fr/search/?' + p];
    for (var i = 0; i < urls.length; i++) {
      try {
        var r = await fetch(urls[i]);
        if (!r.ok) continue;
        var j = await r.json();
        var res = (j.features || []).map(function (f) {
          var c = f.geometry.coordinates;
          return { label: f.properties.label, ville: f.properties.city || '', lat: c[1], lon: c[0], km: distanceKm(c[1], c[0]), score: f.properties.score || 0 };
        });
        // Les adresses de la zone passent devant, puis par pertinence
        var meilleur = res.reduce(function (m, a) { return Math.max(m, a.score); }, 0);
        res.sort(function (a, b) {
          var za = a.km <= RAYON && a.score >= meilleur * 0.6, zb = b.km <= RAYON && b.score >= meilleur * 0.6;
          return za !== zb ? (za ? -1 : 1) : b.score - a.score;
        });
        res = res.slice(0, limite);
        cacheAdr[cle] = res;
        return res;
      } catch (e) {}
    }
    return null; // service indisponible
  }
  function fermerListe() { listeAdr.hidden = true; listeAdr.textContent = ''; idxActif = -1; champAdr.setAttribute('aria-expanded', 'false'); }
  function horsZoneTexte(a) {
    return 'Désolé, ' + (a.ville || 'cette adresse') + ' est à ' + Math.round(a.km) + ' km de Gandelu : c\'est en dehors de notre zone d\'intervention (' + RAYON + ' km). Nous ne pourrons pas nous déplacer, nous vous conseillons de chercher un paysagiste proche de chez vous.';
  }
  function verifierZone(a) {
    adrChoisie = a;
    infoAdr.hidden = false;
    if (a.km > RAYON) {
      infoAdr.className = 'adresse-info hors';
      infoAdr.textContent = horsZoneTexte(a);
      btn.disabled = true;
    } else {
      infoAdr.className = 'adresse-info dans';
      infoAdr.textContent = '✓ Dans notre zone d\'intervention (' + Math.max(1, Math.round(a.km)) + ' km de Gandelu)';
      btn.disabled = false;
    }
  }
  function choisir(a) { champAdr.value = a.label; fermerListe(); verifierZone(a); }
  function surligner(i) {
    idxActif = i;
    [].forEach.call(listeAdr.children, function (li, k) { li.classList.toggle('actif', k === i); li.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
  }
  function montrerListe(res) {
    resultats = res; listeAdr.textContent = ''; idxActif = -1;
    if (!res.length) { fermerListe(); return; }
    res.forEach(function (a, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'sugg-' + i;
      var t = document.createElement('span'); t.textContent = a.label; li.appendChild(t);
      if (a.km > RAYON) { var h = document.createElement('em'); h.textContent = 'hors zone'; li.appendChild(h); li.classList.add('hors'); }
      li.addEventListener('mousedown', function (ev) { ev.preventDefault(); choisir(a); });
      listeAdr.appendChild(li);
    });
    listeAdr.hidden = false; champAdr.setAttribute('aria-expanded', 'true');
  }
  if (champAdr && listeAdr) {
    champAdr.addEventListener('input', function () {
      adrChoisie = null; infoAdr.hidden = true; btn.disabled = false;
      clearTimeout(minuterie);
      var q = champAdr.value.trim();
      if (q.length < 3) { fermerListe(); return; }
      minuterie = setTimeout(async function () {
        var n = ++reqNo;
        var res = await chercherAdresse(q, 6);
        if (n !== reqNo || res === null) return;
        montrerListe(res);
      }, 320);
    });
    champAdr.addEventListener('keydown', function (ev) {
      if (listeAdr.hidden) return;
      var n = listeAdr.children.length;
      if (ev.key === 'ArrowDown') { ev.preventDefault(); surligner((idxActif + 1) % n); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); surligner((idxActif - 1 + n) % n); }
      else if (ev.key === 'Enter' && idxActif >= 0) { ev.preventDefault(); choisir(resultats[idxActif]); }
      else if (ev.key === 'Escape') fermerListe();
    });
    champAdr.addEventListener('blur', function () { setTimeout(fermerListe, 150); });
  }

  // Alerte e-mail au paysagiste via Web3Forms (la demande est deja enregistree : si l'alerte echoue, rien n'est perdu)
  function alerter(d) {
    var cle = C.cle_alerte || '';
    if (!/^[0-9a-f-]{36}$/i.test(cle)) return;
    var corps = {
      access_key: cle,
      subject: 'Nouvelle demande de RDV – ' + d.nom + ' (' + d.service + ')',
      from_name: 'Site ' + (C.entreprise || ''),
      'Reçue le': new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' }),
      Nom: d.nom,
      'Téléphone': d.telephone,
      'E-mail': d.email || '—',
      Adresse: d.adresse + (d.km != null ? '  (' + d.km + ' km de Gandelu)' : ''),
      Travaux: d.service,
      'Date souhaitée': d.date_souhaitee || 'Pas de préférence',
      'Créneau': d.creneau,
      Message: d.message || '—',
      'Gérer la demande': location.href.replace(/[^\/]*$/, '') + 'admin.html'
    };
    try {
      fetch('https://api.web3forms.com/submit', {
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
    // Verifie la zone : si l'adresse n'a pas ete choisie dans la liste, on la cherche
    if (!adrChoisie || adrChoisie.label !== val('adresse')) {
      var trouve = await chercherAdresse(val('adresse'), 1);
      if (trouve && trouve.length && trouve[0].score > 0.35) verifierZone(trouve[0]);
      else if (trouve) {
        btn.disabled = false; btn.textContent = 'Envoyer ma demande';
        afficher('erreur', 'Nous ne trouvons pas cette adresse. Tapez votre commune et choisissez-la dans la liste proposée.');
        champAdr.focus(); return;
      }
    }
    if (adrChoisie && adrChoisie.km > RAYON) {
      btn.textContent = 'Envoyer ma demande';
      afficher('erreur', horsZoneTexte(adrChoisie));
      return;
    }
    var donnees = {
      nom: val('nom'), telephone: val('telephone'), email: val('email') || null, adresse: val('adresse'),
      service: val('service'), date_souhaitee: val('date_souhaitee') || null, creneau: val('creneau'), message: val('message') || null
    };
    try {
      var res = await client.from('demandes').insert(donnees);
      if (res.error) throw res.error;
      alerter(Object.assign({ km: adrChoisie ? Math.round(adrChoisie.km) : null }, donnees));
      if (window.bmStat) window.bmStat('demande');
      afficher('ok', '🌱 Demande envoyée ! On vous rappelle rapidement pour fixer la date.');
      form.reset(); adrChoisie = null; infoAdr.hidden = true;
    } catch (e) {
      afficher('erreur', 'La demande n\'a pas pu partir. Réessayez, ou appelez le ' + (C.telephone || '') + '.');
    } finally {
      btn.disabled = !!(adrChoisie && adrChoisie.km > RAYON); btn.textContent = 'Envoyer ma demande';
    }
  });
})();

// ---------- Contrats d'entretien : prix au mois / a l'annee + devis ----------
(function () {
  var boutons = document.querySelectorAll('.periode button');
  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-periode');
      boutons.forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      document.querySelectorAll('#contrats [data-' + p + ']').forEach(function (el) { el.textContent = el.getAttribute('data-' + p); });
    });
  });
  document.querySelectorAll('.formule-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var sel = document.getElementById('service');
      var msg = document.getElementById('message');
      if (sel) {
        var ok = Array.prototype.some.call(sel.options, function (o) { return o.value === "Contrat d'entretien"; });
        if (ok) sel.value = "Contrat d'entretien";
      }
      var ligne = 'Formule souhaitée : ' + b.getAttribute('data-formule');
      if (msg && msg.value.indexOf('Formule souhaitée') === -1) msg.value = ligne + (msg.value ? '\n' + msg.value : '');
      else if (msg) msg.value = msg.value.replace(/Formule souhaitée : \S+/, ligne);
      if (window.bmStat) window.bmStat('clic_devis');
      var rdv = document.getElementById('rdv');
      if (rdv) rdv.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      var champ = document.getElementById('champ-service');
      if (champ) { champ.classList.remove('flash'); void champ.offsetWidth; champ.classList.add('flash'); }
      setTimeout(function () { var n = document.getElementById('nom'); if (n) n.focus({ preventScroll: true }); }, 600);
    });
  });
})();
