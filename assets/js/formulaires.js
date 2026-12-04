/* BELARDI Golf House — envoi des formulaires (liste d'attente, contact).
   Les messages partent par FormSubmit (formsubmit.co), qui les relaie par e-mail
   à l'adresse ci-dessous : aucun logiciel de messagerie n'est nécessaire côté
   visiteur. Si l'envoi échoue, le visiteur reçoit un lien pour écrire
   directement, avec son message déjà rédigé. */
(function(){
  var ADRESSE = 'contact@belardi-golfhouse.fr';
  var ENVOI = 'https://formsubmit.co/ajax/' + ADRESSE;
  var DELAI = 15000;

  function texte(cle, defaut){
    var d = window.BELARDI_DICT;
    return (d && d[cle]) || defaut;
  }
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }

  /* Contact : la formule choisie sur la page Tarifs arrive par l'adresse (?formule=signature) */
  var choix = (new URLSearchParams(window.location.search).get('formule') || '').replace(/[^a-z-]/g, '');
  var liste = document.querySelector('select[name="formule"]');
  if (choix && liste && liste.querySelector('option[value="' + choix + '"]')) liste.value = choix;

  /* Le message tel qu'il serait écrit à la main, pour le lien de secours */
  function corpsMessage(form){
    var lignes = [];
    form.querySelectorAll('input, select, textarea').forEach(function(champ){
      if (!champ.name || champ.name === 'site_web' || champ.type === 'submit') return;
      if ((champ.type === 'checkbox' || champ.type === 'radio') && !champ.checked) return;
      var v = String(champ.value || '').trim();
      if (!v) return;
      var etiquette = form.querySelector('label[for="' + champ.id + '"]');
      var nom = etiquette ? etiquette.textContent.replace(/\s*\((optionnel|optional|opcional)\)/i, '').replace(/\s*\*\s*$/, '').replace(/\s+/g, ' ').trim() : champ.name;
      lignes.push(champ.type === 'checkbox' ? nom : nom + ' : ' + v);
    });
    return lignes.join('\n');
  }

  function etat(form, type, html){
    var zone = form.querySelector('.form-etat');
    if (!zone) return;
    zone.setAttribute('data-type', type);
    zone.innerHTML = html;
  }

  document.querySelectorAll('form[data-envoi]').forEach(function(form){
    var genre = form.getAttribute('data-envoi');

    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (!form.checkValidity()){ form.reportValidity(); return; }

      var bouton = form.querySelector('button[type="submit"]');
      var piege = form.querySelector('.piege input');
      var donnees = {};
      form.querySelectorAll('input, select, textarea').forEach(function(champ){
        if (!champ.name || champ.name === 'site_web') return;
        if (champ.type === 'checkbox'){ donnees[champ.name] = champ.checked ? 'oui' : 'non'; return; }
        donnees[champ.name] = String(champ.value || '').trim();
      });
      var qui = [donnees.prenom, donnees.nom].filter(Boolean).join(' ');
      var sujet = genre === 'contact'
        ? 'Demande de séjour' + (qui ? ' — ' + qui : '')
        : "Liste d'attente 2027";
      donnees._subject = sujet;
      donnees._template = 'table';
      donnees._captcha = 'false';
      donnees.page = window.location.pathname;

      function fini(){
        if (genre === 'contact'){
          var champs = form.querySelector('.champs');
          if (champs) champs.hidden = true;
          var merci = texte('form.ok.contact', 'Demande reçue, merci{prenom}. Nous vous répondons sous 48 h, avec les dates et un devis.')
            .replace('{prenom}', donnees.prenom ? ' ' + donnees.prenom : '');
          etat(form, 'ok', '<strong>' + esc(merci) + '</strong>');
          var zone = form.querySelector('.form-etat');
          if (zone){ zone.setAttribute('tabindex', '-1'); zone.focus(); }
        } else {
          form.reset();
          etat(form, 'ok', esc(texte('form.ok.attente', "C'est noté : vous recevrez les dates 2027 avant leur publication.")));
        }
      }
      function echec(){
        var lien = 'mailto:' + ADRESSE + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corpsMessage(form));
        etat(form, 'erreur',
          esc(texte('form.echec.debut', "L'envoi n'a pas abouti. Écrivez-nous directement à ")) +
          '<a href="' + esc(lien) + '">' + ADRESSE + '</a>' +
          esc(texte('form.echec.fin', ' : votre message y sera déjà rédigé.')));
      }

      if (piege && piege.value){ fini(); return; }

      if (bouton) bouton.disabled = true;
      form.setAttribute('aria-busy', 'true');
      etat(form, 'attente', esc(texte('form.envoi', 'Envoi en cours…')));

      var ctl = 'AbortController' in window ? new AbortController() : null;
      var minuterie = setTimeout(function(){ if (ctl) ctl.abort(); }, DELAI);
      fetch(ENVOI, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
        body: JSON.stringify(donnees),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function(r){
          return r.json().catch(function(){ return {}; }).then(function(j){ return {ok: r.ok, j: j || {}}; });
        })
        .then(function(res){
          var reussi = res.ok && (res.j.success === true || res.j.success === 'true');
          if (!reussi) throw new Error('refus');
          fini();
        })
        .catch(echec)
        .then(function(){
          clearTimeout(minuterie);
          if (bouton) bouton.disabled = false;
          form.removeAttribute('aria-busy');
        });
    });
  });
})();
