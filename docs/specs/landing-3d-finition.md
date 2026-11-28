# Spec: Polish matériaux, performance bureau et formulaire (landing-3d-atelier)

- Status: approved
- Date: 2026-11-28

## Goal
Corriger après livraison trois points relevés par les relectures et par l'utilisateur : le rendu des matériaux du micromètre, le coût de rendu sur bureau et le doute sur AC-9. La spec landing-3d-atelier, le contrat (avec l'amendement 1) et le brief design docs/design/landing-3d-atelier.md restent la référence et ne changent pas.

## Out of scope
- Tout changement de spec, de contrat, de sections, de texte ou de palette.
- Mobile : aucun changement de layout.
- Mesure de fps sur appareil et Lighthouse performance (à faire par l'utilisateur sur un vrai téléphone).

## Business rules
- BR-1: Le contrat reste respecté : la scène n'écrit que loadProgress, loaded et webgl:false.
- BR-2: Les règles de style du brief restent : fond clair, Montserrat, un seul accent laiton, aucun tiret cadratin ni emoji.

## Acceptance criteria (all testable)
- AC-1: Given la scène sur bureau, when le hero s'affiche, then le laiton est moins saturé que #C79A4A actuel (teinte plus chaude et plus sombre, jaune de plastique évité), avec un brossé anisotrope visible à l'échelle du hero (stries longitudinales perceptibles sur arceau et tambour).
- AC-2: Given la vue d'ensemble du hero, when l'objet est cadré, then il se lit comme un micromètre de trois quarts (arceau, manchon gradué et tambour reconnaissables ensemble), pas comme un U vu de profil.
- AC-3: Given les faces des pièces en acier, when elles sont éclairées, then elles gardent du contraste (pas de faces crème surexposées) avec un contour de reflet visible.
- AC-4: Given un défilement continu sur bureau en qualité haute, when la scène tourne, then le composant Shadow n'est pas re-rendu par React à chaque image (re-armement limité, mesuré par un compteur temporaire retiré avant remise).
- AC-5: Given PerformanceMonitor, when une baisse de qualité survient, then elle est à sens unique (pas de retour automatique), et le monitoring ne démarre qu'une fois `loaded` vrai.
- AC-6: Given le formulaire vierge, when le champ e-mail reçoit le focus puis le perd vide, then un message d'erreur précis s'affiche sous le champ, et le bouton d'envoi reste désactivé tant que l'e-mail est invalide (AC-9 de la spec principale inchangé sinon).
- AC-7: Given les tests existants, when on lance npm run lint && npm test, then tout passe (93 tests au moins, aucun affaibli).

## Constraints
- Aucune nouvelle dépendance.
- Le rendu logiciel (SwiftShader) n'est pas représentatif : la vérification visuelle se fait en captures réelles et sera confirmée par l'utilisateur sur son GPU.

## Open questions
- Aucune. Valeurs exactes du laiton laissées au frontend, dans le cadre du brief design.
