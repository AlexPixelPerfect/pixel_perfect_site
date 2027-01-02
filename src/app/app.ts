import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <main>
      <header>
        <h1><span>Alexis</span> Le Metayer</h1>
      </header>
      <section>
        <h2>Je modernise des produits complexes sans arrêter les livraisons.</h2>
      </section>
      <section class="projects">
        <article>
          <h3>Moderniser sans arrêter de livrer</h3>
          <p>
            Un logiciel métier installé sur poste, difficile à faire évoluer. Les nouveaux écrans
            web s’affichent dans l’ancien et le remplacent progressivement.
          </p>
          <p>Le prix : deux socles à maintenir pendant la transition.</p>
        </article>
        <article>
          <h3>Une seule porte d’entrée, bien gardée</h3>
          <p>
            Une authentification centralisée à fiabiliser, pour des applications Java, C# et
            Angular. Le standard d’abord, le sur-mesure en dernier recours.
          </p>
          <p>Le prix : une montée en compétence des équipes.</p>
        </article>
      </section>
      <section class="way">
        <p>Construire vite est important. Construire durablement l’est encore davantage.</p>
      </section>
    </main>
  `,
})
export class App {}
