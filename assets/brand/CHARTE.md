# BELARDI Golf House — identité visuelle

Référence rapide pour toute évolution du site. Édition 2, décembre 2026 : le site
a adopté l'univers « maison de la côte basque » (vert profond, greige, titres en
Italiana) ; le logo et les icônes gardent la palette d'origine (sauge, lin, olive).

## Couleurs du site (`assets/css/style-maison.css`)

| Nom | Code | Usage |
|---|---|---|
| Greige | `#ECE7DF` | Fond des pages |
| Blanc | `#FFFFFF` | Surfaces : en-tête, cartes, formulaires |
| Encre | `#1F2A23` | Texte, filets, boutons |
| Encre douce | `#38423B` | Texte secondaire |
| Vert | `#233A2E` | Blocs pleins : menu mobile, liste d'attente, pied de page |
| Ivoire | `#FBF8EE` | Texte sur le vert |
| Terre texte | `#8C4C33` | Liens et accents sur fond clair (contraste 4,8:1) |

Mode sombre : fond `#141A16`, surfaces `#1A211C`, texte `#EEE8DA`, texte secondaire `#B9BCAF`.

Aplats mats, aucun dégradé ni brillance. Boutons rectangulaires (angle droit), filet de
1 px couleur encre, texte en petites capitales ; au survol, le fond se remplit de gauche à droite.

## Couleurs du logo et des icônes (édition 1)

| Nom | Code | Usage |
|---|---|---|
| Sauge | `#8A9A7B` | Fond des icônes, logo sur clair |
| Lin | `#E6DCC8` | Logo sur fond foncé |
| Olive | `#3E4A33` | Logo sur fond clair |
| Terre | `#A0573A` | Boucle du B |
| Blanc balle | `#FAF8F2` | Balle, texte sur sauge |

## Typographie (hébergée localement, `assets/fonts`)

- **Italiana** 400 : titres H1, H2, H3 des pages.
- **Jost** 300 à 700 : textes, navigation, chiffres, petites capitales.
- **Playfair Display** 600 : mot BELARDI dans le logo uniquement.
- **Cormorant Garamond** italique 500 : secours des titres si Italiana ne charge pas.

Texte courant : Jost 300, 16 px, interligne 1,65. Titres : interligne 1,06, interlettrage
0,014 em. Petites capitales (boutons, surtitres, navigation) : Jost 400, 12,5 px, interlettrage 0,16 em.

## Logo

- **Symbole** : un B monotrace formé d'un fût, d'une boucle ouverte abritant un petit drapeau de green, et de trois bandes qui s'évasent en pied de lettre. En SVG inline dans les pages, il suit la couleur du texte (`currentColor`).
- **Zone de protection** : la largeur du fût tout autour.
- **Tailles minimales** : symbole 16 px, logo empilé 120 px.
- **Interdits** : déformer, pivoter, recolorer hors palette, poser sur un fond chargé.

## Fichiers du dépôt

| Chemin | Contenu |
|---|---|
| `assets/logo/` | Logos SVG : empilé (20h), horizontal (20a), symbole, en versions lin, sauge, sombre et monochromes |
| `assets/app-icon/` | Icônes iOS (standard, sombre, teintée), Android adaptatif, Google Play |
| `assets/brand/tokens.css` | Variables CSS de la charte, pour tout autre support (flyer, présentation) |
| `assets/brand/motif-b.svg` | Motif « B en quinconce », disponible, non utilisé sur le site |
| `favicon.*`, `apple-touch-icon.png`, `android-chrome-*.png`, `maskable-512.png`, `safari-pinned-tab.svg`, `site.webmanifest` | Jeu de favicons complet, à la racine |
| `og-image.png` | Image de partage 1200 × 630 |

## À faire ensuite

- Remplacer les photos d'illustration (Unsplash) par de vraies photos de la maison et des séjours dès qu'elles existent : mêmes noms de fichiers et mêmes tailles, voir les `CREDITS.md` de `assets/images/`.
- Refaire `og-image.png` avec la palette du site (vert et greige) lors du prochain shooting.

## Formes arrondies (décembre 2026)

Le site suit désormais les formes rondes du logo et de la pilule du menu
(`assets/css/arrondis.css`) : cartes et cellules à 20–36 px, photos à 28 px,
arches conservées avec des coins bas arrondis, boutons et étiquettes en pilule.
Seules les photos plein écran (ouvertures, grandes bandes) restent à angle droit.
Les chiffres clés s'accompagnent d'une icône au trait (`icones.svg`) posée dans
une pastille verte.
Les pages légales suivent le même langage : texte dans une grande carte blanche à
coins de 36 px, menu latéral en pastilles, sommaire, encadrés et tableaux arrondis.
