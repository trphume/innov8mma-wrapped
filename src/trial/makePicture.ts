import type { ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

export type Font = {
  /** The CSS variable that drawings name the font by, such as `--font-kanit`. */
  variable: string;
  /** One file for each script. */
  files: { url: string; weight: string; style: string }[];
};

/** Draws it from nothing, so that it does not matter what is on the screen. */
function draw(drawing: ReactElement): Element {
  const holder = document.createElement('div');
  const root = createRoot(holder);
  flushSync(() => root.render(drawing));
  const svg = holder.firstElementChild?.cloneNode(true);
  root.unmount();
  if (!(svg instanceof SVGSVGElement)) throw new Error('The drawing is not an SVG');
  return svg;
}

async function readAsDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const file = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('loadend', () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error(`${url} cannot be read`));
    });
    reader.readAsDataURL(file);
  });
}

/** The styles that put a whole font into the picture, because a picture cannot load any file. */
async function embed({ variable, files }: Font): Promise<string> {
  // A name for each file, so that the browser takes every letter from the first file that has it.
  const names = files.map((_, i) => `"${variable}-${i}"`);
  const faces = await Promise.all(
    files.map(async ({ url, weight, style }, i) => {
      const source = `url(${await readAsDataUrl(url)}) format("woff2")`;
      return `@font-face{font-family:${names[i]};font-weight:${weight};font-style:${style};src:${source}}`;
    }),
  );
  return `${faces.join('')}svg{${variable}:${names.join(',')}}`;
}

/**
 * Turns a drawing into a PNG of the same size. Takes a moment, so it has to be done before the member
 * taps: phones only share for a few seconds after a tap.
 *
 * @param say hears about every step before it starts
 */
export async function makePicture(
  drawing: ReactElement,
  fonts: readonly Font[],
  say: (message: string) => void,
): Promise<File> {
  const svg = draw(drawing);
  const style = document.createElementNS(svg.namespaceURI, 'style');
  say('Loading the fonts');
  style.textContent = (await Promise.all(fonts.map(embed))).join('');
  svg.prepend(style);

  say('Drawing');
  const image = new Image();
  const text = new XMLSerializer().serializeToString(svg);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser cannot draw');
  context.drawImage(image, 0, 0);

  // Safari can say that the image is ready before the fonts in it are, and only the first time:
  // https://bugs.webkit.org/show_bug.cgi?id=219770. So everything is drawn twice.
  const first = canvas.toDataURL();
  await new Promise((resolve) => setTimeout(resolve, 500));
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0);
  say(`The fonts were ${canvas.toDataURL() === first ? 'there at once' : 'late'}`);

  say('Making the PNG');
  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!png) throw new Error('The browser made no PNG');
  return new File([png], 'innov8-wrapped.png', { type: 'image/png' });
}
