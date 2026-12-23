/** Fills `{name}` placeholders, e.g. `format('Player {n}', { n: 2 })` gives "Player 2". */
export function format(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}
