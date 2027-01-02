import { buffer } from 'node:stream/consumers';
import { expect, type Page, test } from '@playwright/test';

// The trial page, where the owner finds out on real phones whether a member can pick their file and
// keep the picture. Only previews have it.

test.skip(process.env['GALLERY'] !== 'true', 'The site was built without the trial page');

const FILE = 'data/personas/gi-after-work/gi-after-work.csv';

const buttons = (page: Page) => [
  page.getByRole('button', { name: 'Share the picture' }),
  page.getByRole('button', { name: 'Save the picture' }),
];

test('a chosen file is counted and becomes a 1080 by 1920 PNG', async ({ page }) => {
  await page.goto('trial/');
  await page.getByLabel('Choose a CSV file').setInputFiles(FILE);
  await expect(page.getByText('Found 85 rows and 7 columns')).toBeVisible();

  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save the picture' }).click();
  const download = await downloading;
  const picture = await buffer(await download.createReadStream());

  expect(download.suggestedFilename()).toBe('innov8-wrapped.png');
  // How every PNG starts: eight fixed bytes, a length and a name, then its width and its height.
  expect(picture.toString('latin1', 1, 4)).toBe('PNG');
  expect([picture.readUInt32BE(16), picture.readUInt32BE(20)]).toEqual([1080, 1920]);
});

test('the other file field takes a file of any kind', async ({ page }) => {
  await page.goto('trial/');

  await expect(page.getByLabel('Choose a CSV file')).toHaveAttribute('accept', /csv/);
  await expect(page.getByLabel('Choose any file')).not.toHaveAttribute('accept');
  await page.getByLabel('Choose any file').setInputFiles(FILE);

  await expect(page.getByText('Found 85 rows and 7 columns')).toBeVisible();
});

test('the buttons wait until the picture is ready', async ({ page }) => {
  const fonts = Promise.withResolvers<void>();
  await page.route('**/*.woff2', async (route) => {
    await fonts.promise;
    await route.continue();
  });
  await page.goto('trial/');
  for (const button of buttons(page)) await expect(button).toBeDisabled();

  await page.getByLabel('Choose a CSV file').setInputFiles(FILE);
  await expect(page.getByText('Found 85 rows')).toBeVisible();
  for (const button of buttons(page)) await expect(button).toBeDisabled();

  fonts.resolve();
  for (const button of buttons(page)) await expect(button).toBeEnabled();
});

test('a picture without its fonts is not offered, and the page says why', async ({ page }) => {
  await page.route('**/*.woff2', (route) => route.fulfill({ status: 404 }));
  await page.goto('trial/');

  await page.getByLabel('Choose a CSV file').setInputFiles(FILE);

  await expect(page.getByText(/^Failed: .*404/)).toBeVisible();
  for (const button of buttons(page)) await expect(button).toBeDisabled();
});

test('sharing hands over the picture, and the page says how it ended', async ({ page }) => {
  await page.addInitScript(() => {
    let taps = 0;
    Object.assign(navigator, {
      canShare: () => true,
      share: ({ files: [file] }: { files: File[] }) => {
        taps++;
        if (taps > 1) return Promise.reject(new DOMException('Closed', 'AbortError'));
        document.title = `${file?.name} ${file?.type}`;
        return Promise.resolve();
      },
    });
  });
  await page.goto('trial/');
  await page.getByLabel('Choose a CSV file').setInputFiles(FILE);
  const share = page.getByRole('button', { name: 'Share the picture' });

  await share.click();
  await expect(page.getByText('Share: the browser says that it worked')).toBeVisible();
  await expect(page).toHaveTitle('innov8-wrapped.png image/png');

  await share.click();
  await expect(page.getByText('Share failed: AbortError: Closed')).toBeVisible();
});

test('the page shows what the browser can and cannot do', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, { share: () => Promise.resolve(), canShare: () => false });
  });
  await page.goto('trial/');

  const fact = (name: string) =>
    page
      .locator('dl > div')
      .filter({ has: page.getByText(name, { exact: true }) })
      .getByRole('definition');
  await expect(fact('Can share')).toHaveText('Yes');
  await expect(fact('Can share a picture')).toHaveText('No');
  await expect(fact('Can download')).toHaveText('Yes');
  await expect(fact('Commit')).toHaveText(process.env['RELEASE'] ?? 'local');
  await expect(fact('Browser')).toHaveText(await page.evaluate(() => navigator.userAgent));
});

test('the link can be copied, and LINE gets one that opens the real browser', async ({
  page,
  baseURL,
}) => {
  await page.addInitScript(() => {
    const clipboard = {
      writeText: (text: string) => {
        document.title = text;
        return Promise.resolve();
      },
    };
    Object.defineProperty(Navigator.prototype, 'clipboard', { value: clipboard });
  });
  await page.goto('trial/?fbclid=abc');

  await expect(page.getByRole('link', { name: 'Open in the real browser' })).toHaveAttribute(
    'href',
    `${baseURL}trial/?openExternalBrowser=1`,
  );
  await page.getByRole('button', { name: 'Copy the link' }).click();

  await expect(page.getByText('The link is copied')).toBeVisible();
  await expect(page).toHaveTitle(`${baseURL}trial/`);
});

test("an invented member's file can be downloaded to try with", async ({ page }) => {
  await page.goto('trial/');

  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: "Get an invented member's file" }).click();
  const download = await downloading;

  expect(download.suggestedFilename()).toBe('invented-member.csv');
  const text = (await buffer(await download.createReadStream())).toString();
  expect(text.trim().split('\n')).toHaveLength(86);
});
