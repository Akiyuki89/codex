import { describe, expect, it } from "vitest";
import { practices, stages } from "./stages";
import { readText } from "./texts";

describe("matriz por estágio", () => {
  it("a tabela do artigo tem as mesmas recomendações da demonstração", () => {
    const rows = readText("da-startup-a-grande-empresa")
      .split("\n")
      .filter((line) => line.startsWith("| "))
      .map((line) => line.slice(2, -2).replace(/\[([^\]]+)\]\([^)]+\)/, "$1").split(" | "));
    expect(rows[0].slice(1)).toEqual(stages.map(({ name }) => name));
    expect(rows.slice(2).map(([name, ...cells]) => ({ name, advice: cells.map((cell) => cell.toLowerCase()) }))).toEqual(practices);
  });
});
