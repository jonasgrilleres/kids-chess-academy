# Design System — Pionou 🦉

Design system de la version moderne (`index.html`) du jeu d'échecs pour enfants (4–7 ans).
Objectif : un produit fini, chaleureux et ludique, inspiré des apps éducatives modernes
(Duolingo, Khan Academy Kids) tout en restant léger (page statique, aucune dépendance JS).

## 1. Principes directeurs

1. **Un clic = une action claire** : l'enfant ne lit pas, il clique. Gros boutons, cases vertes évidentes.
2. **Feedback immédiat et positif** : chaque action a une réponse visuelle + sonore + vocale (coach Hibou).
3. **Zéro frustration** : pas de défaite sèche, jamais de « coup illégal » bloquant sans explication.
4. **Identité reconnaissable** : la mascotte chouette 🦉 et le dégradé violet/ambre partout.

## 2. Couleurs (tokens)

| Token | Valeur | Usage |
| --- | --- | --- |
| `--ink` | `#23213a` | texte principal, pièces noires |
| `--muted` | `#6b6a80` | texte secondaire, boutons neutres |
| `--surface` | `#ffffff` | cartes, modales |
| `--primary` / `--primary-dark` | `#6c5ce7` / `#5847d6` | marque, titres, bouton principal |
| `--accent` / `--accent-dark` | `#ffc94d` / `#e8a91c` | surlignage, mission en cours, sélection |
| `--success` / `--success-dark` | `#2fbf71` / `#219a5b` | victoire, missions réussies |
| `--danger` | `#ff6b6b` | sonnerie de capture |
| `--info` | `#4d96ff` | interrupteurs actifs |
| `--board-light` / `--board-dark` | `#ebecd0` / `#739552` | échiquier (style chess.com, reconnaissable) |
| `--board-light-sel` / `--board-dark-sel` | `#f6ec6f` / `#d6d34f` | case sélectionnée |
| `--board-last` | `rgba(46,191,113,.45)` | dernier coup joué |

Fond de page : dégradés radiaux lavande `#dfe3ff` + pêche `#ffe9c2` sur base `#eef0ff → #fff6e8`.

## 3. Typographie

- **Display** : *Baloo 2* (700/800) — titres, logo, boutons. Arrondie, enfantine.
- **Texte** : *Nunito* (400–900) — corps, coach, mission. Lisible et douce.
- Chargées via Google Fonts avec repli système. Échelle : 14 / 16 / 18 / 22 / 28 / 36 px.

## 4. Espacement, rayons, ombres

- Espacement : base 4 px (4/8/12/16/24/32/48).
- Rayons : `--r-sm: 10px`, `--r-md: 16px`, `--r-lg: 24px`, `--r-pill: 999px`.
- Ombres : `--shadow-sm` (léger) et `--shadow-md` (carte flottante, deux couches douces).

## 5. Motion

- `--ease: cubic-bezier(.22,.9,.3,1)` pour transitions standard (160 ms).
- `--spring: cubic-bezier(.34,1.56,.64,1)` pour les pops (pièce sélectionnée, modale, boutons promo).
- Animations clés : `rise` (apparition des cartes), `pulse` (points des coups légaux), `pop` (modales), `fall` (confettis ⭐🎉✨🏆 à chaque victoire).

## 6. Composants

| Composant | Description |
| --- | --- |
| `AppHeader` | logo dégradé « 🦉 Pionou » + tagline |
| `Topbar` | chips pilules (Voix, Sons, Bac à sable), état actif en couleur |
| `MissionCard` | carte blanche, liseré ambre, titre violet + consigne |
| `Board` | échiquier dans un cadre bois arrondi ; sélection = liseré ambre + scale pièce ; coups légaux = points pulsants ; capture = anneau rouge ; dernier coup = voile vert |
| `CoachBubble` | carte avec avatar circulaire dégradé + texte du coach (voix MP3 + repli synthèse) |
| `Controls` | boutons « chunky » 3D (ombre dure en dessous, enfoncement au clic) |
| `StatusBar` | état de la partie en bac à sable (échec, mat, pat) |
| `MissionMap` | grille de 10 pilules : ⭐ réussie, numéro en cours, 🔒 verrouillée |
| `Modal` | overlay flouté (`backdrop-filter`) pour l'écran d'accueil et la promotion |

## 7. Règles d'usage

- Toujours garder les IDs du moteur (`board`, `coach-text`, `mission-title`…) : le JS du jeu en dépend.
- Les voix restent des MP3 statiques dans `voix/` — aucune clé API côté client.
- Contraste texte/fond ≥ 4.5:1 ; cibles tactiles ≥ 44 px.
