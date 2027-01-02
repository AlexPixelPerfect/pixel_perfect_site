import { Component, computed, signal } from '@angular/core';

/** Données inventées pour la démo : rien ne vient d'un client. */
const LOANS = [
  { tool: 'Perceuse', team: 'Équipe Nord', due: '12 mars' },
  { tool: 'Niveau laser', team: 'Équipe Sud', due: '14 mars' },
  { tool: 'Scie sauteuse', team: 'Équipe Nord', due: '15 mars' },
  { tool: 'Échelle', team: 'Équipe Est', due: '18 mars' },
];
type Loan = (typeof LOANS)[number];

/** Un vieil écran de bureau dont chaque zone se remplace seule, sans toucher à l'état partagé. */
@Component({
  selector: 'app-migration-demo',
  styleUrl: './migration-demo.css',
  template: `
    <h2>Mini-démo : un ancien écran, modernisé zone par zone</h2>
    <p class="intro">
      Reconstitution : ce logiciel et ses données sont inventés. Remplacez les zones dans l’ordre de
      votre choix, puis enregistrez un retour. L’écran fonctionne à chaque étape.
    </p>

    <fieldset>
      <legend>Zones à moderniser</legend>
      @for (zone of ['Recherche', 'Liste', 'Fiche']; track zone) {
        <label>
          <input
            type="checkbox"
            [checked]="modern().has(zone)"
            (change)="replace(zone, field.value)"
          />
          {{ zone }}
        </label>
      }
    </fieldset>

    <div class="window" role="group" aria-label="Logiciel fictif de prêt d’outils">
      <p class="title">Prêt d’outils</p>

      <!-- L'ancienne recherche attend le bouton, la nouvelle suit la frappe. -->
      <form
        class="zone search"
        role="search"
        [class.modern]="modern().has('Recherche')"
        (submit)="$event.preventDefault(); search(field.value)"
      >
        <label for="demo-search">Outil ou équipe</label>
        <input
          #field
          id="demo-search"
          autocomplete="off"
          (input)="modern().has('Recherche') && search(field.value)"
        />
        @if (!modern().has('Recherche')) {
          <button type="submit">Rechercher</button>
        }
      </form>

      <ul class="zone" aria-label="Prêts" [class.modern]="modern().has('Liste')">
        @for (loan of found(); track loan) {
          <li>
            <button
              type="button"
              [attr.aria-current]="loan === selected() || null"
              (click)="selected.set(loan)"
            >
              <strong>{{ loan.tool }}</strong> <span>{{ loan.team }}</span>
              <span>{{ returned().has(loan) ? 'Rendu' : 'En prêt' }}</span>
            </button>
          </li>
        }
      </ul>

      <div class="zone record" [class.modern]="modern().has('Fiche')">
        <h3>{{ selected().tool }}</h3>
        <p>{{ selected().team }}</p>
        <p>Retour prévu : {{ selected().due }}</p>
        <!-- Le même bouton sert à annuler : le focus clavier ne se perd pas. -->
        <button type="button" (click)="toggleReturn()">
          {{ returned().has(selected()) ? 'Annuler le retour' : 'Enregistrer le retour' }}
        </button>
      </div>

      <p class="status" role="status">{{ message() }}</p>
    </div>
  `,
})
export class MigrationDemo {
  protected readonly modern = signal<ReadonlySet<string>>(new Set());
  protected readonly selected = signal(LOANS[0]);
  protected readonly returned = signal<ReadonlySet<Loan>>(new Set());
  private readonly query = signal('');
  protected readonly found = computed(() =>
    LOANS.filter(({ tool, team }) => `${tool} ${team}`.toLowerCase().includes(this.query())),
  );
  protected readonly message = signal(`Fiches : ${LOANS.length}`);

  protected replace(zone: string, typed: string): void {
    this.modern.update((zones) => toggled(zones, zone));
    // Une recherche saisie mais pas encore lancée passe dans la nouvelle zone.
    if (zone === 'Recherche') this.search(typed);
  }

  protected search(typed: string): void {
    this.query.set(typed.trim().toLowerCase());
    this.message.set(`Fiches : ${this.found().length}`);
  }

  protected toggleReturn(): void {
    const loan = this.selected();
    this.returned.update((loans) => toggled(loans, loan));
    const done = this.returned().has(loan) ? 'enregistré' : 'annulé';
    this.message.set(`Retour ${done} : ${loan.tool}`);
  }
}

function toggled<T>(set: ReadonlySet<T>, item: T): ReadonlySet<T> {
  const next = new Set(set);
  if (!next.delete(item)) next.add(item);
  return next;
}
