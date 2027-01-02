import { describe, expect, it } from "vitest";
import { parseSteps } from "./worked-steps";

describe("blocos conta", () => {
  it("separa o título, a fórmula e o motivo de cada passo", () => {
    expect(parseSteps("De onde vem\n(uv)' = u'v + uv' | regra do produto\n\nuv = 1 | some os dois lados")).toEqual({
      title: "De onde vem",
      steps: [
        { formula: "(uv)' = u'v + uv'", reason: "regra do produto" },
        { formula: "uv = 1", reason: "some os dois lados" },
      ],
    });
  });

  it("recusa um passo sem motivo", () => {
    expect(() => parseSteps("Conta\nx = 1 | dado\nx = 2")).toThrow("Passo sem motivo");
  });

  it("recusa uma conta de um passo só", () => {
    expect(() => parseSteps("Conta\nx = 1 | dado")).toThrow("menos de dois passos");
  });
});
