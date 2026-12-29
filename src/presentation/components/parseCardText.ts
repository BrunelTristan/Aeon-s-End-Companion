/**
 * A piece of a text line: plain, bold (`**x**`), hint (`_x_`), or the aether symbol `Æ` with its
 * amount and the punctuation that follows, as in "2 Æ.", which must stay on one line.
 */
export interface TextSpan {
  readonly text: string;
  readonly style: 'plain' | 'bold' | 'hint' | 'aether';
}

export type TextBlock =
  | { readonly kind: 'line'; readonly spans: readonly TextSpan[] }
  | { readonly kind: 'or' }
  | { readonly kind: 'rule' };

const AETHER = /((?:\b(?:\d+|X) )?Æ[.,;:)。、）]*)/;
const SPAN = /\*\*(.+?)\*\*|_(.+?)_/g;

/** Splits the aether symbols out of a span, so they can be drawn as icons. */
function splitAether(span: TextSpan): TextSpan[] {
  return span.text
    .split(AETHER)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, style: part.includes('Æ') ? 'aether' : span.style }));
}

function parseSpans(line: string): TextSpan[] {
  const spans: TextSpan[] = [];
  let last = 0;
  for (const match of line.matchAll(SPAN)) {
    if (match.index > last) spans.push({ text: line.slice(last, match.index), style: 'plain' });
    const [, bold, hint] = match;
    spans.push(
      bold !== undefined ? { text: bold, style: 'bold' } : { text: hint ?? '', style: 'hint' },
    );
    last = match.index + match[0].length;
  }
  if (last < line.length) spans.push({ text: line.slice(last), style: 'plain' });
  return spans.flatMap(splitAether);
}

/** Reads the card text markup described in domain/catalog/SupplyCard.ts. */
export function parseCardText(text: string): TextBlock[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line): TextBlock => {
      if (line === '{or}') return { kind: 'or' };
      if (line === '{hr}') return { kind: 'rule' };
      return { kind: 'line', spans: parseSpans(line) };
    });
}
