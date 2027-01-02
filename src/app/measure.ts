export interface Measure {
  readonly width: number;
  readonly height: number;
  /** Tailles de texte du bloc en pixels, dans l'ordre de lecture, sans doublon. */
  readonly textSizes: readonly number[];
  /** Arrondi au dixième inférieur : 4,49 ne doit pas s'afficher comme 4,5. */
  readonly contrast: number;
}

/** Lit les dimensions, les tailles de texte et le contraste réels d'un bloc affiché. */
export function measure(block: Element): Measure {
  const { width, height } = block.getBoundingClientRect();
  const sizes = [block, ...block.querySelectorAll('*')]
    .filter(hasOwnText)
    .map((element) => Math.round(parseFloat(getComputedStyle(element).fontSize)));
  const ratio = contrastRatio(getComputedStyle(block).color, backgroundBehind(block));
  return {
    width: Math.round(width),
    height: Math.round(height),
    textSizes: [...new Set(sizes)],
    contrast: Math.floor(ratio * 10) / 10,
  };
}

/** Rapport de contraste WCAG 2 entre deux couleurs opaques au format `rgb(r, g, b)`. */
export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function luminance(color: string): number {
  const [red, green, blue] = (color.match(/[\d.]+/g) ?? []).map((value) => {
    const channel = Number(value) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Premier fond visible derrière l'élément. Les fonds de la page sont opaques ou absents. */
function backgroundBehind(element: Element | null): string {
  for (let current = element; current; current = current.parentElement) {
    const { backgroundColor } = getComputedStyle(current);
    if (backgroundColor !== 'rgba(0, 0, 0, 0)') return backgroundColor;
  }
  return 'rgb(255, 255, 255)';
}

function hasOwnText(element: Element): boolean {
  return Array.from(element.childNodes).some(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
  );
}
