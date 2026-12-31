import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it("affiche le nom de l'auteur comme titre principal", async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const titles = (fixture.nativeElement as HTMLElement).querySelectorAll('h1');

    expect(Array.from(titles, (title) => title.textContent)).toEqual(['Alexis Le Metayer']);
  });
});
