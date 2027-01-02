import type { Page } from '@playwright/test';

/**
 * Compares two pictures pixel by pixel, in the browser. Playwright's own comparison leaves out every
 * pixel that looks like the smooth edge of a line, and would miss a nose that moved a little.
 *
 * It leaves the page empty.
 *
 * @returns how many pixels differ, and one picture with the old one, the new one and the difference
 */
export async function comparePictures(page: Page, before: Buffer, after: Buffer) {
  await page.goto('about:blank');
  const { different, picture } = await page.evaluate(
    async (files) => {
      const [old, now] = await Promise.all(
        files.map(async (file) => createImageBitmap(await (await fetch(file)).blob())),
      );
      if (!old || !now) throw new Error('Two pictures are needed');
      const width = Math.max(old.width, now.width);
      const height = Math.max(old.height, now.height);

      const canvas = document.createElement('canvas');
      canvas.width = width * 3;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('The browser cannot draw');
      context.drawImage(old, 0, 0);
      context.drawImage(now, width, 0);
      // One number for each pixel.
      const pixelsFrom = (x: number) =>
        new Uint32Array(context.getImageData(x, 0, width, height).data.buffer);
      const oldPixels = pixelsFrom(0);
      const nowPixels = pixelsFrom(width);

      // The difference is a red mark on the faded new picture, large enough to see one pixel.
      context.fillStyle = 'white';
      context.fillRect(width * 2, 0, width, height);
      context.globalAlpha = 0.25;
      context.drawImage(now, width * 2, 0);
      context.globalAlpha = 1;
      context.beginPath();
      context.rect(width * 2, 0, width, height);
      context.clip();
      context.fillStyle = 'red';
      let count = 0;
      for (const [i, pixel] of oldPixels.entries()) {
        if (pixel === nowPixels[i]) continue;
        count++;
        context.fillRect(width * 2 + (i % width) - 2, Math.floor(i / width) - 2, 5, 5);
      }
      return { different: count, picture: canvas.toDataURL('image/png') };
    },
    [before, after].map((file) => `data:image/png;base64,${file.toString('base64')}`),
  );
  return { different, picture: Buffer.from(picture.replace(/^.*,/, ''), 'base64') };
}
