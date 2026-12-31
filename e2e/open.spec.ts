import { expect, test } from '@playwright/test';

test('the page opens and the app starts', async ({ page }) => {
  const response = await page.goto('');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unofficial INNOV8 MMA wrapped');
  // These words are not in the page that is sent, so seeing them means that the app is running.
  expect(await response?.text()).not.toContain('Coming soon.');
  await expect(page.getByText('Coming soon.')).toBeVisible();
});
