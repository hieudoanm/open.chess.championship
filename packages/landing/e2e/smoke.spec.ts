import { expect, test } from '@playwright/test';

const routes = [
  ['/', 'Imagine chess with two tennis-style seasons.'],
  ['/simulation', 'Choose a championship circuit'],
  ['/simulation/fide', 'FIDE points race'],
  ['/simulation/fide/rapid-blitz', 'FIDE World Rapid & Blitz'],
  ['/simulation/fide/grand-swiss', 'FIDE Grand Swiss'],
  ['/simulation/fide/world-cup', 'FIDE World Cup'],
  ['/simulation/fide/chess960-grand-swiss', 'FIDE Chess960 Grand Swiss'],
  ['/simulation/fide/championship', 'FIDE World Championship Tournament'],
  ['/simulation/chess.com', 'chess.com speed race'],
  ['/simulation/chess.com/bullet-brawl', 'Chess.com Bullet Brawl Grand Slam'],
  [
    '/simulation/chess.com/titled-tuesday',
    'Chess.com Titled Tuesday Grand Slam'
  ],
  ['/simulation/chess.com/esports-world-cup', 'Chess.com Esports World Cup'],
  ['/simulation/chess.com/open-rapid', 'Chess.com Open Rapid Grand Slam'],
  ['/simulation/chess.com/speed-chess', 'Speed Chess Championship'],
  ['/blog', 'Blog'],
  ['/blog/fide', 'Inside the FIDE season simulation'],
  ['/blog/chess.com', 'Inside the chess.com season simulation']
] as const;

for (const [route, heading] of routes) {
  test(`${route} renders`, async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on('pageerror', (error) => pageErrors.push(error));

    await page.goto(route);
    await expect(
      page.getByRole('heading', { name: heading }).first()
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
}

test('circuit selector navigates to both season hubs', async ({ page }) => {
  await page.goto('/simulation');
  await page
    .getByRole('link', { name: /FIDE season/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/simulation\/fide\/?$/);
  await expect(
    page.getByRole('heading', { name: 'FIDE points race' }).first()
  ).toBeVisible();

  await page.goto('/simulation');
  await page
    .getByRole('link', { name: /chess.com season/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/simulation\/chess\.com\/?$/);
  await expect(
    page.getByRole('heading', { name: 'chess.com speed race' }).first()
  ).toBeVisible();
});

test('blog index navigates to both detailed guides', async ({ page }) => {
  await page.goto('/blog');
  await page
    .getByRole('link', { name: 'Inside the FIDE season simulation' })
    .first()
    .click();
  await expect(page).toHaveURL(/\/blog\/fide\/?$/);
  await expect(
    page.getByRole('heading', {
      name: 'Inside the FIDE season simulation'
    })
  ).toBeVisible();

  await page.goto('/blog');
  await page
    .getByRole('link', { name: 'Inside the chess.com season simulation' })
    .first()
    .click();
  await expect(page).toHaveURL(/\/blog\/chess\.com\/?$/);
  await expect(
    page.getByRole('heading', {
      name: 'Inside the chess.com season simulation'
    })
  ).toBeVisible();
});

test('hierarchical back button is hidden at home and visible inside the site', async ({
  page
}) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Back' })).toHaveCount(0);

  await page.goto('/simulation/fide/world-cup');
  const back = page.getByRole('link', { name: 'Back' });
  await expect(back).toBeVisible();
  await back.click();
  await expect(page).toHaveURL(/\/simulation\/fide\/?$/);
});

test('competition navigation moves between adjacent events', async ({
  page
}) => {
  await page.goto('/simulation/fide/grand-swiss');
  await page
    .getByRole('link', { name: 'Previous competition: World Rapid & Blitz' })
    .click();
  await expect(page).toHaveURL(/\/simulation\/fide\/rapid-blitz\/?$/);
  await expect(
    page.getByRole('heading', { name: 'FIDE World Rapid & Blitz' }).first()
  ).toBeVisible();

  await page.goto('/simulation/fide/grand-swiss');
  await page.getByRole('link', { name: 'Next competition: World Cup' }).click();
  await expect(page).toHaveURL(/\/simulation\/fide\/world-cup\/?$/);
  await expect(
    page.getByRole('heading', { name: 'FIDE World Cup' }).first()
  ).toBeVisible();

  await page.goto('/simulation/chess.com/speed-chess');
  await expect(page.getByText('Final').first()).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Next', exact: true })
  ).toBeDisabled();
});

test('season hubs present each finale as a separate featured card', async ({
  page
}) => {
  await page.goto('/simulation/fide');
  const fideFinale = page.getByRole('link', {
    name: /World Championship Tournament/
  });
  await expect(fideFinale).toBeVisible();
  await expect(
    fideFinale.getByText('Season finale', { exact: true })
  ).toBeVisible();

  await page.goto('/simulation/chess.com');
  const chesscomFinale = page.getByRole('link', {
    name: /Speed Chess Championship/
  });
  await expect(chesscomFinale).toBeVisible();
  await expect(
    chesscomFinale.getByText('Season finale', { exact: true })
  ).toBeVisible();
});

test('seed editing uses Enter or blur and random universe is primary', async ({
  page
}) => {
  await page.goto('/simulation/fide');
  await expect(page.getByRole('button', { name: /Resimulate/ })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /Random universe/ })
  ).toHaveClass(/btn-primary/);

  const seedInput = page.getByLabel('Season seed');
  await seedInput.fill('playwright-seed');
  await seedInput.press('Enter');
  await expect(page.getByLabel('Season seed')).toHaveValue('playwright-seed');
});
