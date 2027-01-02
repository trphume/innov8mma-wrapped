import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { sideBySide } from './side-by-side';

// Every drawing once, compared with the picture of it that the owner approved, in e2e/approved. Only
// `pnpm approve:drawings` makes new ones. This runs with playwright.drawings.config.ts, in a container.

/** A drawing, and the invented member it is drawn for. */
const DRAWINGS = [
  { drawing: 'unfinished-fighter', member: 'gi-after-work' },
  { drawing: 'unfinished-fighter-blinking', member: 'gi-after-work' },
];

for (const { drawing, member } of DRAWINGS) {
  test(`${drawing} looks as approved`, async ({ page }, testInfo) => {
    await page.goto(`gallery/${drawing}/${member}/`);
    const picture = await page.locator('svg').screenshot({ scale: 'device' });

    const approvedFile = testInfo.snapshotPath(`${drawing}.png`);
    if (testInfo.config.updateSnapshots !== 'none') {
      mkdirSync(path.dirname(approvedFile), { recursive: true });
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
    const comparison = await sideBySide(page, approved, picture);
    if (comparison.different > 0) writeFileSync(changedFile, comparison.picture);
    expect(comparison.different, `Pixels that changed. Look at ${changedFile}`).toBe(0);
  });
}

test('the gallery has these drawings, each for every invented member', async ({ page }) => {
  const members = readdirSync('data/personas', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((folder) => folder.name);

  await page.goto('gallery/');

  const links = await page
    .getByRole('link')
    .evaluateAll((all) => all.map((link) => link.getAttribute('href')));
  const expected = DRAWINGS.flatMap(({ drawing }) =>
    members.map((member) => `/p/innov8mma-wrapped/gallery/${drawing}/${member}/`),
  );
  expect(new Set(links)).toEqual(new Set(expected));
});
