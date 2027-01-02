export interface PlanNote {
  readonly title: string;
  readonly choice: string;
  readonly tradeoff: string;
}

/** Notes du plan. La note n est à l'index n - 1 et décrit l'élément `data-mark="n"`. */
export const PLAN_NOTES: readonly PlanNote[] = [
  {
    title: 'Titre',
    choice: 'Une taille qui suit la largeur de l’écran, avec un minimum et un maximum.',
    tradeoff: 'moins de contrôle qu’une taille fixée pour chaque écran.',
  },
  {
    title: 'Projet : migration',
    choice: 'Raconter une décision et son prix plutôt que montrer une capture.',
    tradeoff: 'moins visuel, mais le client reste anonyme.',
  },
  {
    title: 'Projet : authentification',
    choice: 'La même structure que le premier projet, pour les comparer d’un coup d’œil.',
    tradeoff: 'moins de liberté de mise en page.',
  },
  {
    title: 'Façon de travailler',
    choice: 'Une conviction en une phrase, plutôt qu’une liste de valeurs.',
    tradeoff: 'elle ne remplace pas des exemples.',
  },
];
