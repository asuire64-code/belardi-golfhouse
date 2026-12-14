# Guide du dépôt — à quoi correspond chaque fichier

Ce guide explique, en langage simple, le rôle de chaque dossier et fichier du
projet. C'est une carte pour s'y retrouver ; il n'est pas publié sur le site.

> Les dossiers comme `cgu/`, `cgv/`, `contact/`... correspondent aux adresses
> web du site (ex. `belardi-golfhouse.fr/contact/`). Les renommer casserait ces
> adresses : on les documente plutôt qu'on les renomme.

## 1. Les pages du site (ce que voit un visiteur)

Chaque dossier ci-dessous contient un `index.html` = une page du site.

| Dossier/fichier | Page du site | Contenu |
|---|---|---|
| `index.html` | `/` (accueil) | Le séjour en bref, le concept, la méthode, les origines, le prix d'appel, les questions fréquentes, la liste d'attente 2027 |
| `programme/` | `/programme/` | La semaine jour par jour, ce qui est compris, la liste d'attente |
| `parcours/` | `/parcours/` | Les dix golfs vus du ciel (rail défilant) |
| `parcours/<golf>/` | `/parcours/chiberta/`, etc. | Une fiche par golf : survol vidéo de la côte au parcours, fiche technique, galerie de photos |
| `quel-golf-pays-basque/` | `/quel-golf-pays-basque/` | Guide : quel golf choisir selon son jeu, tableau des dix parcours (styles : `assets/css/style-guide.css`) |
| `pricing/` | `/pricing/` | Les trois formules et leurs prix, les groupes, la liste d'attente |
| `contact/` | `/contact/` | Le formulaire de contact (il ouvre la messagerie du visiteur) |
| `404.html` | toute adresse inconnue | Page « introuvable » avec des liens de retour |
| `plan-du-site/` | `/plan-du-site/` | Liste de toutes les pages |
| `mentions-legales/`, `cgv/`, `cgu/`, `confidentialite/`, `cookies/`, `securite/`, `accessibilite/` | idem | Pages légales, **générées** par `_outils/` (voir section 3) |
| `etude/` | `/etude/` | Page de travail non référencée (`noindex`), hors du site public |

`cgu` et `cgv` : **C**onditions **G**énérales d'**U**tilisation et de **V**ente.

## 2. `assets/` — les ressources partagées par les pages

| Chemin | Contenu |
|---|---|
| `assets/css/belardi.css` | Le socle : en-tête, menu, pied de page, boutons, variables |
| `assets/css/style-maison.css` | L'univers visuel actuel (vert, greige, titres Italiana), appliqué à toute page dont le `<body>` a la classe `accueil` |
| `assets/css/style-programme.css`, `style-tarifs.css`, `style-parcours.css` | Les styles propres à chaque page |
| `assets/css/arrondis.css` | La couche finale, chargée en dernier sur toutes les pages : coins arrondis (cartes, cellules, photos, boutons en pilule), chiffres clés avec icônes, apparitions en fondu. Les fonds plein écran n'y sont pas concernés |
| `assets/js/i18n.js` | Les traductions FR / EN / ES et le menu de langue (voir section 4) |
| `assets/js/formulaires.js` | L'envoi de la liste d'attente « Être prévenu des dates » par FormSubmit (voir section 5) |
| `assets/js/parcours.js` | Le rail des golfs, le survol vidéo des fiches et leur galerie de photos |
| `assets/videos/parcours/` | Les vidéos de survol (bureau et mobile) et leurs images de début et de fin |
| `assets/images/` | Les photos, rangées par page, chacune avec un `CREDITS.md` (source et licence) |
| `assets/fonts/` | Les polices hébergées sur le site (Italiana, Jost, Playfair Display, Cormorant Garamond) et `fonts.css` qui les déclare |
| `assets/brand/` | La charte graphique : `CHARTE.md` (règles écrites), `tokens.css` (couleurs et polices en variables), `motif-b.svg`, `icones.svg` (les icônes au trait, appelées par `<use href="/assets/brand/icones.svg#nom">`) |
| `assets/logo/`, `assets/app-icon/` | Les logos et les icônes d'application, en plusieurs variantes |

## 3. `_outils/` — le générateur des pages légales (jamais publié)

| Fichier | Rôle |
|---|---|
| `_outils/construire.py` | Script à lancer depuis la racine du dépôt (`python3 _outils/construire.py`) : il **génère** les pages légales et le plan du site à partir des modèles ci-dessous, et recopie le pied de page sur toutes les pages |
| `_outils/footer.html` | Le pied de page unique, recopié partout par le script |
| `_outils/pages/<page>.html` | Le texte français de chaque page légale (un fichier par page) |
| `_outils/pages/<page>.en.html`, `<page>.es.html` | Les traductions anglaise et espagnole du même texte. Les titres `<h2 id="…">` doivent rester identiques au français (le script s'arrête s'ils diffèrent) |
| `assets/legal/*.json` | **Générés** par le script : un fichier par page et par langue, chargé par `i18n.js` quand le visiteur change de langue. Ne pas modifier à la main |

