import { expect, test } from '@playwright/test';

test('the page opens and the app starts', async ({ page }) => {
  const response = await page.goto('');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unofficial INNOV8 MMA wrapped');
  // These words are not in the page that is sent, so seeing them means that the app is running.
  expect(await response?.text()).not.toContain('Coming soon.');
  await expect(page.getByText('Coming soon.')).toBeVisible();
});

test('search engines are told not to list anything', async ({ page }) => {
  test.skip(!process.env['SITE_URL'], 'Cloudflare sends the headers, so the site has to be online');
  const listed: string[] = [];
  page.on('response', (response) => {
    if (!response.headers()['x-robots-tag']?.includes('noindex')) listed.push(response.url());
  });

  await page.goto('');
  await expect(page.getByText('Coming soon.')).toBeVisible();

  expect(listed).toEqual([]);
});
