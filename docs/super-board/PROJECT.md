# Pixel Perfect Site

## But
Un site qui montre ce que son auteur sait faire en tant que développeur indépendant, et qui le présente d'une manière originale.

## Décidé
- Le site est lui-même la démonstration du savoir-faire.
- Le concept est « Inspecte-moi », avec une ouverture « du flou au net ».
- Le public prioritaire : les agences et les startups.
- Les annotations sont assez techniques et centrées sur la qualité d'exécution.
- Les projets sont confidentiels : ni nom de client, ni capture. Chaque récit est validé par l'auteur avant publication.
- Le travail terminé arrive sur `staging`, puis passe sur `main` par une décision humaine.

## Concept
- **Ouverture :** la page apparaît en gros pixels, puis devient nette.
- **Vue normale :** un portfolio sobre et soigné, complet sans jamais activer l'inspection.
- **Mode Inspecter, « plan coté » :** un bouton transforme la page en plan bleu. Les éléments sont numérotés et cotés, et toutes les notes apparaissent d'un coup dans la marge. Variante B retenue dans `prototypes/accueil.prototype.html`, face à un panneau (A) et un rideau (C).

## Proposé, à valider
- L'ouverture dure environ une seconde, ne bloque pas la lecture et ne se rejoue pas à chaque page.
- Elle est supprimée si le visiteur a demandé moins d'animations.
- Chaque annotation tient en trois lignes : le choix, le compromis, la preuve.
- L'action attendue du visiteur : proposer une mission ou un échange.
- L'inspection fonctionne à la souris, au clavier et au toucher.
- Les notes restent courtes, car elles sont toutes visibles en même temps, surtout sur mobile.
- Les annotations disent vrai : une mesure ou un test affiché existe réellement.
- Chaque projet peut avoir une mini-démo recréée de zéro, avec des données fictives et signalée comme telle.
- Aucun code, texte, visuel ou chiffre interne d'un client n'est repris, y compris dans les tickets et les commits.
- Première version : une seule page avec accueil, projets, parcours et contact.

## Projets proposés, à valider
Tirés du profil public de l'auteur. Les problèmes, décisions et résultats restent à raconter par l'auteur.
1. **Migration progressive d'un client lourd vers le web.** Leader technique. Angular, .NET, gRPC, DDD, event sourcing.
2. **Authentification centralisée d'un système d'information.** Référent technique. Keycloak, Java, C#, Angular.
3. **Extranets d'entreprise.** Référent technique. Angular, .NET, Docker, Kubernetes. En réserve.

## Stack retenue
| Sujet | Choix |
|---|---|
| Site | Angular 22, zoneless, pages générées au build (`outputMode: "static"`), sans serveur |
| Styles | CSS natif et variables, sans bibliothèque de composants |
| Contenus | Fichiers versionnés dans le dépôt, sans CMS |
| Tests | Vitest, puis Playwright avec axe pour le parcours et l'accessibilité |
| Outils | pnpm, GitHub Actions |
| Hébergement | Hostinger, offre existante : un site de test pour `staging`, un domaine personnel pour `main` |
| Contact | Lien e-mail en première version, sans formulaire |

## À décider
- Le détail de chaque projet : problème, décision, compromis, résultat
- Les autres contenus : compétences, parcours, contact
- Le ton
- La langue ou les langues du site
- Le nom de domaine
- Le site Hostinger à utiliser pour la version de test
