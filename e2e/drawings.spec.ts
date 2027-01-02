import { copyFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { APPROVED, expectApproved, SAVED_PICTURES } from './approved';

// Every drawing once, compared with the picture of it that the owner approved. This runs with
// playwright.drawings.config.ts, in a container.

/** A drawing, and the invented member it is drawn for. */
const DRAWINGS = [
  { drawing: 'unfinished-fighter', member: 'gi-after-work' },
  { drawing: 'unfinished-fighter-blinking', member: 'gi-after-work' },
];

for (const { drawing, member } of DRAWINGS) {
  test(`${drawing} looks as approved`, async ({ page }) => {
    await page.goto(`gallery/${drawing}/${member}/`);

    await expectApproved(page, drawing, await page.locator('svg').screenshot({ scale: 'device' }));
  });
}

test('every approved picture belongs to a drawing or a saved picture', () => {
  const testInfo = test.info();
  const pictures = [...DRAWINGS.map(({ drawing }) => drawing), ...SAVED_PICTURES];
  const names = new Set(pictures.map((name) => `${name}.png`));
  const left = readdirSync(APPROVED).filter((file) => !names.has(file));
  if (testInfo.config.updateSnapshots !== 'none') {
    for (const file of left) rmSync(path.join(APPROVED, file));
    return;
  }
  for (const file of left) copyFileSync(path.join(APPROVED, file), testInfo.outputPath(file));

  expect(left).toEqual([]);
});

test('the gallery has these drawings, each for every invented member', async ({
  page,
  baseURL,
}) => {
  const members = readdirSync('data/personas', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((folder) => folder.name);

  await page.goto('gallery/');

  const links = await page
    .getByRole('link')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href') ?? ''));
  const expected = DRAWINGS.flatMap(({ drawing }) =>
    members.map((member) => `${baseURL}gallery/${drawing}/${member}/`),
  );
  expect(new Set(links.map((link) => new URL(link, baseURL).href))).toEqual(new Set(expected));
});
