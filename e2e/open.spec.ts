import { expect, type Response, test } from '@playwright/test';

// These tests are also the smoke test: a quick look at whether a new version works at all. They run
// on every preview, and after a release on the live address, where a failure takes the release back.

test('the page opens and the app starts', async ({ page }) => {
  const response = await page.goto('');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unofficial INNOV8 MMA wrapped');
  // These words are not in the page that is sent, so seeing them means that the app is running.
  expect(await response?.text()).not.toContain('Coming soon.');
  await expect(page.getByText('Coming soon.')).toBeVisible();
});

test('the page says which commit it was built from', async ({ page }) => {
  await page.goto('');

  const release = page.locator('meta[name="release"]');
  await expect(release).toHaveAttribute('content', process.env['RELEASE'] ?? 'local');
});

test('a link with text added by another app still opens the app', async ({ page }) => {
  await page.goto('?fbclid=abc&utm_source=facebook');

  await expect(page.getByText('Coming soon.')).toBeVisible();
});

test('a link without the last slash opens the app too', async ({ page, baseURL }) => {
  test.skip(!process.env['SITE_URL'], 'Cloudflare adds the slash, so the site has to be online');

  await page.goto(`${baseURL?.replace(/\/$/, '')}?fbclid=abc`);

  await expect(page.getByText('Coming soon.')).toBeVisible();
});

for (const page of ['gallery/', 'trial/']) {
  test(`${page} is in previews only`, async ({ request }) => {
    const response = await request.get(page);

    expect(response.status()).toBe(process.env['GALLERY'] === 'true' ? 200 : 404);
  });
}

test('everything is sent with the headers in public/_headers', async ({ page }) => {
  test.skip(!process.env['SITE_URL'], 'Cloudflare sends the headers, so the site has to be online');
  const responses: Response[] = [];
  page.on('response', (response) => responses.push(response));

  await page.goto('');
  await expect(page.getByText('Coming soon.')).toBeVisible();

  // Every answer counts, also one from somewhere else. On the live address Cloudflare can add a script
  // of its own, Web Analytics, which has none of these headers. It has to stay off.
  for (const response of responses) {
    expect.soft(response.headers(), response.url()).toMatchObject({
      // Cloudflare adds this one to every preview by itself, so there it proves nothing.
      'x-robots-tag': expect.stringContaining('noindex'),
      'x-content-type-options': 'nosniff',
    });
  }
});
