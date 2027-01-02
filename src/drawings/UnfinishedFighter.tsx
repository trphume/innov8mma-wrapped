import { useId } from 'react';
import { COLOURS } from './colours';
import type { Scene } from './drawing';

const { outline, fur, furShade, patch, patchShade, innerEar, white, whiteShade } =
  COLOURS.unfinishedFighter;

const LINE_WIDTH = 5.5;
// The head is drawn larger than it appears, so its lines start out thicker.
const HEAD_SCALE = 0.78;
const HEAD_LINE_WIDTH = LINE_WIDTH / HEAD_SCALE;
const FIST_SCALE = 0.8;

const HEAD =
  'M112 208C108 148 154 108 241 108C328 108 372 148 370 208C371 228 379 240 385 256C391 274 380 291 360 301C334 319 294 327 241 327C188 327 148 319 122 301C102 291 91 274 97 256C103 240 111 228 112 208Z';
const FIST =
  'M-38 6C-44 -14 -38 -32 -22 -36C-12 -43 12 -43 22 -36C38 -32 44 -14 38 6C34 30 20 38 0 38C-20 38 -34 30 -38 6Z';
const FOOT =
  'M-44 22C-52 -8 -32 -30 0 -30C26 -30 36 -10 36 22C36 29 31 32 24 32L-33 32C-40 32 -44 29 -44 22Z';

/** A line in the colour of the outline. */
function Line({ d, width = LINE_WIDTH }: { d: string; width?: number }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={outline}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

type ShapeProps = {
  d: string;
  fill: string;
  shade: string;
  /** How far the light pushes the fill off its shade. */
  light: [x: number, y: number];
  lineWidth?: number;
};

/** A closed shape in one colour, with its shade along one side and an outline. */
function Shape({ d, fill, shade, light: [x, y], lineWidth }: ShapeProps) {
  const inside = useId();
  return (
    <>
      <clipPath id={inside}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={shade} />
      <g clipPath={`url(#${inside})`}>
        <path d={d} fill={fill} transform={`translate(${x} ${y})`} />
      </g>
      <Line d={d} {...(lineWidth && { width: lineWidth })} />
    </>
  );
}

/** An arm, a leg or the tail: a thick line of fur with round ends. */
function Limb({ d, width }: { d: string; width: number }) {
  const layer = { d, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <>
      <path {...layer} stroke={outline} strokeWidth={width + LINE_WIDTH} />
      <path {...layer} stroke={furShade} strokeWidth={width - LINE_WIDTH} />
      <path
        {...layer}
        stroke={fur}
        strokeWidth={width - LINE_WIDTH - 9}
        transform="translate(-4.5 0)"
      />
    </>
  );
}

function Foot({ x, side }: { x: number; side: 1 | -1 }) {
  return (
    <g transform={`translate(${x} 716) scale(${side} 1)`}>
      <Shape d={FOOT} fill={white} shade={whiteShade} light={[-8 * side, -6]} />
      <Line d="M-22 31L-22 14M-1 31L-1 14" />
    </g>
  );
}

function Fist({ x, y, turn }: { x: number; y: number; turn: number }) {
  const lineWidth = LINE_WIDTH / FIST_SCALE;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${FIST_SCALE})`}>
      <Shape d={FIST} fill={white} shade={whiteShade} light={[-7, -6]} lineWidth={lineWidth} />
      <Line d="M-13 -37L-13 -10M13 -37L13 -10" width={lineWidth} />
    </g>
  );
}

/** How far the eyes are shut, from 0 to 1. They blink every six seconds. */
function shutAt(moment: number): number {
  const sinceLastBlink = (moment - 2.4) % 6;
  return Math.max(0, 1 - Math.abs(sinceLastBlink - 5.88) / 0.12);
}

type EyeProps = {
  x: number;
  /** Where the lid ends on the left and on the right. The slope is what makes the look so stern. */
  left: number;
  right: number;
  lid: string;
  shut: number;
};

function Eye({ x, left, right, lid, shut }: EyeProps) {
  const inside = useId();
  const [start, end] = [x - 32, x + 32];
  return (
    <>
      <clipPath id={inside}>
        <ellipse cx={x} cy="204" rx="25" ry="23" />
      </clipPath>
      <g clipPath={`url(#${inside})`}>
        <path d={`M${start} ${left}L${end} ${right}V234H${start}Z`} fill={white} />
        <circle cx={x} cy="207" r="15.5" fill={outline} />
        <circle cx={x + 6} cy="203" r="4" fill={white} />
        <path
          d={`M${start} 170H${end}V${right}L${start} ${left}Z`}
          fill={lid}
          transform={`translate(0 178) scale(1 ${1 + 0.9 * shut}) translate(0 -178)`}
        />
      </g>
      <Line d={`M${x - 26} ${left + 1}L${x + 26} ${right - 1}`} width={HEAD_LINE_WIDTH * 1.15} />
    </>
  );
}

