/**
 * Every colour of every drawing. A drawing never takes one from the styles of the page, because a
 * saved picture cannot see those.
 */
export const COLOURS = {
  ink: '#0D0D0D',
  peach: '#F7D2BE',
  /** The Fighter before the member has given it anything. Each shade belongs to the colour above it. */
  unfinishedFighter: {
    outline: '#3F7484',
    fur: '#FFFFFF',
    furShade: '#E2E8F5',
    patch: '#E2E8F5',
    patchShade: '#CFD8EB',
    innerEar: '#E2E8F5',
    white: '#FFFFFF',
    whiteShade: '#D9E1F2',
  },
};
