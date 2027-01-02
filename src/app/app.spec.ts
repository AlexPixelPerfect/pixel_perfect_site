import { TestBed } from '@angular/core/testing';
import { App } from './app';

async function render(): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

const texts = (page: HTMLElement, selector: string) =>
  Array.from(page.querySelectorAll(selector), (element) => element.textContent?.trim());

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
});
