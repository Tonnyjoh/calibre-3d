# Spec: Landing page 3D "Calibre" (atelier de précision)

- Status: approved
- Date: 2026-11-28

## Goal
Une landing page one-page, immersive, pour une marque fictive d'instruments de mesure de précision (nom de travail : Calibre). Un objet 3D unique (un micromètre en laiton et acier) est piloté par le scroll : il se présente entier, se démonte en pièces, puis se remonte. Le but est de montrer un niveau de finition 3D digne d'Awwwards, sur fond clair, sans look IA générique. Public : visiteurs de portfolio, clients potentiels d'un studio web.

## Out of scope
- Back-end, base de données, paiement, panier.
- Authentification, CMS, blog.
- Envoi réel du formulaire de contact (le formulaire valide et affiche un état de succès local).
- Plusieurs langues (français uniquement).
- Mode sombre.

## Business rules
- BR-1: Un seul objet 3D principal (le micromètre). Pas de mascotte, orbe, particules néon ni dégradé violet.
- BR-2: Fond clair uniquement. Police Montserrat (Google Fonts) pour tout le texte.
- BR-3: Aucun tiret cadratin ni demi-cadratin dans le texte affiché, aucune icône sparkle, aucun emoji, aucune icône purement décorative.
- BR-4: Le contenu 3D ne doit jamais masquer l'information : tout le texte reste lisible et accessible sans 3D.
- BR-5: Le modèle est produit en code (géométries R3F, matériaux physiques) ou en un fichier GLB optimisé inférieur à 3 Mo ; aucune ressource sous licence incertaine.

## Acceptance criteria (all testable)
- AC-1: Given la page chargée sur un poste standard, when le premier rendu s'affiche, then le hero montre le titre, un appel à l'action et l'objet 3D, et le LCP est inférieur à 2,5 s sur connexion rapide.
- AC-2: Given la page au repos en haut, when l'utilisateur fait défiler, then la progression de scroll (0 à 1) pilote la caméra et l'éclatement du micromètre de façon continue, sans saut visible.
- AC-3: Given le défilement de la section "Anatomie", when la progression atteint chacun des 4 jalons, then un panneau de texte distinct s'affiche (une pièce nommée, sa fonction, sa tolérance).
- AC-4: Given un défilement vers le haut, when l'utilisateur revient en arrière, then l'animation se rejoue en sens inverse (scrub bidirectionnel).
- AC-5: Given `prefers-reduced-motion: reduce`, when la page se charge, then l'objet reste fixe avec des vues statiques par section et aucune animation de défilement automatique ne s'exécute.
- AC-6: Given un navigateur sans WebGL ou un échec de contexte, when la page se charge, then une image de repli (poster) remplace la scène et tout le contenu reste utilisable.
- AC-7: Given un écran de 390 px de large, when la page s'affiche, then aucune barre de défilement horizontale n'apparaît et la scène adapte sa résolution et son cadrage.
- AC-8: Given un appareil mobile, when la scène tourne, then la fréquence reste au moins à 45 images/s en moyenne (qualité réduite autorisée : DPR plafonné, ombres coupées).
- AC-9: Given le formulaire de contact, when l'e-mail est invalide, then le bouton d'envoi est désactivé et un message d'erreur précis s'affiche sous le champ.
- AC-10: Given le formulaire valide, when l'utilisateur envoie, then un état de succès local s'affiche et aucune requête réseau externe n'est émise.
- AC-11: Given la navigation au clavier, when l'utilisateur tabule, then chaque élément interactif a un focus visible et l'ordre suit l'ordre visuel.
- AC-12: Given un audit Lighthouse, when il est lancé sur la page en production locale, then Accessibilité >= 95, Bonnes pratiques >= 95, SEO >= 90.
- AC-13: Given le contenu affiché, when on le parcourt, then il ne contient ni tiret cadratin, ni demi-cadratin, ni emoji (vérifié par test automatique).
- AC-14: Given le premier chargement, when le modèle et les textures se chargent, then un écran de chargement avec progression réelle s'affiche puis disparaît sans décalage de mise en page.

## Error and edge cases
- EC-1: Perte du contexte WebGL en cours de session : la scène bascule sur le poster sans erreur non gérée.
- EC-2: Défilement très rapide ou molette inertielle : la scène suit sans dépassement de bornes (progression bornée à [0, 1]).
- EC-3: Redimensionnement ou rotation de l'écran : cadrage et résolution recalculés sans rechargement.
- EC-4: Onglet en arrière-plan : le rendu est suspendu et reprend sans saut.
- EC-5: JavaScript désactivé : le contenu textuel et le poster s'affichent.

## Interface
Sections, dans l'ordre :
1. Hero : titre, sous-titre, CTA, micromètre entier en rotation lente.
2. Précision : une phrase forte et trois chiffres (ex. tolérance 0,001 mm).
3. Anatomie (section épinglée) : le micromètre s'éclate au scroll, 4 jalons avec panneaux de texte.
4. Matière : gros plan sur les matériaux (laiton brossé, acier, verre de cadran).
5. Atelier : preuves (3 réalisations fictives), citation.
6. Contact : formulaire (nom, e-mail, message) et pied de page.

États : chargement (progression), WebGL indisponible (poster), mouvement réduit (vues statiques), formulaire (vide, erreur, succès).

## API (see the contract)
Sans API. Le contrat est une interface front : `docs/contract.md` décrit le type `SceneState` (progress: number, section: SectionId, quality: "high" | "low", reducedMotion: boolean), les identifiants de jalons et les noms des 6 pièces du modèle. Il est écrit à l'étape suivante et soumis avec la spec.

## Constraints
- Stack : Next.js, TypeScript, React Three Fiber, drei, GSAP + ScrollTrigger, Lenis pour le scroll fluide.
- Performance : JS initial raisonnable, scène chargée en différé, DPR plafonné à 2 (1,5 sur mobile), pas d'ombres temps réel sur mobile.
- Accessibilité : contraste AA, structure de titres, textes alternatifs, focus visible.
- Aucune donnée personnelle envoyée ; aucun traceur.
- Polices et assets servis avec licence libre (Montserrat OFL).

## Open questions
- Nom définitif de la marque (Calibre est un nom de travail).
- Modèle : généré en code (par défaut) ou GLB fourni par l'utilisateur plus tard.
- Hébergement et déploiement : hors périmètre pour l'instant.
