import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const ZONES = ['Recherche', 'Liste', 'Fiche'];
const demo = (page: Page) => page.locator('app-migration-demo');
const loans = (page: Page) => demo(page).getByRole('list', { name: 'Prêts' });

/** Seules les zones citées sont modernes ; à l'écran, elles suivent l'ordre de ZONES. */
const expectModern = (page: Page, zones: string[]) =>
  expect(demo(page).locator('.zone')).toHaveClass(
    ZONES.map((zone) => (zones.includes(zone) ? /\bmodern\b/ : /^(?!.*\bmodern\b)/)),
  );

/** Avance avec Tab jusqu'à l'élément voulu, comme un visiteur sans souris. */
async function tabTo(page: Page, name: string, role: 'button' | 'checkbox' | 'textbox') {
  const target = demo(page).getByRole(role, { name });
  for (let presses = 0; presses < 30; presses++) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      await expect(target).toHaveCSS('outline-style', 'solid');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`« ${name} » hors d'atteinte au clavier`);
}

const fromTop = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

test.beforeEach(async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
});

test('la démo est signalée comme une reconstitution', async ({ page }) => {
  await expect(
    demo(page).getByText('Reconstitution : ce logiciel et ses données sont inventés.'),
  ).toBeVisible();
});

for (const order of [ZONES, [...ZONES].reverse()]) {
  test(`au clavier, l’action principale marche à chaque étape : ${order.join(', ')}`, async ({
    page,
  }) => {
    const status = demo(page).getByRole('status');
    const useScreen = async (tool: string) => {
      await tabTo(page, 'Outil ou équipe', 'textbox');
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type(tool);
      await page.keyboard.press('Enter');
      await expect(status).toHaveText('Fiches : 1');
      await tabTo(page, tool, 'button');
      await page.keyboard.press('Enter');
      await tabTo(page, 'Enregistrer le retour', 'button');
      await page.keyboard.press('Enter');
      await expect(status).toHaveText(`Retour enregistré : ${tool}`);
      await expect(loans(page)).toContainText('Rendu');
      // Le focus reste sur le bouton, qui permet d'annuler.
      await expect(demo(page).getByRole('button', { name: 'Annuler le retour' })).toBeFocused();
    };

    const tools = ['Perceuse', 'Niveau laser', 'Scie sauteuse', 'Échelle'];
    await useScreen(tools[0]);
    for (const [index, zone] of order.entries()) {
      await fromTop(page);
      await tabTo(page, zone, 'checkbox');
      await page.keyboard.press('Space');
      await expectModern(page, order.slice(0, index + 1));
      await useScreen(tools[index + 1]);
    }
  });
}

test('la nouvelle recherche suit la frappe, l’ancienne attend le bouton', async ({ page }) => {
  const field = demo(page).getByRole('textbox', { name: 'Outil ou équipe' });
  const rows = demo(page).getByRole('listitem');

  await field.fill('nord');
  await expect(rows).toHaveCount(4);
  await demo(page).getByRole('button', { name: 'Rechercher' }).click();
  await expect(rows).toHaveCount(2);

  await demo(page).getByRole('checkbox', { name: 'Recherche' }).check();
  await field.fill('zzz');
  await expect(rows).toHaveCount(0);
  await expect(demo(page).getByRole('status')).toHaveText('Fiches : 0');
});

test('remplacer une zone ou revenir à l’ancienne garde la saisie et les retours', async ({
  page,
}) => {
  const search = demo(page).getByRole('checkbox', { name: 'Recherche' });
  await demo(page).getByRole('button', { name: 'Enregistrer le retour' }).click();
  await demo(page).getByRole('textbox', { name: 'Outil ou équipe' }).fill('perceuse');
  await expectModern(page, []);

  await search.check();
  await expectModern(page, ['Recherche']);
  await expect(loans(page)).toHaveText(/^\s*Perceuse\s*Équipe Nord\s*Rendu\s*$/);

  await search.uncheck();
  await expectModern(page, []);
  await demo(page).getByRole('button', { name: 'Annuler le retour' }).click();
  await expect(demo(page).getByRole('status')).toHaveText('Retour annulé : Perceuse');
  await expect(loans(page)).toContainText('En prêt');
});

for (const width of [320, 1280]) {
  test(`à ${width} px, aucune étape ne déborde ni ne crée d’erreur axe`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).include('app-migration-demo').analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
    };

    // Axe ne signale pas un texte de la même couleur que son fond.
    await expect(
      demo(page).getByRole('button', { name: 'Perceuse Équipe Nord En prêt' }),
    ).toHaveCSS('background-color', 'rgb(10, 36, 106)');
    await check();
    for (const zone of ZONES) {
      await demo(page).getByRole('checkbox', { name: zone }).check();
      await check();
    }
    await page.getByRole('button', { name: 'Voir le plan' }).click();
    await check();
  });
}
