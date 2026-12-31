# Une seule porte d'entrée, bien gardée

> Statut : brouillon. Ne pas publier avant validation par l'auteur et, si besoin, par le client.

*Référent technique freelance · Keycloak, Java, C# et Angular · mission terminée*

**Le problème.** Trop de connexions différentes d'une application à l'autre, et une solution d'authentification centralisée, déjà en place, qu'il fallait fiabiliser.

**La contrainte.** Raccorder des applications écrites avec des technologies différentes : Java, C# et Angular.

**La décision.** Le standard avant le sur-mesure. S'appuyer au maximum sur ce que Keycloak sait déjà faire, et ne développer que le strict nécessaire.

**Mon rôle.** Paramétrage de Keycloak, développements spécifiques en Java, écrans de connexion en Angular, support et maintenance préventive.

**Le compromis.** Suivre le standard demande de le comprendre. Les équipes ont dû monter en compétence sur un outil et des protocoles complexes.

**Le résultat.** Des règles de sécurité homogènes, de nouvelles applications raccordées plus vite et un service plus stable.

## Note du mode Inspecter
- **Choix :** le standard d'abord, le spécifique en dernier recours.
- **Compromis :** un temps d'apprentissage pour les équipes.
- **Preuve :** la mini-démo, recréée avec des données fictives.

## Mini-démo proposée
Un écran de connexion fictif, sans vrai compte ni saisie de mot de passe. Le visiteur appuie sur « Se connecter » et suit chaque étape : la demande, la vérification, le retour vers l'application. Il ouvre ensuite une deuxième application fictive, déjà connecté.

## Reste à demander à l'auteur
- La connexion des utilisateurs est-elle devenue plus simple ? Non affirmé dans le résultat.
- Ce qu'il ferait autrement (facultatif)
