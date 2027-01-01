import { expect, type Response, test } from '@playwright/test';

test('the page opens and the app starts', async ({ page }) => {
  const response = await page.goto('');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unofficial INNOV8 MMA wrapped');
  // These words are not in the page that is sent, so seeing them means that the app is running.
  expect(await response?.text()).not.toContain('Coming soon.');
  await expect(page.getByText('Coming soon.')).toBeVisible();
});

test('everything is sent with the headers in public/_headers', async ({ page }) => {
  test.skip(!process.env['SITE_URL'], 'Cloudflare sends the headers, so the site has to be online');
  const responses: Response[] = [];
  page.on('response', (response) => responses.push(response));

  await page.goto('');
  await expect(page.getByText('Coming soon.')).toBeVisible();

  for (const response of responses) {
    expect.soft(response.headers(), response.url()).toMatchObject({
      // Cloudflare adds this one to every preview by itself, so there it proves nothing.
      'x-robots-tag': expect.stringContaining('noindex'),
      'x-content-type-options': 'nosniff',
    });
  }
});
