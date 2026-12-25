import { format } from '@presentation/i18n/format';
import type { Messages } from '@presentation/i18n/en';

const MARKER = /^\{(discard|immediately|power)\}/gm;

/** Replaces the markers of a nemesis card's text with the headings printed on the card. */
export const withHeadings = (
  text: string,
  tokens: number,
  headings: Messages['cardHeading'],
): string =>
  text.replace(
    MARKER,
    (_, marker: keyof Messages['cardHeading']) => `**${format(headings[marker], { n: tokens })}**`,
  );
