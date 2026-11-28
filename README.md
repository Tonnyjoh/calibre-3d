# Calibre 3D

Landing page one-page pour une marque fictive de micromètres de précision, nommée Calibre. Un micromètre en laiton et acier, construit entièrement en code, se présente, s'éclate en pièces puis se remonte au fil du défilement.

C'est aussi une démonstration de la façon dont le projet a été produit : par une équipe d'agents pilotée par la compétence [`team`](https://github.com/Tonnyjoh/usine-skills) pour Claude Code. La seconde moitié de ce document l'explique.

## La page

Six sections : Hero, Précision, Anatomie (épinglée, quatre jalons), Matière, Atelier, Contact.

- **Un seul objet 3D** : le micromètre, six pièces (cadre, enclume, broche, manchon, tambour, cliquet), géométries et matériaux physiques générés dans le code. Aucun modèle ni HDRI téléchargé.
- **Le défilement pilote la scène** : caméra et éclatement sont des fonctions pures de la progression, rejouées à l'envers quand on remonte.
- **Un moment mis en scène** : en Précision, la broche se referme sur une cale étalon et la lecture se fixe.
- **Direction visuelle** : fond clair, Montserrat seule, un seul accent laiton, règle graduée en filet comme séparateur et indicateur de progression.
- **Replis** : poster si WebGL est absent ou perdu, vues statiques avec `prefers-reduced-motion`, mise en page mobile où l'objet reste hors de la bande de texte.
- **Formulaire de contact** : validation locale, aucun envoi réseau.

Pile : Next.js, TypeScript, React Three Fiber, drei, GSAP ScrollTrigger, Lenis, zustand.

## Lancer le projet

```bash
npm install
npm run dev          # développement
npm run build && npm start   # production, http://localhost:3000
```

Vérifications :

```bash
npm run lint
npm test             # tests unitaires et d'acceptation (vitest)
```

Un script de contrôles dans un vrai navigateur existe aussi, hors de `npm test`. Il demande un serveur de production lancé et Google Chrome :

```bash
mkdir -p /tmp/pw && npm i --prefix /tmp/pw playwright-core
npm run build && npx next start -p 3102 &
PW=/tmp/pw BASE=http://localhost:3102 node tests/e2e/run.mjs
```

Il couvre le repli sans WebGL, le mouvement réduit, le mobile à 390 px, le focus clavier, le chargement et la perte de contexte.

## Organisation du code

```
src/app          page, layout, styles
src/components   sections, navigation, formulaire, chargement
src/scene        scène R3F, micromètre, textures générées
src/lib          pose et caméra (fonctions pures), défilement, validation
src/shared       contrat, jalons, store
tests            tests d'acceptation et script navigateur
docs/specs       spécifications avec critères d'acceptation
docs/contract.md contrat d'interface entre la scène et la page
docs/design      direction visuelle approuvée et relectures
```

Le contrat fixe ce que la scène a le droit de lire et d'écrire dans le store. Elle n'écrit que `loadProgress`, `loaded` et `webgl: false` (perte de contexte).

## Comment le projet a été fait : la compétence `team`

`team` est une équipe d'agents à la carte pour Claude Code. Ses garde-fous sont appliqués par un script, pas seulement écrits dans un prompt : pas de code avant ton accord sur la spec, « terminé » seulement quand les vérifications passent vraiment, chaque agent limité à ses fichiers, aucun commit sans demande.

Ici, l'équipe avait quatre rôles :

| Agent | Rôle |
|---|---|
| frontend | implémente la page à partir de la spec et du contrat |
| design | fixe la direction visuelle d'après de vraies références, puis relit le résultat |
| tester | écrit les tests d'acceptation sans voir le raisonnement des développeurs |
| reviewer | relit le code en lecture seule |

Le déroulé suivi :

1. **Spec et contrat d'abord.** `docs/specs/landing-3d-atelier.md` (14 critères d'acceptation testables) et `docs/contract.md`. Approuvés avant le moindre code.
2. **Direction design.** `docs/design/landing-3d-atelier.md`, écrite après consultation d'Awwwards et de HorizonX, approuvée avant le build.
3. **Build** par l'agent frontend, puis `team verify` (lint, tests, build) plutôt que sa propre déclaration.
4. **Relectures indépendantes** : tester, reviewer et design repartent de la spec et du contrat, sans connaître les corrections.
5. **Corrections** : trois tours au maximum, puis une seconde fonctionnalité de finition (`docs/specs/landing-3d-finition.md`) pour les matériaux, la performance de bureau et le formulaire.

Les relectures du design sont dans `docs/design/review/`.

### Utiliser `team` sur un autre projet

```
/plugin marketplace add Tonnyjoh/usine-skills
/plugin install team@usine-skills
```

Puis, dans un projet :

```
/team add front:next design test
```

Les agents de ce dépôt sont dans `.claude/agents/` et fonctionnent seuls dans Claude Code, sans la compétence. `CLAUDE.md` et `AGENTS.md` décrivent les règles de l'équipe. L'état interne de la compétence (`.team/`) n'est pas versionné, car il ne sert qu'avec elle.

## Limites connues

- Le rendu des agents s'est fait sans GPU puis sur un GPU AMD. Les couleurs de la scène ont été validées dans un vrai Chrome, mais pas sur tous les appareils.
- **Non mesuré** : la fluidité sur un vrai téléphone (objectif 45 images par seconde) et le score Lighthouse de performance.
- Sur mobile, l'objet éclaté reste petit parce que les six pièces restent sur un même axe.
- La marque, les trois réalisations et la citation sont fictives, et signalées comme telles dans le pied de page.

## Licence

MIT, voir `LICENSE`.
