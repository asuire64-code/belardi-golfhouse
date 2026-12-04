/* Section « Les parcours » : hauteur réelle de l'en-tête, révélation douce au
   défilement, rail des dix parcours piloté par le défilement (page /parcours/),
   descente « vue du ciel » (pages de détail). Le fondu entre les pages est confié
   au navigateur (View Transitions, déclarées dans belardi.css). */
(function(){
  var racine = document.documentElement;
  var corps = document.body;
  var entete = document.querySelector('.entete');
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function borne(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function hauteurEntete(){ if (entete) corps.style.setProperty('--h-entete-reelle', entete.offsetHeight + 'px'); }
  hauteurEntete();
  if ('ResizeObserver' in window && entete) new ResizeObserver(hauteurEntete).observe(entete);

  /* Révélation douce au défilement : un seul observateur pour toute la page */
  var cibles = [].slice.call(document.querySelectorAll('[data-revele]'));
  function revele(el){ el.classList.add('est-revele'); }
  if (reduit || !('IntersectionObserver' in window)){
    cibles.forEach(revele);
  } else {
    var io = new IntersectionObserver(function(entrees){
      entrees.forEach(function(e){ if (e.isIntersecting){ io.unobserve(e.target); revele(e.target); } });
    }, {threshold: 0.12, rootMargin: '0px 0px -8% 0px'});
    cibles.forEach(function(el){ io.observe(el); });
  }
  clearTimeout(window.__secoursRevele);

  /* Un seul passage par image affichée pour tout ce qui dépend du défilement */
  var abonnes = [];
  var attente = false;
  function surDefilement(){
    if (attente) return;
    attente = true;
    window.requestAnimationFrame(function(){ attente = false; abonnes.forEach(function(f){ f(); }); });
  }
  window.addEventListener('scroll', surDefilement, {passive: true});
  window.addEventListener('resize', function(){ hauteurEntete(); surDefilement(); });

  /* ---------------- Rail des dix parcours (page /parcours/) ----------------
     Sur ordinateur, la section se fige et la piste glisse vers la gauche pendant
     qu'on descend ; chaque carte se pose en entrant. Ailleurs : une grille. */
  var rail = document.querySelector('.pv-rail');
  if (rail){
    var scene = rail.querySelector('.pv-rail-scene');
    var piste = rail.querySelector('.pv-piste');
    var cartes = [].slice.call(piste.querySelectorAll('.pv-carte'));
    var compteur = rail.querySelector('[data-compteur]');
    var compteurNom = rail.querySelector('[data-compteur-nom]');
    var barre = rail.querySelector('.pv-rail-barre');
    var large = window.matchMedia('(min-width: 900px) and (min-height: 620px)');
    var debord = 0;
    /* Défilement vertical consommé par la piste : 55 % de sa largeur hors écran.
       La piste avance donc presque deux fois plus vite que la molette. */
    var RAPPORT = 0.55;
    function piloter(){
      var actif = large.matches && !reduit;
      rail.classList.toggle('est-pilote', actif);
      if (!actif){
        rail.style.height = '';
        piste.style.transform = '';
        cartes.forEach(function(c){ c.classList.add('est-arrivee'); });
        return;
      }
      piste.style.transform = '';
      debord = Math.max(0, piste.scrollWidth - window.innerWidth);
      rail.style.height = (scene.offsetHeight + debord * RAPPORT) + 'px';
      majRail();
    }
    function majRail(){
      if (!rail.classList.contains('est-pilote')) return;
      var hEntete = entete ? entete.offsetHeight : 0;
      var p = debord ? borne((hEntete - rail.getBoundingClientRect().top) / (debord * RAPPORT), 0, 1) : 0;
      piste.style.transform = 'translate3d(' + (-p * debord).toFixed(1) + 'px,0,0)';
      if (barre) barre.style.setProperty('--avance', p.toFixed(4));
      cartes.forEach(function(c){
        if (c.getBoundingClientRect().left < window.innerWidth * 0.92) c.classList.add('est-arrivee');
      });
      /* Le compteur suit l'avancement : 01 au départ, 10 à l'arrivée */
      var proche = Math.round(p * (cartes.length - 1));
      if (compteur) compteur.textContent = String(proche + 1).padStart(2, '0');
      if (compteurNom){
        var nom = cartes[proche].querySelector('.pv-carte-nom');
        if (nom) compteurNom.textContent = nom.textContent;
      }
    }
    /* Au clavier : la carte qui reçoit le focus est amenée à l'écran */
    piste.addEventListener('focusin', function(e){
      if (!rail.classList.contains('est-pilote')) return;
      var carte = e.target.closest('.pv-carte');
      if (!carte) return;
      var hEntete = entete ? entete.offsetHeight : 0;
      var cible = borne((carte.offsetLeft - window.innerWidth * 0.3) / (debord || 1), 0, 1);
      var haut = rail.getBoundingClientRect().top + window.scrollY - hEntete;
      window.scrollTo(0, haut + cible * debord * RAPPORT);
    });
    abonnes.push(majRail);
    if (large.addEventListener) large.addEventListener('change', piloter);
    window.addEventListener('resize', piloter);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(piloter);
    window.addEventListener('load', piloter);
    piloter();
  }

  /* ---------------- Survol « vue du ciel » (pages de détail) ----------------
     Une vidéo de zoom continu, de la côte basque au parcours (orthophotos IGN), lue une fois
     à l'arrivée. Les mesures du tableau de bord suivent la même trajectoire que la caméra :
     largeur de vue exponentielle entre data-l0 et data-l1, accélération cubic-bezier(.42,0,.12,1).
     Sans lecture possible (mouvement réduit, économie de données, lecture bloquée), l'image
     finale reste affichée et un bouton propose de lancer le survol. */
  var vol = document.querySelector('.pv-vol');
  if (vol){
    var film = vol.querySelector('.pv-film');
    var revoir = vol.querySelector('.pv-revoir');
    var lat = parseFloat(vol.getAttribute('data-lat')) || 43.5;
    var duree = parseFloat(vol.getAttribute('data-duree')) || 7;
    var elAlt = vol.querySelector('[data-hud="alt"]');
    var elRegle = vol.querySelector('[data-hud="regle"]');
    var elRegleTxt = vol.querySelector('[data-hud="regle-txt"]');
    var portrait = window.matchMedia('(max-aspect-ratio: 4/5)');
    var economie = !!(navigator.connection && navigator.connection.saveData);
    var format = portrait.matches ? 'mobile' : 'bureau';
    function langue(){ return racine.lang || 'fr'; }
    function nombre(v){
      try { return v.toLocaleString(langue() === 'en' ? 'en-GB' : langue() === 'es' ? 'es-ES' : 'fr-FR'); }
      catch (e){ return String(v); }
    }
    function metres(m){
      if (m >= 10000) return nombre(Math.round(m / 1000)) + ' km';
      if (m >= 1000) return nombre(Math.round(m / 100) / 10) + ' km';
      return nombre(Math.round(m / 10) * 10) + ' m';
    }
    function regleRonde(m){
      var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10)), n = m / p;
      return (n >= 5 ? 5 : n >= 2 ? 2 : 1) * p;
    }
    function texteRegle(m){ return m >= 1000 ? nombre(m / 1000) + ' km' : nombre(m) + ' m'; }
    /* cubic-bezier(.42,0,.12,1), comme au rendu de la vidéo */
    function courbe(t){
      var x1 = .42, y1 = 0, x2 = .12, y2 = 1, lo = 0, hi = 1, m = .5;
      for (var i = 0; i < 40; i++){
        m = (lo + hi) / 2;
        var x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m;
        if (x < t) lo = m; else hi = m;
      }
      m = (lo + hi) / 2;
      return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
    }
    function trajet(){
      var m = format === 'mobile';
      return {
        l0: parseFloat(vol.getAttribute(m ? 'data-l0-m' : 'data-l0')) || 90000,
        l1: parseFloat(vol.getAttribute(m ? 'data-l1-m' : 'data-l1')) || 1800,
        W: m ? 720 : 1920, H: m ? 1280 : 1080
      };
    }
    function mesures(t){
      var p = trajet(), e = courbe(borne(t / duree, 0, 1));
      var largeur = Math.exp(Math.log(p.l0) + (Math.log(p.l1) - Math.log(p.l0)) * e);
      var r = vol.getBoundingClientRect();
      var echelle = Math.max(r.width / p.W, r.height / p.H);      /* object-fit: cover */
      var mParPx = largeur / (p.W * echelle);
      if (elAlt) elAlt.textContent = metres(mParPx * r.width);
      if (elRegle && elRegleTxt){
        var m = regleRonde(mParPx * 120);
        elRegle.style.width = Math.round(m / mParPx) + 'px';
        elRegleTxt.textContent = texteRegle(m);
      }
    }
    var arrive = false, boucle = 0;
    function suivre(){
      mesures(film.currentTime);
      if (!arrive && film.currentTime >= duree * 0.74){ arrive = true; vol.classList.add('est-arrive'); }
      if (!film.paused && !film.ended) boucle = window.requestAnimationFrame(suivre);
    }
    function fini(){
      window.cancelAnimationFrame(boucle);
      mesures(duree);
      vol.classList.add('est-arrive', 'est-fini');
      if (revoir){ revoir.hidden = false; }
    }
    function statique(bouton){
      /* Image finale nette ; le survol reste proposé si une vidéo existe */
      vol.classList.remove('est-anime');
      mesures(duree);
      if (revoir && film && bouton){
        revoir.hidden = false;
        var txt = revoir.querySelector('[data-i18n]');
        if (txt){ txt.setAttribute('data-i18n', 'pc.hud.lancer'); txt.textContent = (window.BELARDI_DICT && window.BELARDI_DICT[langue()] && window.BELARDI_DICT[langue()]['pc.hud.lancer']) || 'Lancer le survol'; }
      }
    }
    function lancer(){
      if (!film.getAttribute('src')){
        film.poster = film.getAttribute('data-affiche-' + format);
        film.src = film.getAttribute('data-' + format);
        film.preload = 'auto';
      }
      film.muted = true;
      arrive = false;
      vol.classList.add('est-anime');
      vol.classList.remove('est-arrive', 'est-fini');
      if (revoir) revoir.hidden = true;
      try { film.currentTime = 0; } catch (e){}
      var lecture = film.play();
      if (lecture && lecture.catch) lecture.catch(function(){ statique(true); });
    }
    if (film){
      film.addEventListener('playing', function(){ window.cancelAnimationFrame(boucle); boucle = window.requestAnimationFrame(suivre); });
      film.addEventListener('ended', fini);
      film.addEventListener('error', function(){ statique(false); });
      if (revoir) revoir.addEventListener('click', lancer);
    }
    if (!film || reduit || economie){
      statique(!!film);
    } else {
      mesures(0);
      lancer();
    }
    /* Les textes changent de langue : on réécrit les mesures dans la bonne langue */
    new MutationObserver(function(){ mesures(film && !film.ended && vol.classList.contains('est-anime') ? film.currentTime : duree); })
      .observe(racine, {attributes: true, attributeFilter: ['lang']});
    window.addEventListener('resize', function(){ mesures(film && vol.classList.contains('est-anime') && !film.ended ? film.currentTime : duree); });
  }

  /* ---------------- Galerie de photos (pages de détail) ----------------
     Défilement aimanté, flèches, compteur et barre de progression ; un clic ouvre la
     visionneuse plein écran (flèches, clavier, glissement du doigt, Échap pour fermer). */
  [].forEach.call(document.querySelectorAll('[data-galerie]'), function(galerie){
    var piste = galerie.querySelector('.pv-galerie-piste');
    var items = [].slice.call(galerie.querySelectorAll('.pv-galerie-item'));
    var compteur = galerie.querySelector('.pv-galerie-compteur b');
    var progres = galerie.querySelector('.pv-galerie-progres');
    var fleches = galerie.querySelectorAll('.pv-galerie-fleche');
    var section = galerie.closest('section');
    var vis = section && section.querySelector('.pv-visionneuse');
    var n = items.length, courant = 0;
    function deux(v){ return (v < 9 ? '0' : '') + (v + 1); }
    function indexVisible(){
      var gauche = piste.getBoundingClientRect().left + parseFloat(getComputedStyle(piste).scrollPaddingLeft || 0);
      var meilleur = 0, ecart = Infinity;
      items.forEach(function(it, i){ var d = Math.abs(it.getBoundingClientRect().left - gauche); if (d < ecart){ ecart = d; meilleur = i; } });
      /* fin de piste : le dernier élément est « courant » même s'il ne touche pas le bord gauche */
      if (piste.scrollLeft + piste.clientWidth >= piste.scrollWidth - 4) meilleur = n - 1;
      return meilleur;
    }
    function maj(){
      courant = indexVisible();
      if (compteur) compteur.textContent = deux(courant);
      if (progres) progres.style.setProperty('--p', ((courant + 1) / n).toFixed(3));
      if (fleches.length === 2){ fleches[0].disabled = courant === 0; fleches[1].disabled = courant === n - 1; }
    }
    function aller(i){
      i = borne(i, 0, n - 1);
      var cible = items[i].offsetLeft - parseFloat(getComputedStyle(piste).scrollPaddingLeft || 0);
      piste.scrollTo({left: cible, behavior: reduit ? 'auto' : 'smooth'});
    }
    [].forEach.call(fleches, function(f){
      f.addEventListener('click', function(){ aller(courant + parseInt(f.getAttribute('data-dir'), 10)); });
    });
    var attente = false;
    piste.addEventListener('scroll', function(){
      if (attente) return; attente = true;
      window.requestAnimationFrame(function(){ attente = false; maj(); });
    }, {passive: true});
    window.addEventListener('resize', maj);
    maj();

    if (!vis || typeof vis.showModal !== 'function') return;
    /* l'image de la visionneuse n'est créée qu'à l'ouverture : rien n'est chargé d'avance */
    var vImg = document.createElement('img');
    vImg.alt = '';
    vImg.decoding = 'async';
    vis.querySelector('figure').insertBefore(vImg, vis.querySelector('figure').firstChild);
    var vCat = vis.querySelector('.pv-galerie-cat');
    var vTitre = vis.querySelector('figcaption b');
    var vCredit = vis.querySelector('.pv-galerie-credit');
    var vCompteur = vis.querySelector('.pv-visionneuse-compteur');
    var ouvert = 0, declencheur = null;
    function source(img){
      var set = img.getAttribute('srcset') || '', grand = img.getAttribute('src');
      set.split(',').forEach(function(c){ var u = c.trim().split(/\s+/)[0]; if (/-1600\./.test(u)) grand = u; });
      return grand;
    }
    function afficher(i){
      ouvert = (i + n) % n;
      var it = items[ouvert], img = it.querySelector('img');
      vImg.src = source(img); vImg.alt = img.alt;
      vCat.textContent = it.querySelector('.pv-galerie-cat').textContent;
      vTitre.textContent = it.querySelector('figcaption b').textContent;
      vCredit.innerHTML = it.querySelector('.pv-galerie-credit').innerHTML;
      vCompteur.textContent = n > 1 ? deux(ouvert) + ' / ' + deux(n - 1) : '';
      /* précharge les voisines */
      if (n > 1){ [ouvert + 1, ouvert - 1].forEach(function(j){ var im = new Image(); im.src = source(items[(j + n) % n].querySelector('img')); }); }
    }
    items.forEach(function(it, i){
      it.querySelector('.pv-galerie-ouvrir').addEventListener('click', function(){
        declencheur = this; afficher(i); vis.showModal();
      });
    });
    [].forEach.call(vis.querySelectorAll('[data-dir]'), function(b){
      b.addEventListener('click', function(){ afficher(ouvert + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    vis.querySelector('.pv-visionneuse-fermer').addEventListener('click', function(){ vis.close(); });
    vis.addEventListener('keydown', function(e){
      if (n < 2) return;
      if (e.key === 'ArrowRight'){ e.preventDefault(); afficher(ouvert + 1); }
      if (e.key === 'ArrowLeft'){ e.preventDefault(); afficher(ouvert - 1); }
    });
    var x0 = null;
    vis.addEventListener('pointerdown', function(e){ x0 = e.clientX; });
    vis.addEventListener('pointerup', function(e){
      if (x0 === null || n < 2) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) afficher(ouvert + (dx < 0 ? 1 : -1));
    });
    /* clic sur le fond : ferme */
    vis.addEventListener('click', function(e){ if (e.target === vis) vis.close(); });
    vis.addEventListener('close', function(){
      aller(ouvert);
      if (declencheur) items[ouvert].querySelector('.pv-galerie-ouvrir').focus({preventScroll: true});
    });
  });

  /* Retour arrière : le navigateur peut restaurer la page depuis son cache ;
     on recalcule alors les éléments pilotés par le défilement. */
  window.addEventListener('pageshow', surDefilement);
})();
