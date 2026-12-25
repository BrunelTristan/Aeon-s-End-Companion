/** Lines that no longer matter once a power has no token left. */
const TOO_LATE = /^\{(?:discard|immediately)\}/;

/** What to resolve on a power without any token left: its effect, and the rules that still apply. */
export const triggeredPowerText = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !TOO_LATE.test(line))
    .map((line) => line.replace(/^\{power\} /, ''))
    .join('\n');
