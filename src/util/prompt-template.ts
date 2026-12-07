/** Jinja-style variable interpolation. Values are text, never evaluated as code. */
const variablePattern = () => /{{\s*([a-zA-Z_][\w]*(?:\.[a-zA-Z_][\w]*)*)\s*}}/g;

export const promptVariables = (source: string): string[] => [
  ...new Set([...source.matchAll(variablePattern())].map((match) => match[1]!)),
];

export const fillPrompt = (source: string, values: Record<string, string>): string =>
  source.replace(variablePattern(), (original, name: string) =>
    Object.hasOwn(values, name) ? values[name]! : original,
  );

export function roman(value: number): string {
  let result = "";
  for (const [n, symbol] of [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ] as const) {
    while (value >= n) {
      result += symbol;
      value -= n;
    }
  }
  return result;
}
