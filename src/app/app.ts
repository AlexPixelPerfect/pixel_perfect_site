import { NgTemplateOutlet } from '@angular/common';
import { Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { measure, type Measure } from './measure';
import { MigrationDemo } from './migration-demo';
import { PLAN_NOTES } from './plan-notes';
import { SignOnDemo } from './sign-on-demo';

@Component({
  selector: 'app-root',
  imports: [MigrationDemo, NgTemplateOutlet, SignOnDemo],
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    <main [class.plan]="open()">
      <header>
        <div class="top">
          <h1 data-mark="1"><span>Alexis</span> Le Metayer</h1>
          <button #toggle type="button" (click)="open() ? close() : open.set(true)">
            {{ open() ? 'Fermer le plan' : 'Voir le plan' }}
          </button>
        </div>
        <ng-container [ngTemplateOutlet]="note" [ngTemplateOutletContext]="{ $implicit: 1 }" />
      </header>
      <section>
        <h2>Je modernise des produits complexes sans arrêter les livraisons.</h2>
      </section>
      <section class="projects">
        <article data-mark="2">
          <h3>Moderniser sans arrêter de livrer</h3>
          <p>
            Un logiciel métier installé sur poste, difficile à faire évoluer. Les nouveaux écrans
            web s’affichent dans l’ancien et le remplacent progressivement.
          </p>
          <p>Le prix : deux socles à maintenir pendant la transition.</p>
        </article>
        <ng-container [ngTemplateOutlet]="note" [ngTemplateOutletContext]="{ $implicit: 2 }" />
        <article data-mark="3">
          <h3>Une seule porte d’entrée, bien gardée</h3>
          <p>
            Une authentification centralisée à fiabiliser, pour des applications Java, C# et
            Angular. Le standard d’abord, le sur-mesure en dernier recours.
          </p>
          <p>Le prix : une montée en compétence des équipes.</p>
        </article>
        <ng-container [ngTemplateOutlet]="note" [ngTemplateOutletContext]="{ $implicit: 3 }" />
      </section>
      <section class="demo"><app-migration-demo /></section>
      <section class="demo"><app-sign-on-demo /></section>
      <section class="way">
        <p data-mark="4">
          Construire vite est important. Construire durablement l’est encore davantage.
        </p>
        <ng-container [ngTemplateOutlet]="note" [ngTemplateOutletContext]="{ $implicit: 4 }" />
      </section>
    </main>

    <ng-template #note let-number>
      @if (open()) {
        @let content = notes[number - 1];
        <div class="note" role="note" [attr.aria-labelledby]="'note-' + number">
          <p class="note-title" [id]="'note-' + number">
            <span class="number">{{ number }}</span> {{ content.title }}
          </p>
          <p>{{ content.choice }}</p>
          <p>Compromis : {{ content.tradeoff }}</p>
          @if (measures()[number - 1]; as size) {
            <p class="measure">
              Mesuré sur votre écran : {{ size.width }} × {{ size.height }} px, texte
              {{ size.textSizes.join(' et ') }} px, contraste hors quadrillage
              {{ size.contrast.toLocaleString('fr-FR') }} pour 1.
            </p>
          }
        </div>
      }
    </ng-template>
  `,
})
export class App {
  protected readonly notes = PLAN_NOTES;
  protected readonly open = signal(false);
  /** La mesure n est à l'index n - 1, comme les notes. Vide tant que le plan est fermé. */
  protected readonly measures = signal<readonly Measure[]>([]);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly toggle = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');

  constructor() {
    effect((onCleanup) => {
      if (!this.open()) return;
      const blocks = Array.from(this.host.nativeElement.querySelectorAll('[data-mark]'));
      // Appelé une première fois dès l'affichage du plan, puis à chaque changement de taille.
      const observer = new ResizeObserver(() => this.measures.set(blocks.map(measure)));
      for (const block of blocks) observer.observe(block, { box: 'border-box' });
      onCleanup(() => {
        observer.disconnect();
        this.measures.set([]);
      });
    });
  }

  protected close(): void {
    if (!this.open()) return;
    this.open.set(false);
    // Safari ne donne pas le focus à un bouton cliqué.
    this.toggle().nativeElement.focus();
  }
}