**Règle** : pour changer un texte légal ou le pied de page, modifiez ces
fichiers puis relancez le script. Ne modifiez pas `cgv/index.html` etc. à la
main : ils seraient réécrits au prochain lancement.

**Texte légal modifié = trois fichiers à changer** : le français, l'anglais et
l'espagnol. Les titres, surtitres, descriptions et la date de mise à jour de
chaque langue sont dans `TRADUCTIONS` et `MAJ` en haut de `construire.py`.
La version française reste la seule qui fait foi (rappel affiché sous le titre).

## 4. Modifier un texte : le piège des traductions

Au chargement, `i18n.js` remplace le texte de chaque élément qui porte un
attribut `data-i18n` par celui de son dictionnaire, **y compris en français**.

Pour changer un texte du site :

1. Modifiez le texte dans la page HTML.
2. Cherchez la même clé (la valeur de `data-i18n`, ex. `acc.faq.r1`) dans `assets/js/i18n.js` et changez-la dans les trois blocs `fr`, `en` et `es`.
3. Vérifiez la page en FR, puis en EN et en ES avec le sélecteur de langue.

Si vous oubliez l'étape 2, l'ancien texte réapparaît à l'affichage.
Les balises `<title>` et la description des pages principales suivent la même
règle (clés `meta.title`, `pg.meta.title`, `px.meta.title`, etc.).

## 5. Les formulaires

- **Page Contact** : le formulaire ouvre la messagerie du visiteur, avec le message déjà rédigé pour `contact@belardi-golfhouse.fr` (lien `mailto`). Sans logiciel de messagerie configuré, rien ne part. La vérification anti-robot reCAPTCHA ne se charge que si le visiteur clique pour l'activer.
- **Liste d'attente** (« Être prévenu des dates », sur l'accueil, le programme et les tarifs) : l'adresse est envoyée à `contact@belardi-golfhouse.fr` par le service gratuit FormSubmit, sans serveur.

- **Activation, une seule fois** : au tout premier envoi, FormSubmit écrit à cette adresse ; il faut cliquer sur le lien de confirmation. Avant cela, aucun message n'est transmis.
- Si l'envoi échoue, le visiteur voit un lien e-mail avec son message déjà rédigé.
- Les champs envoyés sont ceux du formulaire ; un champ caché (`site_web`) piège les robots.
- Pour changer d'adresse : modifier `ADRESSE` et `ENVOI` en haut de `assets/js/formulaires.js`, puis refaire l'activation.

## 6. Fichiers à la racine

| Fichier | Rôle |
|---|---|
| `README.md` | Nom du projet |
| `GUIDE.md` | **Ce fichier** |
| `CNAME` | Le nom de domaine personnalisé (`belardi-golfhouse.fr`) pour GitHub Pages |
| `_config.yml` | Ce que GitHub Pages ne doit pas publier (outils, guides, fichiers de travail) |
| `robots.txt`, `sitemap.xml` | Pour les moteurs de recherche ; à mettre à jour quand une page est ajoutée |
| `site.webmanifest`, `favicon*`, `apple-touch-icon.png`, `android-chrome-*.png`, `maskable-512.png`, `safari-pinned-tab.svg` | Icônes d'onglet, de mobile et d'installation |
| `og-image.png` | L'aperçu affiché quand un lien du site est partagé |
| `.well-known/security.txt` | Comment signaler une faille de sécurité |
| `.htmlvalidate.json` | Règles du validateur HTML |
| `package.json`, `package-lock.json`, `playwright.config.js` | Outils de vérification (validateur HTML, tests de navigateur) ; le site n'a pas besoin d'être compilé |

## 7. `.github/` — les contrôles

| Fichier | Rôle |
|---|---|
| `.github/scripts/check-links.js` | Vérifie qu'aucun lien interne n'est cassé |
| `.github/scripts/check-security-txt.js` | Vérifie `.well-known/security.txt` |
| `.github/tests/smoke.spec.js` | Vérifie que les pages principales se chargent |
| `.github/lighthouserc.json` | Réglages d'un audit Lighthouse (performance, accessibilité, SEO) |

Ces contrôles se lancent à la main, depuis la racine du dépôt : `npm install`
une fois, puis `npm run valider:html`, `npm run valider:liens` et
`npm run test:navigateurs`. Aucun contrôle automatique n'est configuré
(`.github/workflows/` n'existe pas).

## 8. À ignorer en tant que débutant

- `.git/` : l'historique des versions, jamais à modifier à la main.
- `node_modules/` : outils téléchargés par `npm install`, jamais à modifier.

---

**En une phrase** : les pages sont les dossiers à la racine ; leur apparence
vient de `assets/css/` ; leurs textes sont dans le HTML **et** dans
`assets/js/i18n.js` ; les pages légales sont fabriquées par `_outils/`.
