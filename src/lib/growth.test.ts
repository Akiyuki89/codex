import { describe, expect, it } from "vitest";
import { MAX_N, MIN_N, clampN, growthFunctions, nAtPosition, sampleN, xPosition, yPosition } from "./growth";

const valuesAt = (n: number) => growthFunctions.map((fn) => fn.evaluate(n));

describe("funções de crescimento", () => {
  it("vale 1, 4, 16, 64 e 256 para n = 16", () => {
    expect(valuesAt(16)).toEqual([1, 4, 16, 64, 256]);
  });

  it("cobre os extremos do domínio", () => {
    expect(valuesAt(MIN_N)).toEqual([1, 1, 2, 2, 4]);
    expect(valuesAt(MAX_N)).toEqual([1, 10, 1024, 10240, 1048576]);
  });

  it("amostra de 2 a 1024 em ordem crescente", () => {
    const samples = sampleN();
    expect(samples[0]).toBe(2);
    expect(samples.at(-1)).toBe(1024);
    expect(samples).toEqual([...new Set(samples)].sort((a, b) => a - b));
  });
});

describe("posição no gráfico", () => {
  const area = { left: 40, top: 10, width: 500, height: 200 };

  it("usa escala vertical logarítmica com 1 na base", () => {
    expect(yPosition(1, area)).toBe(210);
    const decade = yPosition(1, area) - yPosition(10, area);
    expect(yPosition(1000, area) - yPosition(10000, area)).toBeCloseTo(decade);
    expect(yPosition(MAX_N ** 2, area)).toBeGreaterThan(area.top);
  });

  it("converte entre n e posição horizontal", () => {
    expect(nAtPosition(xPosition(300, area), area)).toBe(300);
    expect(nAtPosition(-50, area)).toBe(MIN_N);
    expect(clampN(Number.NaN)).toBe(MIN_N);
  });
});