function Head({ shut }: { shut: number }) {
  const inside = useId();
  return (
    <g transform={`translate(52 44) scale(${HEAD_SCALE})`}>
      <Shape
        d="M116 192C104 134 95 76 103 30C105 12 121 10 133 21C146 34 157 47 166 62L156 79L181 84C197 104 206 118 210 134Z"
        fill={fur}
        shade={furShade}
        light={[-9, 0]}
        lineWidth={HEAD_LINE_WIDTH}
      />
      <path
        d="M133 160C126 122 120 84 123 50C136 62 143 73 149 82L147 92L170 98C180 110 187 120 191 130Z"
        fill={innerEar}
      />
      <Shape d={HEAD} fill={fur} shade={furShade} light={[-14, -9]} lineWidth={HEAD_LINE_WIDTH} />
      <clipPath id={inside}>
        <path d={HEAD} />
      </clipPath>
      <g clipPath={`url(#${inside})`}>
        <path
          d="M284 100C262 140 246 190 256 222C266 256 304 268 336 260C366 250 384 236 396 200L380 90Z"
          fill={patch}
        />
        <path
          d="M241 236C300 234 342 254 342 286C342 330 300 340 241 340C182 340 142 330 142 286C142 254 182 234 241 236Z"
          fill={white}
        />
      </g>
      <Line d={HEAD} width={HEAD_LINE_WIDTH} />
      <Eye x={182} left={193} right={202} lid={fur} shut={shut} />
      <Eye x={300} left={202} right={193} lid={patch} shut={shut} />
      <ellipse cx="178" cy="157" rx="15" ry="8.5" fill={patch} transform="rotate(10 178 157)" />
      <ellipse cx="302" cy="157" rx="15" ry="8.5" fill={fur} transform="rotate(-10 302 157)" />
      <Line
        d="M241 262L241 286M215 289C225 290 233 290 241 288C251 290 262 289 271 283"
        width={HEAD_LINE_WIDTH * 0.95}
      />
      <path
        d="M211 246C210 231 226 227 241 227C256 227 272 231 271 246C271 259 254 269 241 269C228 269 211 259 211 246Z"
        fill={outline}
      />
      <path
        d="M227 240C231 237 236 236 241 236"
        fill="none"
        stroke={white}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Shape
        d="M288 122C286 84 320 58 360 68C398 78 426 120 434 168C438 192 418 204 402 192C366 166 320 156 288 122Z"
        fill={patch}
        shade={patchShade}
        light={[-6, -10]}
        lineWidth={HEAD_LINE_WIDTH}
      />
    </g>
  );
}

/**
 * The Fighter with hands on hips, still white. It is the same for every member, because nothing of
 * their result or choices is on it yet.
 */
export function UnfinishedFighter({ moment }: Scene) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="760" viewBox="0 0 480 760">
      <rect width="480" height="760" fill={COLOURS.peach} />
      <Limb d="M300 520C360 560 404 556 408 512C411 484 398 466 380 460" width={24} />
      <Limb d="M208 500L186 690" width={60} />
      <Limb d="M272 500L294 690" width={60} />
      <Foot x={180} side={1} />
      <Foot x={300} side={-1} />
      <Limb d="M172 338L92 424L160 488" width={48} />
      <Limb d="M308 338L388 424L320 488" width={48} />
      <Shape
        d="M194 292C170 302 146 310 138 338C134 366 156 424 170 470C192 486 288 486 310 470C324 424 346 366 342 338C334 310 310 302 286 292Z"
        fill={fur}
        shade={furShade}
        light={[-11, -5]}
      />
      <path
        d="M206 306C186 336 182 392 190 440C196 466 216 474 240 474C264 474 284 466 290 440C298 392 294 336 274 306C256 318 224 318 206 306Z"
        fill={white}
      />
      <Shape
        d="M166 462C210 474 270 474 314 462L328 578C314 587 272 589 250 584L240 540L230 584C208 589 166 587 152 578Z"
        fill={white}
        shade={whiteShade}
        light={[-11, -5]}
      />
      <path
        d="M164 452C210 464 270 464 316 452L318 480C270 492 210 492 162 480Z"
        fill={white}
        stroke={outline}
        strokeWidth={LINE_WIDTH}
        strokeLinejoin="round"
      />
      <Head shut={shutAt(moment)} />
      <Fist x={178} y={496} turn={118} />
      <Fist x={302} y={496} turn={-118} />
    </svg>
  );
}
