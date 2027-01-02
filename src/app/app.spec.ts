import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { PLAN_NOTES } from './plan-notes';

async function render(): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

const texts = (page: HTMLElement, selector: string) =>
  Array.from(page.querySelectorAll(selector), (element) => element.textContent?.trim());

// jsdom ne calcule aucune mise en page : les cotes sont testées dans un vrai navigateur, par e2e.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    disconnect = vi.fn();
  },
);

describe('App', () => {
  it("affiche le nom de l'auteur comme titre principal", async () => {
    expect(texts(await render(), 'h1')).toEqual(['Alexis Le Metayer']);
  });

  it('contient les deux études de cas', async () => {
    expect(texts(await render(), 'article h3')).toEqual([
      'Moderniser sans arrêter de livrer',
      'Une seule porte d’entrée, bien gardée',
    ]);
  });

  it('ouvre une note par élément numéroté, sans numéro orphelin', async () => {
    const page = await render();
    expect(texts(page, '.note')).toEqual([]);

    page.querySelector('button')?.click();
    await TestBed.inject(ApplicationRef).whenStable();

    const marks = Array.from(page.querySelectorAll('[data-mark]'), (element) =>
      element.getAttribute('data-mark'),
    );
    expect(marks).toEqual(PLAN_NOTES.map((_, index) => `${index + 1}`));
    expect(texts(page, '.note .number')).toEqual(marks);
  });
});
