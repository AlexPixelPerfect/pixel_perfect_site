import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

async function blockingViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) }));
}

test('la page répond en 200 et charge ses scripts et ses styles', async ({ page }) => {
  const failures: string[] = [];
  const loaded = new Set<string>();
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) => failures.push(`échec ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
    else loaded.add(response.request().resourceType());
  });

  const response = await page.goto('./', { waitUntil: 'networkidle' });

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(failures).toEqual([]);
  expect([...loaded]).toEqual(expect.arrayContaining(['script', 'stylesheet']));
});

test("la page n'a aucune erreur axe sérieuse ou critique", async ({ page }) => {
  await page.goto('./');

  expect(await blockingViolations(page)).toEqual([]);
});

test.describe('JavaScript désactivé', () => {
  test.use({ javaScriptEnabled: false });

  test('la page montre le nom, l’accroche, les deux projets et la façon de travailler', async ({
    page,
  }) => {
    await page.goto('./');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alexis Le Metayer');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      'Je modernise des produits complexes sans arrêter les livraisons.',
    );
    await expect(page.getByRole('heading', { level: 3 })).toHaveText([
      'Moderniser sans arrêter de livrer',
      'Une seule porte d’entrée, bien gardée',
    ]);
    await expect(page.getByText('Construire durablement')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
  });
});

for (const width of [375, 1280]) {
  test(`aucun défilement horizontal à ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    expect(overflow).toBe(0);
  });
}

test.describe('plan annoté', () => {
  const open = async (page: Page) => {
    await page.goto('./');
    // Le bouton ne répond qu'une fois la page hydratée.
    await expect(async () => {
      await page.getByRole('button', { name: 'Voir le plan' }).click({ timeout: 500 });
      await expect(page.getByRole('note').first()).toBeVisible({ timeout: 500 });
    }).toPass();
  };

  for (const width of [375, 1280]) {
    test(`à ${width} px, chaque note suit son élément, sans débordement ni erreur axe`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);

      const notes = page.getByRole('note');
      await expect(notes).toHaveCount(4);
      for (const note of await notes.all()) {
        const number = await note.locator('.number').innerText();
        const element = page.locator(`[data-mark="${number}"]`);
        await expect(element).toHaveCount(1);
        const [block, box] = [await element.boundingBox(), await note.boundingBox()];
        if (!block || !box) throw new Error(`note ${number} invisible`);
        if (width === 375) expect(box.y).toBeGreaterThanOrEqual(block.y + block.height);
        else expect(box.x).toBeGreaterThanOrEqual(block.x + block.width);
      }

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
      expect(await blockingViolations(page)).toEqual([]);
    });
  }

  test('les cotes sont celles des blocs et suivent la taille de la fenêtre', async ({ page }) => {
    const shown = () => page.locator('.measure').allInnerTexts();
    // Attendu lu à part : tailles par Playwright, textes et contraste fixés par les styles.
    const expected = async (texts: string[]) => {
      const lines: string[] = [];
      for (const [index, text] of texts.entries()) {
        const box = await page.locator(`[data-mark="${index + 1}"]`).boundingBox();
        if (!box) throw new Error(`bloc ${index + 1} invisible`);
        const size = `${Math.round(box.width)} × ${Math.round(box.height)} px`;
        lines.push(
          `Mesuré sur votre écran : ${size}, texte ${text} px, contraste hors quadrillage 9,8 pour 1.`,
        );
      }
      return lines;
    };
    const matches = (texts: string[]) =>
      expect(async () => expect(await shown()).toEqual(await expected(texts))).toPass({
        timeout: 5000,
      });

    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    await matches(['120', '27 et 17', '27 et 17', '24']);
    const wide = await shown();

    await page.setViewportSize({ width: 375, height: 800 });
    await matches(['44', '27 et 17', '27 et 17', '24']);
    const narrow = await shown();
    for (const [index, line] of narrow.entries()) expect(line).not.toBe(wide[index]);
  });

  for (const width of [1200, 1280, 1920]) {
    test(`à ${width} px, les notes n'étirent pas les blocs projet`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      await expect(page.locator('.measure')).toHaveCount(4);

      const heights = () =>
        page
          .locator('article')
          .evaluateAll((blocks) => blocks.map((block) => block.getBoundingClientRect().height));
      const withNotes = await heights();
      await page.addStyleTag({ content: '.note { display: none; }' });

      expect(withNotes).toEqual(await heights());
    });
  }

  test('à 1920 px, le quadrillage couvre la page de bord à bord', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 800 });
    await open(page);

    const screenshot = (await page.screenshot({ fullPage: true })).toString('base64');
    // Une case fait 24 px : chaque carré de 24 px pris dans un coin contient du bleu et des lignes.
    const colors = await page.evaluate(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('canvas indisponible');
      context.drawImage(image, 0, 0);
      const [right, bottom] = [image.width - 24, image.height - 24];
      return [
        [0, 0],
        [right, 0],
        [0, bottom],
        [right, bottom],
      ].map(
        ([x, y]) => new Set(new Uint32Array(context.getImageData(x, y, 24, 24).data.buffer)).size,
      );
    }, screenshot);

    for (const count of colors) expect(count).toBeGreaterThan(1);
  });

  for (const way of ['bouton', 'Échap']) {
    test(`${way} ferme le plan et rend le focus au bouton`, async ({ page }) => {
      await open(page);

      const close = page.getByRole('button', { name: 'Fermer le plan' });
      if (way === 'bouton') await close.click();
      else {
        await close.blur();
        await page.keyboard.press('Escape');
      }

      await expect(page.getByRole('note')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Voir le plan' })).toBeFocused();
    });
  }
});
