import { expect, type Page, test } from '@playwright/test';
import { downloadFrom } from './download';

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

  const { name, bytes: picture } = await downloadFrom(
    page.getByRole('button', { name: 'Save the picture' }),
  );

  expect(name).toBe('innov8-wrapped.png');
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

  await expect(page.getByText(/ s: Failed: .*404/)).toBeVisible();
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
  await expect(page.getByText('Share: asked the browser')).toBeVisible();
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

  for (const fact of [
    'Can share: Yes',
    'Can share a picture: No',
    'Knows download links, which may still not work: Yes',
    `Browser: ${await page.evaluate(() => navigator.userAgent)}`,
    `Commit: ${process.env['RELEASE'] ?? 'local'}`,
  ]) {
    await expect(page.getByText(fact, { exact: true })).toBeVisible();
  }
});

for (const { app, mark } of [
  { app: 'LINE', mark: 'Line/15.19.0/IAB' },
  { app: 'Instagram', mark: 'Instagram 410.0.0.25.74 (iPhone18,1; iOS 27_2; en_US)' },
  { app: 'Facebook', mark: '[FBAN/FBIOS;FBAV/545.0.0.40.66]' },
]) {
  test.describe(`inside ${app}`, () => {
    test.use({ userAgent: `Mozilla/5.0 (KHTML, like Gecko) Mobile/15E148 ${mark}` });

    test('the page says which app it was opened in', async ({ page }) => {
      await page.goto('trial/');

      await expect(page.getByText(`Opened in: ${app}`, { exact: true })).toBeVisible();
    });
  });
}

test('a picker that gives no file back leaves a trace', async ({ page }) => {
  await page.goto('trial/');

  const picker = page.waitForEvent('filechooser');
  await page.getByLabel('Choose any file').click();
  await picker;

  await expect(page.getByText('Opening the picker for any file')).toBeVisible();
});

test('if the app does not start, the page says so, with the browser and the reason', async ({
  page,
}) => {
  await page.route('**/TrialPage*', (route) => route.abort());
  await page.goto('trial/');

  const note = page.getByText('the app did not start in this browser');
  await expect(note).toContainText(await page.evaluate(() => navigator.userAgent));
  await expect(note).toContainText('Error');
});

test('a link that cannot be copied is reported', async ({ page }) => {
  await page.addInitScript(() => {
    const clipboard = {
      writeText: () => Promise.reject(new DOMException('No', 'NotAllowedError')),
    };
    Object.defineProperty(Navigator.prototype, 'clipboard', { value: clipboard });
  });
  await page.goto('trial/');

  await page.getByRole('button', { name: 'Copy the link' }).click();

  await expect(page.getByText('Copying failed: NotAllowedError: No')).toBeVisible();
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

  const { name, bytes } = await downloadFrom(
    page.getByRole('link', { name: "Get an invented member's file" }),
  );

  expect(name).toBe('invented-member.csv');
  expect(bytes.toString().trim().split('\n')).toHaveLength(86);
});
