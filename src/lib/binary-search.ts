/**
 * Regra única de escolha do meio, usada pela animação e repetida nos exemplos
 * de código: esquerda + piso((direita - esquerda) / 2).
 */
export function middleIndex(left: number, right: number): number {
  return left + Math.floor((right - left) / 2);
}

export type Comparison = "found" | "discard-left" | "discard-right";

export interface SearchStep {
  left: number;
  right: number;
  middle: number;
  value: number;
  comparison: Comparison;
}

export interface SearchTrace {
  steps: SearchStep[];
  /** Índice do alvo ou -1 quando ele não está na lista. */
  result: number;
}

export function traceBinarySearch(
  sorted: readonly number[],
  target: number,
): SearchTrace {
  const steps: SearchStep[] = [];
  let left = 0;
  let right = sorted.length - 1;

  while (left <= right) {
    const middle = middleIndex(left, right);
    const value = sorted[middle];

    if (value === target) {
      steps.push({ left, right, middle, value, comparison: "found" });
      return { steps, result: middle };
    }
    if (value < target) {
      steps.push({ left, right, middle, value, comparison: "discard-left" });
      left = middle + 1;
    } else {
      steps.push({ left, right, middle, value, comparison: "discard-right" });
      right = middle - 1;
    }
  }

  return { steps, result: -1 };
}

/** Lista usada na demonstração e nos exemplos do artigo. */
export const demoList: readonly number[] = [2, 5, 8, 12, 16, 23, 38, 42, 56, 72, 91];
