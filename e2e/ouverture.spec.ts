import { expect, type Page, test } from '@playwright/test';

interface Opening {
  shown: number;
  removed: number | null;
  widths: number[];
  colors: number;
  opaque: boolean;
}

/** Note chaque calque posé sur la page, sa durée et la taille de ses dessins successifs. */
async function watchOpenings(page: Page): Promise<() => Promise<Opening[]>> {
  await page.addInitScript(() => {
    const openings: Opening[] = [];
    Object.assign(window, { openings });
    new MutationObserver((records) => {
      for (const { addedNodes, removedNodes } of records) {
        for (const node of addedNodes) {
          if (!(node instanceof HTMLCanvasElement)) continue;
          const pixels = node.getContext('2d')?.getImageData(0, 0, node.width, node.height).data;
          const opening: Opening = {
            shown: performance.now(),
            removed: null,
            widths: [node.width],
            opaque: !!pixels?.every((value, index) => index % 4 < 3 || value === 255),
            colors: new Set(pixels && new Uint32Array(pixels.buffer)).size,
          };
          openings.push(opening);
          new MutationObserver(() => {
            if (opening.widths.at(-1) !== node.width) opening.widths.push(node.width);
          }).observe(node, { attributeFilter: ['width'] });
        }
        for (const node of removedNodes) {
          const last = openings.at(-1);
          if (node instanceof HTMLCanvasElement && last) last.removed = performance.now();
        }
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { openings: Opening[] }).openings);
}

test('l’ouverture affine la copie de la page, puis retire son calque en moins de 1,2 s', async ({
  page,
}) => {
  // 800 n'est pas un multiple de 72 : le dernier rang de gros pixels dépasse de la page.
  await page.setViewportSize({ width: 1280, height: 800 });
  const openings = await watchOpenings(page);
  await page.goto('./');
  await expect.poll(async () => (await openings())[0]?.removed).toBeTruthy();

  const [opening, ...others] = await openings();
  expect(others).toEqual([]);
  expect((opening.removed ?? Infinity) - opening.shown).toBeLessThan(1200);
  // La page nette ne se voit pas à travers le calque.
  expect(opening.opaque).toBe(true);
  // La copie contient bien la page : plusieurs couleurs, et des pixels de plus en plus fins.
  expect(opening.colors).toBeGreaterThan(2);
  expect(opening.widths.length).toBeGreaterThan(2);
  expect(opening.widths).toEqual([...opening.widths].sort((a, b) => a - b));
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('sur un réseau lent, la page nette n’apparaît pas avant le calque', async ({ page }) => {
  const client = await page.context().newCDPSession(page);
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 300,
    downloadThroughput: 60_000,
    uploadThroughput: 60_000,
  });
  const openings = await watchOpenings(page);
  await page.goto('./');

  const firstPaint = await page.evaluate(
    () => performance.getEntriesByName('first-paint')[0].startTime,
  );
  expect(firstPaint).toBeGreaterThanOrEqual((await openings())[0].shown);
});

test('l’ouverture ne se joue qu’une fois par session', async ({ page }) => {
  const openings = await watchOpenings(page);
  await page.goto('./');
  expect(await openings()).toHaveLength(1);
  await page.reload();
  expect(await openings()).toEqual([]);

  // Un nouvel onglet ouvre une nouvelle session dans le même navigateur.
  const visitor = await page.context().newPage();
  const again = await watchOpenings(visitor);
  await visitor.goto('./');
  expect(await again()).toHaveLength(1);
});

test('l’ouverture ne se joue pas avec moins d’animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const openings = await watchOpenings(page);
  await page.goto('./', { waitUntil: 'networkidle' });

  expect(await openings()).toEqual([]);
});

test('l’ouverture ne se joue pas si le navigateur refuse le stockage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get: () => {
        throw new DOMException('refusé', 'SecurityError');
      },
    });
  });
  const openings = await watchOpenings(page);
  await page.goto('./', { waitUntil: 'networkidle' });

  expect(await openings()).toEqual([]);
});

const actions: Record<string, (page: Page) => Promise<unknown>> = {
  'une touche': (page) => page.keyboard.press('Tab'),
  // Clic à la souris, sans l'aide de Playwright : le bouton sous le calque doit le recevoir.
  'un clic': async (page) => {
    const button = page.getByRole('button', { name: 'Voir le plan' });
    const box = await button.boundingBox();
    await page.mouse.click(box!.x + 5, box!.y + 5);
    await expect(button).toBeFocused();
  },
  'un défilement': (page) => page.mouse.wheel(0, 200),
  'un redimensionnement': (page) => page.setViewportSize({ width: 900, height: 500 }),
};

for (const [name, act] of Object.entries(actions)) {
  test(`${name} retire aussitôt le calque`, async ({ page }) => {
    // Horloge arrêtée : seule l'action peut retirer le calque.
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('./');
    await expect(page.locator('canvas')).toHaveCount(1);

    await act(page);

    await expect(page.locator('canvas')).toHaveCount(0);
  });
}
