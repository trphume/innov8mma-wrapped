import { COLOURS } from '../drawings/colours';
import { UnfinishedFighter } from '../drawings/UnfinishedFighter';

const KANIT = {
  fontFamily: 'var(--font-kanit)',
  fontWeight: 900,
  fontStyle: 'italic',
  fill: COLOURS.ink,
};
const NOTO_SANS_THAI = {
  fontFamily: 'var(--font-noto-sans-thai)',
  fontWeight: 700,
  fill: COLOURS.ink,
};

/** All that can go wrong in a saved picture: the Fighter, a number, and both fonts in two scripts. */
export function TrialPicture({ rowCount }: { rowCount: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
      <rect width="1080" height="1920" fill={COLOURS.peach} />
      <g transform="translate(180 600) scale(1.5)">
        <UnfinishedFighter choices={{}} moment={0} />
      </g>
      <text {...KANIT} x="80" y="190" fontSize="88">
        ทั้งหมดในไฟล์นี้
      </text>
      <text {...KANIT} x="70" y="480" fontSize="320">
        {rowCount}
      </text>
      <text {...KANIT} x="80" y="590" fontSize="88">
        rows in this file
      </text>
      <text {...NOTO_SANS_THAI} x="80" y="1795" fontSize="44">
        Unofficial INNOV8 MMA wrapped
      </text>
      <text {...NOTO_SANS_THAI} x="80" y="1860" fontSize="44">
        สรุปปีแบบไม่เป็นทางการ
      </text>
    </svg>
  );
}
