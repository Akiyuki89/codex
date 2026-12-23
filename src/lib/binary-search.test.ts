import { describe, expect, it } from "vitest";
import { demoList, middleIndex, traceBinarySearch } from "./binary-search";

describe("traceBinarySearch", () => {
  it("encontra todos os valores presentes", () => {
    demoList.forEach((value, index) => {
      const { steps, result } = traceBinarySearch(demoList, value);
      expect(result).toBe(index);
      expect(steps.at(-1)?.comparison).toBe("found");
    });
  });

  it.each([-1, 1, 40, 57, 100])("devolve -1 para o alvo ausente %i", (target) => {
    const { steps, result } = traceBinarySearch(demoList, target);
    expect(result).toBe(-1);
    expect(steps.every((step) => step.comparison !== "found")).toBe(true);
  });

  it("percorre os índices descritos no artigo ao procurar 40", () => {
    const { steps } = traceBinarySearch(demoList, 40);
    expect(steps.map((step) => step.middle)).toEqual([5, 8, 6, 7]);
  });

  it("trata listas vazias e de um elemento", () => {
    expect(traceBinarySearch([], 1)).toEqual({ steps: [], result: -1 });
    expect(traceBinarySearch([7], 7).result).toBe(0);
    expect(traceBinarySearch([7], 8).result).toBe(-1);
  });

  it("arredonda o meio para baixo", () => {
    expect(middleIndex(3, 4)).toBe(3);
    expect(middleIndex(6, 10)).toBe(8);
  });
});
