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
export function browserFacts(): { name: string; value: string }[] {
  const app = APPS.find(({ mark }) => mark.test(navigator.userAgent));
  return [
    { name: 'Opened in', value: app?.name ?? 'A browser, or an app that does not say so' },
    { name: 'Can share', value: yesOrNo('share' in navigator) },
    { name: 'Can share a picture', value: yesOrNo(canSharePicture()) },
    { name: 'Can download', value: yesOrNo('download' in HTMLAnchorElement.prototype) },
    { name: 'Can copy', value: yesOrNo('clipboard' in navigator) },
    {
      name: 'Screen',
      value: `${window.innerWidth} by ${window.innerHeight}, enlarged ${window.devicePixelRatio} times`,
    },
    { name: 'Browser', value: navigator.userAgent },
    { name: 'Commit', value: RELEASE },
  ];
}
