import {
  copyFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { comparePictures } from './compare-pictures';

// Every drawing once, compared with the picture of it that the owner approved, in e2e/approved. Only
// `pnpm approve:drawings` makes new ones. This runs with playwright.drawings.config.ts, in a container.

const APPROVED = 'e2e/approved';

/** A drawing, and the invented member it is drawn for. */
const DRAWINGS = [
  { drawing: 'unfinished-fighter', member: 'gi-after-work' },
  { drawing: 'unfinished-fighter-blinking', member: 'gi-after-work' },
];

for (const { drawing, member } of DRAWINGS) {
  test(`${drawing} looks as approved`, async ({ page }, testInfo) => {
    await page.goto(`gallery/${drawing}/${member}/`);
    const picture = await page.locator('svg').screenshot({ scale: 'device' });

    const approvedFile = path.join(APPROVED, `${drawing}.png`);
    if (testInfo.config.updateSnapshots !== 'none') {
      writeFileSync(approvedFile, picture);
      return;
    }

    // What is left in the output folder is what has to be looked at. GitHub shows it on the pull request.
    const changedFile = testInfo.outputPath(`${drawing}.png`);
    if (!existsSync(approvedFile)) {
      writeFileSync(changedFile, picture);
      throw new Error(`${drawing} has no approved picture yet`);
    }
    const approved = readFileSync(approvedFile);
    if (approved.equals(picture)) return;
    const comparison = await comparePictures(page, approved, picture);
    if (comparison.different > 0) writeFileSync(changedFile, comparison.picture);
    expect(comparison.different, `Pixels that changed. Look at ${changedFile}`).toBe(0);
  });
}

test('every approved picture belongs to a drawing', () => {
  const testInfo = test.info();
  const names = new Set(DRAWINGS.map(({ drawing }) => `${drawing}.png`));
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
