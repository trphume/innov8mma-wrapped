import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, type Page, test } from '@playwright/test';
import { comparePictures } from './compare-pictures';

/** Holds the pictures that the owner approved. Only `pnpm approve:drawings` makes new ones. */
export const APPROVED = 'e2e/approved';

/**
 * Pictures that the app itself makes for a member, by the name of their approved ones. Every browser
 * engine draws them a little differently, so each has its own.
 */
export const SAVED_PICTURES = ['trial-picture-chromium', 'trial-picture-webkit'];

/**
 * Fails if one pixel is not the same as in the approved picture. It may leave the page empty.
 *
 * What is left in the output folder is what has to be looked at. GitHub shows it on the pull request.
 */
export async function expectApproved(page: Page, name: string, picture: Buffer): Promise<void> {
  const testInfo = test.info();
  const approvedFile = path.join(APPROVED, `${name}.png`);
  if (testInfo.config.updateSnapshots !== 'none') {
    writeFileSync(approvedFile, picture);
    return;
  }

  const changedFile = testInfo.outputPath(`${name}.png`);
  if (!existsSync(approvedFile)) {
    writeFileSync(changedFile, picture);
    throw new Error(`${name} has no approved picture yet`);
  }
  const approved = readFileSync(approvedFile);
  if (approved.equals(picture)) return;
  const comparison = await comparePictures(page, approved, picture);
  if (comparison.different > 0) writeFileSync(changedFile, comparison.picture);
  expect(comparison.different, `Pixels that changed. Look at ${changedFile}`).toBe(0);
}
