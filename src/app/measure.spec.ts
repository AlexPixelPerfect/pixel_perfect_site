import { contrastRatio, measure } from './measure';

describe('contrastRatio', () => {
  // Valeurs de référence WCAG 2, arrondies au centième.
  it.each([
    ['noir sur blanc', 'rgb(0, 0, 0)', 'rgb(255, 255, 255)', 21],
    ['deux couleurs identiques', 'rgb(23, 64, 139)', 'rgb(23, 64, 139)', 1],
    ['#767676 sur blanc, juste au-dessus de 4,5', 'rgb(118, 118, 118)', 'rgb(255, 255, 255)', 4.54],
    [
      '#777777 sur blanc, juste en dessous de 4,5',
      'rgb(119, 119, 119)',
      'rgb(255, 255, 255)',
      4.48,
    ],
    ['rouge sur blanc', 'rgb(255, 0, 0)', 'rgb(255, 255, 255)', 4],
    ['vert sur blanc', 'rgb(0, 255, 0)', 'rgb(255, 255, 255)', 1.37],
    ['bleu sur blanc', 'rgb(0, 0, 255)', 'rgb(255, 255, 255)', 8.59],
  ])('%s', (_, color, background, expected) => {
    expect(contrastRatio(color, background)).toBeCloseTo(expected, 2);
    expect(contrastRatio(background, color)).toBeCloseTo(expected, 2);
  });
});

describe('measure', () => {
  it('arrondit le contraste vers le bas : 4,48 donne 4,4 et jamais 4,5', () => {
    const block = document.createElement('p');
    block.style.color = 'rgb(119, 119, 119)';
    block.style.backgroundColor = 'rgb(255, 255, 255)';
    document.body.append(block);

    const { contrast } = measure(block);
    block.remove();

    expect(contrast).toBe(4.4);
  });
});
