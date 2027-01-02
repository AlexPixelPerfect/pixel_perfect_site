import { Component, computed, signal } from '@angular/core';

/** Écrans du parcours, dans l'ordre. Tout est inventé : aucun compte, aucune saisie, aucun appel. */
const SCREENS = [
  {
    place: 'Planning',
    title: 'Vous n’êtes pas connecté',
    text: 'Cette application ne demande pas de mot de passe : elle passe par la porte d’entrée.',
    action: 'Se connecter',
  },
  {
    place: 'Porte d’entrée',
    title: 'Qui êtes-vous ?',
    text: 'Planning demande à vous connaître. Ici, Camille remplace un vrai compte.',
    action: 'Continuer comme Camille',
  },
  {
    place: 'Porte d’entrée',
    title: 'C’est bien Camille',
    text: 'L’identité est vérifiée. La porte d’entrée s’en souviendra.',
    action: 'Revenir à Planning',
  },
  {
    place: 'Planning',
    title: 'Bonjour Camille',
    text: 'Planning fait confiance à la porte d’entrée et ouvre la session.',
    action: 'Ouvrir Notes de frais',
  },
  {
    place: 'Notes de frais',
    title: 'Bonjour Camille',
    text: 'Vous êtes déjà connecté : rien à refaire.',
    action: 'Recommencer',
  },
];

/** L'étape n est à l'index n - 1 et décrit l'écran n ; l'écran 0 précède la demande. */
const STEPS = [
  { name: 'La demande', detail: 'L’application envoie le visiteur à la porte d’entrée.' },
  { name: 'La vérification', detail: 'La porte d’entrée, et elle seule, contrôle l’identité.' },
  { name: 'Le retour', detail: 'L’application reçoit une confirmation, jamais un mot de passe.' },
  {
    name: 'La deuxième application',
    detail: 'Elle interroge la même porte d’entrée, qui reconnaît déjà le visiteur.',
  },
];

/** Une connexion unique à suivre écran par écran, avec un seul bouton. */
@Component({
  selector: 'app-sign-on-demo',
  styleUrl: './sign-on-demo.css',
  template: `
    <h2>Mini-démo : une connexion, deux applications</h2>
    <p class="intro">
      Reconstitution : ces applications et ce compte sont inventés. Suivez la connexion étape par
      étape, sans rien saisir.
    </p>

    <div class="journey">
      <div class="screen" role="group" aria-label="Écran fictif">
        <div role="status">
          <p class="place">{{ screen().place }}</p>
          <h3>{{ screen().title }}</h3>
          <p class="text">{{ screen().text }}</p>
        </div>
        <!-- Le même bouton sert à tout le parcours : le focus clavier ne se perd pas. -->
        <button type="button" (click)="next()">{{ screen().action }}</button>
      </div>

      <ol aria-label="Étapes de la connexion">
        @for (step of steps; track step) {
          <li [attr.aria-current]="$index + 1 === index() ? 'step' : null">
            <strong>{{ step.name }}</strong> {{ step.detail }}
          </li>
        }
      </ol>
    </div>
  `,
})
export class SignOnDemo {
  protected readonly steps = STEPS;
  protected readonly index = signal(0);
  protected readonly screen = computed(() => SCREENS[this.index()]);

  protected next(): void {
    this.index.update((index) => (index + 1) % SCREENS.length);
  }
}
