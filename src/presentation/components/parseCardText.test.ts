import { describe, expect, it } from 'vitest';
import { parseCardText } from './parseCardText';

describe('parseCardText', () => {
  it('splits lines and reads bold and hint spans', () => {
    expect(parseCardText('**Cast:** Deal 3 damage.\nDraw a card _(once per turn)_')).toEqual([
      {
        kind: 'line',
        spans: [
          { text: 'Cast:', style: 'bold' },
          { text: ' Deal 3 damage.', style: 'plain' },
        ],
      },
      {
        kind: 'line',
        spans: [
          { text: 'Draw a card ', style: 'plain' },
          { text: '(once per turn)', style: 'hint' },
        ],
      },
    ]);
  });

  it('reads the aether symbol, keeping an amount on the same line as its symbol', () => {
    expect(parseCardText('Gain 2 Æ. Gain an Æ token.')).toEqual([
      {
        kind: 'line',
        spans: [
          { text: 'Gain 2\u00A0', style: 'plain' },
          { text: 'Æ', style: 'aether' },
          { text: '. Gain an ', style: 'plain' },
          { text: 'Æ', style: 'aether' },
          { text: ' token.', style: 'plain' },
        ],
      },
    ]);
  });

  it('reads the aether symbol inside bold and hint spans', () => {
    expect(parseCardText('**Gain 1 Æ**')).toEqual([
      {
        kind: 'line',
        spans: [
          { text: 'Gain 1\u00A0', style: 'bold' },
          { text: 'Æ', style: 'aether' },
        ],
      },
    ]);
  });

  it('reads dividers and skips empty lines', () => {
    expect(parseCardText('Draw a card.\n\n{or}\nFocus a breach.\n{hr}')).toEqual([
      { kind: 'line', spans: [{ text: 'Draw a card.', style: 'plain' }] },
      { kind: 'or' },
      { kind: 'line', spans: [{ text: 'Focus a breach.', style: 'plain' }] },
      { kind: 'rule' },
    ]);
  });

  it('keeps a lone asterisk or underscore as text', () => {
    expect(parseCardText('Gain_ 2 * 3')).toEqual([
      { kind: 'line', spans: [{ text: 'Gain_ 2 * 3', style: 'plain' }] },
    ]);
  });
});
