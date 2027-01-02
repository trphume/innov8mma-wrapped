import { buffer } from 'node:stream/consumers';
import { expect, test } from '@playwright/test';
import { expectApproved, SAVED_PICTURES } from './approved';

// The pictures that a member can keep, saved as they would save them, in both browser engines. This
// runs with playwright.drawings.config.ts, in a container.

test('the picture of the trial page looks as approved', async ({ page, browserName }) => {
  const name = `trial-picture-${browserName}`;
  expect(SAVED_PICTURES).toContain(name);
  await page.goto('trial/');
  await page
    .getByLabel('Choose a CSV file')
    .setInputFiles('data/personas/gi-after-work/gi-after-work.csv');

  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save the picture' }).click();
  const download = await downloading;

  await expectApproved(page, name, await buffer(await download.createReadStream()));
});
