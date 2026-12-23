/** A piece of a text line: plain, bold (`**x**`), hint (`_x_`), or the aether symbol `Æ`. */
export interface TextSpan {
  readonly text: string;
  readonly style: 'plain' | 'bold' | 'hint' | 'aether';
}

export type TextBlock =
  | { readonly kind: 'line'; readonly spans: readonly TextSpan[] }
  | { readonly kind: 'or' }
  | { readonly kind: 'rule' };

const AETHER = 'Æ';
const SPAN = /\*\*(.+?)\*\*|_(.+?)_/g;

/** Splits the aether symbols out of a span, so they can be drawn as icons. */
function splitAether(span: TextSpan): TextSpan[] {
  return span.text
    .split(/(Æ)/)
    .filter((part) => part.length > 0)
    .map((part) => (part === AETHER ? { text: part, style: 'aether' } : { ...span, text: part }));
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
      // An amount stays on the same line as its aether symbol: "2 Æ" never wraps between the two.
      return { kind: 'line', spans: parseSpans(line.replace(/(\d|X) Æ/g, `$1\u00A0${AETHER}`)) };
    });
}
