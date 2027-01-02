import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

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

  const { violations } = await new AxeBuilder({ page }).analyze();
  const blocking = violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) }));

  expect(blocking).toEqual([]);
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
