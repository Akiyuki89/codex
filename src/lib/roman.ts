const symbols = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
] as const;

/** Números romanos até 39, o bastante para os módulos. */
export function toRoman(number: number): string {
  let rest = number;
  let roman = "";
  for (const [value, symbol] of symbols) {
    while (rest >= value) {
      roman += symbol;
      rest -= value;
    }
  }
  return roman;
}
