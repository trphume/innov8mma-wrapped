import { buffer } from 'node:stream/consumers';
import type { Locator } from '@playwright/test';

/** Clicks it, and returns the file that the browser saves because of that. */
export async function downloadFrom(link: Locator): Promise<{ name: string; bytes: Buffer }> {
  const downloading = link.page().waitForEvent('download');
  await link.click();
  const download = await downloading;
  return {
    name: download.suggestedFilename(),
    bytes: await buffer(await download.createReadStream()),
  };
}
