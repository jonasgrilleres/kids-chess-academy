# Marshall Élag — Mission Chêne Sauveteur : concept

Mini-site mobile d'escape game hébergé sur Kids Chess Academy (`/marshall-elag/`),
introduit par un QR code. Premier jet livrable : intro animée + galerie + 3 énigmes + preview du jeu + page console.

## Synopsis

Une maison de campagne est menacée par un immense chêne qui penche de plus en plus.
Marshall Élag, élagueur au gros pickup 4x4 bleu équipé d'un gyrophare, arrive à la rescousse.
Mais dans le champ voisin, des méchants ont planté des OGM : le maïs a dégénéré et des
monstres-plants de maïs attaquent le chêne. Avant de le sauver, Marshall doit retrouver
les 3 pièces de sa tronçonneuse, cachées sous forme d'énigmes. Les « pièces 3D à imprimer »
sont en réalité le boîtier d'une console rétro façon Game Boy en forme de tronçonneuse,
qui embarque un ESP32 + écran + boutons, et fait tourner le mini-jeu de grimpe d'arbre.

## Fiches personnages

- **Marshall Élag** : brun, coupe mulet, petite barbe, morphologie sèche et athlétique.
  Baudrier orange haute visibilité, tronçonneuse, cordes. Gros pickup 4x4 bleu avec gyrophare.
  Codes américains sobres (pas trop façon police).
- **Le grand chêne** : arbre immense, penché vers la maison, qui craque régulièrement.
- **La maison** : en pierre/bois, fenêtre allumée, directement dans la ligne de chute.
- **Maïs mutants OGM** : plants de maïs géants, tête d'épi, yeux blancs, gueule rouge, bras-feuilles.
- **Le pickup 4x4** : bleu, gyrophare rouge/bleu clignotant, phare jaune.

## Parcours joueur

1. QR code → `/marshall-elag/` (mobile)
2. Intro animée (canvas) : nuit, orage, le pickup arrive au gyrophare, le chêne menace la maison, les maïs mutants surgissent. Voix off (Mistral Vox, repli synthèse navigateur).
3. QG : 3 emplacements de pièces (carter avant 🔩, carter arrière ⚙️, chaîne ⛓️) + accès personnages / énigmes / jeu / console. Progression sauvegardée en `localStorage`.
4. 3 énigmes résolues sur le téléphone → pièces débloquées une à une.
5. Mini-jeu (grimpe dans l'arbre) en preview embarquée, puis sur la console ESP32.

## Storyboard de l'intro (23 s)

| t (s) | Image | Voix |
| --- | --- | --- |
| 0–4 | Nuit étoilée, maison + chêne qui penche | `intro_0`, `intro_1` (craquement) |
| 6–11 | Le pickup bleu entre en scène, gyrophare clignotant, Marshall en descend avec sa tronçonneuse | `intro_2` |
| 12–15 | Orage, éclair, maïs mutants surgissent du champ voisin | `intro_3`, `intro_4` |
| 18–23 | Marshall brandit sa tronçonneuse incomplète | `intro_5` |

## Mini-jeu (premier jet)

`jeu/elagueur.html` : jeu HTML5 canvas autonome (grimpe dans l'arbre, esquive, vies, sons WebAudio),
déjà optimisé mobile. Aperçu intégré dans un cadre "console".

## Chantier D — Les énigmes ✅ (conçu et implémenté)

3 énigmes, résolubles uniquement sur le téléphone, dans `marshall-elag/` (section « Les 3 énigmes »).
Mécanisme : champ texte + validation (accents/espaces/casse ignorés), bouton 💡 Indice,
pièce débloquée persistée en `localStorage`, toast + voix.

| # | Pièce débloquée | Type | Énigme | Réponse |
| --- | --- | --- | --- | --- |
| 1 | 🔩 Carter avant | Devinette | « Je suis grand, je penche vers la maison, les maïs mutants me convoitent… qui suis-je ? » | `CHENE` |
| 2 | ⚙️ Carter arrière | Rébus emoji | « 🚙 + 🔴💡🔵 — quel appareil fait clignoter le pickup la nuit ? » | `GYROPHARE` |
| 3 | ⛓️ Chaîne | Anagramme | « Remets les lettres dans l'ordre : E N A Î C H » | `CHAINE` |

Variantes acceptées : accents ignorés (CHÊNE = CHENE). Victoire spéciale quand les 3 pièces
sont trouvées (voix `victoire`). Voix d'entrée : `enigme_1`.

## Chantier E — Console physique ESP32 + 3D (à concevoir)

- Fichiers 3D : carter avant, carter arrière, châssis Game Boy-tronçonneuse (guidon, gâchette, chaîne en relief), support écran ESP32, boutons.
- ESP32 : le fichier `elagueur.html` s'uploade en SPIFFS/LittleFS ; la console sert la page en Wi-Fi (AP) → jeu joué depuis le téléphone.
- Option "vraie console" : porter le jeu en C++ (Arduino + TFT_eSPI) sur l'écran intégré, boutons physiques.
- Option LED : gyrophare lumineux (NeoPixel) sur la console ou le pickup.
- Données écran ESP32 à copier ici par le propriétaire du matériel.

## Voix

Scripts prêts dans `voix-marshall/scripts-voix.md` → à enregistrer avec Mistral Vox en
`voix-marshall/<clé>.mp3` (repli automatique : synthèse vocale du navigateur).

## Hébergement

Site statique, déployé sur GitHub Pages par `.github/workflows/static.yml` à chaque push sur `main`.
URL : `https://jonasgrilleres.github.io/kids-chess-academy/marshall-elag/`
