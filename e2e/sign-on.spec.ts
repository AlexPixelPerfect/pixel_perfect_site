import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const demo = (page: Page) => page.locator('app-sign-on-demo');

/** Ce que le visiteur voit à chaque étape : étape en cours, lieu, titre, puis bouton à presser. */
const JOURNEY = [
  [null, 'Planning', 'Vous n’êtes pas connecté', 'Se connecter'],
  ['La demande', 'Porte d’entrée', 'Qui êtes-vous ?', 'Continuer comme Camille'],
  ['La vérification', 'Porte d’entrée', 'C’est bien Camille', 'Revenir à Planning'],
  ['Le retour', 'Planning', 'Bonjour Camille', 'Ouvrir Notes de frais'],
  ['La deuxième application', 'Notes de frais', 'Bonjour Camille', 'Recommencer'],
] as const;

async function expectStep(page: Page, [step, place, heading, action]: (typeof JOURNEY)[number]) {
  // Dans la zone `status` : un lecteur d'écran annonce chaque écran.
  const status = demo(page).getByRole('status');
  await expect(status.getByRole('heading', { level: 3 })).toHaveText(heading);
  await expect(demo(page).locator('.place')).toHaveText(place);
  await expect(demo(page).getByRole('button')).toHaveText(action);
  const current = demo(page).locator('[aria-current="step"] strong');
  await expect(current).toHaveText(step ? [step] : []);
}

test.beforeEach(async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
});

test('au clavier, le visiteur suit la connexion et la deuxième application est déjà ouverte', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  const button = demo(page).getByRole('button');

  for (let presses = 0; presses < 30; presses++) {
    if (await button.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  for (const step of JOURNEY) {
    await expectStep(page, step);
    // Le focus reste sur le bouton : Entrée suffit pour tout le parcours.
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
    await expect(demo(page).locator('input, textarea, [contenteditable]')).toHaveCount(0);
    if (step[1] === 'Notes de frais') {
      await expect(demo(page).getByRole('status')).toContainText('déjà connecté');
    }
    await page.keyboard.press('Enter');
  }

  await expectStep(page, JOURNEY[0]);
  expect(requests).toEqual([]);
});

test('chaque étape est expliquée', async ({ page }) => {
  await expect(demo(page).getByRole('listitem')).toHaveText([
    /La demande.*envoie le visiteur/,
    /La vérification.*contrôle l’identité/,
    /Le retour.*jamais un mot de passe/,
    /La deuxième application.*reconnaît déjà/,
  ]);
});

test('la démo est signalée comme une reconstitution sans vrai compte', async ({ page }) => {
  await expect(demo(page).getByText('Reconstitution : ')).toContainText('sont inventés');
});

for (const width of [320, 1280]) {
  test(`à ${width} px, aucune étape ne déborde ni ne crée d’erreur axe`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const check = async () => {
      const { violations } = await new AxeBuilder({ page }).include('app-sign-on-demo').analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
    };

    for (const [, , , action] of JOURNEY) {
      await check();
      await demo(page).getByRole('button', { name: action }).click();
    }
    await page.getByRole('button', { name: 'Voir le plan' }).click();
    await check();
  });
}
