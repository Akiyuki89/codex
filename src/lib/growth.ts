/** Funções representativas de ordens de crescimento. Não medem tempo real. */

export const MIN_N = 2;
export const MAX_N = 1024;

export type GrowthId =
  | "constant"
  | "logarithmic"
  | "linear"
  | "linearithmic"
  | "quadratic";

export interface GrowthFunction {
  id: GrowthId;
  notation: string;
  name: string;
  /** Variável CSS com a cor da série. */
  color: string;
  evaluate: (n: number) => number;
}

/** Ordenadas da que menos cresce para a que mais cresce. */
export const growthFunctions: readonly GrowthFunction[] = [
  {
    id: "constant",
    notation: "O(1)",
    name: "Constante",
    color: "var(--serie-constante)",
    evaluate: () => 1,
  },
  {
    id: "logarithmic",
    notation: "O(log n)",
    name: "Logarítmico",
    color: "var(--serie-logaritmica)",
    evaluate: (n) => Math.log2(n),
  },
  {
    id: "linear",
    notation: "O(n)",
    name: "Linear",
    color: "var(--serie-linear)",
    evaluate: (n) => n,
  },
  {
    id: "linearithmic",
    notation: "O(n log n)",
    name: "Linearítmico",
    color: "var(--serie-linearitmica)",
    evaluate: (n) => n * Math.log2(n),
  },
  {
    id: "quadratic",
    notation: "O(n²)",
    name: "Quadrático",
    color: "var(--serie-quadratica)",
    evaluate: (n) => n * n,
  },
];

export function clampN(n: number): number {
  if (!Number.isFinite(n)) return MIN_N;
  return Math.min(MAX_N, Math.max(MIN_N, Math.round(n)));
}

/** Amostras de n: densas no início, onde as curvas mudam mais depressa. */
export function sampleN(count = 48): number[] {
  const ratio = MAX_N / MIN_N;
  const samples = Array.from({ length: count }, (_, i) =>
    clampN(MIN_N * ratio ** (i / (count - 1))),
  );
  return [...new Set(samples)];
}

export interface PlotArea {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** O topo do eixo vertical é 10⁶·², pouco acima de 1024² (≈ 10⁶·⁰²). */
export const MAX_EXPONENT = 6.2;

export function xPosition(n: number, area: PlotArea): number {
  return area.left + ((n - MIN_N) / (MAX_N - MIN_N)) * area.width;
}

export function nAtPosition(x: number, area: PlotArea): number {
  return clampN(MIN_N + ((x - area.left) / area.width) * (MAX_N - MIN_N));
}

/** Eixo vertical logarítmico (base 10): 1 fica na linha de base. */
export function yPosition(value: number, area: PlotArea): number {
  return area.top + area.height * (1 - Math.log10(value) / MAX_EXPONENT);
}

export function curvePath(fn: GrowthFunction, area: PlotArea): string {
  return sampleN()
    .map((n, i) => {
      const x = xPosition(n, area).toFixed(1);
      const y = yPosition(fn.evaluate(n), area).toFixed(1);
      return `${i === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join("");
}
