import { describe, expect, it } from 'vitest';
import { en } from '@presentation/i18n/en';
import { fr } from '@presentation/i18n/fr';
import { withHeadings } from './withHeadings';

describe('withHeadings', () => {
  const text = '{immediately} Unleash.\n{discard} Spend 6 Æ.\n{power} Unleash twice.\n{or}\nLose.';

  it('writes the headings in the chosen language, with the tokens of the card', () => {
    expect(withHeadings(text, 2, en.cardHeading)).toBe(
      '**Immediately:** Unleash.\n**To Discard:** Spend 6 Æ.\n**Power 2:** Unleash twice.\n{or}\nLose.',
    );
    expect(withHeadings('{power} Déchaîné.', 3, fr.cardHeading)).toBe(
      '**Puissance 3 :** Déchaîné.',
    );
  });

  it('leaves the other texts as they are', () => {
    const minion = '**Persistent:** Unleash.';
    expect(withHeadings(minion, 0, en.cardHeading)).toBe(minion);
  });
});
