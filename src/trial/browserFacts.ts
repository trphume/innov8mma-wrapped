import { RELEASE } from 'astro:env/client';

/** Chat apps that open links in a browser of their own, and how that browser names itself. */
const APPS: { name: string; mark: RegExp }[] = [
  { name: 'LINE', mark: /\bLine\//i },
  { name: 'Instagram', mark: /\bInstagram\b/ },
  { name: 'Facebook', mark: /\bFB(?:AN|AV|_IAB)\b/ },
];

const yesOrNo = (can: boolean) => (can ? 'Yes' : 'No');

function canSharePicture(): boolean {
  const picture = new File(['x'], 'picture.png', { type: 'image/png' });
  return 'canShare' in navigator && navigator.canShare({ files: [picture] });
}

/** What the browser can and cannot do, so that a screenshot is enough to report a problem. */
export function browserFacts(): string[] {
  const app = APPS.find(({ mark }) => mark.test(navigator.userAgent));
  return [
    `Opened in: ${app?.name ?? 'A browser, or an app that does not say so'}`,
    `Can share: ${yesOrNo('share' in navigator)}`,
    `Can share a picture: ${yesOrNo(canSharePicture())}`,
    // The browser of an app can know these links and still do nothing with them.
    `Knows download links, which may still not work: ${yesOrNo('download' in HTMLAnchorElement.prototype)}`,
    `Can copy: ${yesOrNo('clipboard' in navigator)}`,
    `Screen: ${window.innerWidth} by ${window.innerHeight}, enlarged ${window.devicePixelRatio} times`,
    `Browser: ${navigator.userAgent}`,
    `Commit: ${RELEASE}`,
  ];
}
