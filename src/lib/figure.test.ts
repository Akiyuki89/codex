import { describe, expect, it } from "vitest";
import { renderFormula, splitFormula } from "@/components/article/formula";
import { allConcepts } from "@/content/catalog";
import { readText } from "@/content/texts";
import { axisMarks, drawShape, evaluate, figureWidth, fillText, parseExpression, parseFigure, type Figure, type Scope } from "./figure";

const texts = allConcepts.filter((concept) => concept.track === "matematica" && "authored" in concept).map(({ slug }) => [slug, readText(slug)] as const);

describe("contas das figuras", () => {
  it.each([
    ["2+3*4", 14],
    ["-2^2", -4],
    ["2^-1", 0.5],
    ["2^3^2", 512],
    ["10-3-2", 5],
    ["(1+2)*x", 9],
    ["raiz(16)+abs(-3)", 7],
    ["resto(-1,5)", 4],
    ["sen(pi/2)", 1],
    ["fat(4)", 24],
    ["soma(1/2^k,0,x)", 1.875],
    ["gama(5)", 24],
    ["gama(1/2)^2", Math.PI],
    ["normal(0)", 0.5],
    ["normal(-1.96)", 0.025],
  ])("%s", (source, result) => expect(evaluate(parseExpression(source), { x: 3 })).toBeCloseTo(result));

  it.each(["2+", "2**3", "(1", "raíz(4)", "beta(2)", ""])("recusa %j", (source) => expect(() => parseExpression(source)).toThrow());

  it("escreve os números com vírgula e junta os sinais", () => {
    expect(fillText("y = {a}x + {b}", { a: 1.5, b: -2 })).toBe("y = 1,5x − 2");
    expect(axisMarks([-Math.PI, Math.PI], Math.PI / 2, true).map(({ text }) => text)).toEqual(["−π", "−π/2", "π/2", "π"]);
  });
});

it("desenha séries, campos, níveis e superfícies", () => {
  const figure = parseFigure("titulo: t\nplano: -2 2 -2 2\npontos verde: 1/k 1 2\nretangulos verde: x^2 0 1 4 1\nnivel lilas: x^2+y^2 1\ncampo verde: -y x 1\ndirecoes neutro: x 1\nsuperficie verde: x*y -1 1 -1 1\neixos3: 1 1 1");
  const drawings = figure.frames[0].shapes.map((shape) => drawShape(figure, shape, {}));
  expect(drawings.map(({ path }) => path?.match(/M/g)?.length)).toEqual([2, 4, expect.any(Number), 48, 25, 256, 1, 1, 1]);
  expect(drawings.at(-1)?.label?.text).toBe("z");
});

/** Cada passo, e os controles no início e nas pontas. */
function scopesOf({ controls }: Figure): Scope[] {
  const at = (key: "min" | "max" | "start") => Object.fromEntries(controls.map((control) => [control.name, control[key]]));
  return controls.length ? [at("start"), at("min"), at("max")] : [{}];
}

it("divide a fórmula só fora das chaves", () => {
  expect(splitFormula("a = b \\quad\\Rightarrow\\quad \\frac{a \\to b}{2}")).toEqual(["a = b", "\\Rightarrow \\frac{a \\to b}{2}"]);
  expect(splitFormula("a = 1\\ \\quad b = 2")).toEqual(["a = 1", "b = 2"]);
  expect(splitFormula("A = \\begin{pmatrix} 1 & 2 \\end{pmatrix}, \\quad x = 3")).toEqual(["A = \\begin{pmatrix} 1 & 2 \\end{pmatrix},", "x = 3"]);
  expect(splitFormula("\\begin{aligned} a \\\\ \\Rightarrow b \\end{aligned}")).toHaveLength(1);
});

describe.each(texts)("%s", (_, text) => {
  it("tem fórmulas bem escritas", () => {
    const prose = text.replace(/^```[\s\S]*?^```/gm, "").replace(/^> ?/gm, "");
    const blocks = [...prose.matchAll(/^\$\$\n([\s\S]*?)\n\$\$$/gm)].map((match) => match[1]);
    const inline = [...prose.replace(/^\$\$\n[\s\S]*?\n\$\$$/gm, "").matchAll(/(?<!\\)\$([^$]+?)(?<!\\)\$/g)].map((match) => match[1]);
    blocks.flatMap(splitFormula).forEach((source) => expect(() => renderFormula(source, true), source).not.toThrow());
    inline.forEach((source) => expect(() => renderFormula(source), source).not.toThrow());
  });

  it("tem figuras com rótulos dentro do quadro e sem se cobrir", () => {
    for (const [, source] of text.matchAll(/^```figura\n([\s\S]*?)^```/gm)) {
      const figure = parseFigure(source);
      const scopes = scopesOf(figure);
      expect(new Set(figure.frames.map(({ caption }) => caption)).size, figure.title).toBe(figure.frames.length);
      figure.frames.forEach(({ caption, shapes }) =>
        scopes.forEach((scope, index) => {
          const where = `${figure.title}: ${caption} ${JSON.stringify(scope)}`;
          const drawings = shapes.map((shape) => drawShape(figure, shape, scope));
          drawings.forEach(({ path }) => expect(path ?? "", where).not.toContain("NaN"));
          // Nas pontas dos controles, um rótulo pode sair do quadro junto com o ponto.
          if (index) return;
          const boxes = drawings.flatMap(({ label }) => (label ? [{ ...label, half: label.text.length * 3.6 }] : []));
          boxes.forEach(({ text: name, at: [x, y], half }, position) => {
            expect(Math.min(x - half, figureWidth - x - half), `${where}: ${name} (lados)`).toBeGreaterThanOrEqual(-2);
            expect(Math.min(y - 7, figure.height - y - 7), `${where}: ${name} (altura)`).toBeGreaterThanOrEqual(0);
            boxes.slice(position + 1).forEach((other) => {
              const apart = Math.abs(x - other.at[0]) >= half + other.half || Math.abs(y - other.at[1]) >= 14;
              expect(apart, `${where}: “${name}” e “${other.text}”`).toBe(true);
            });
          });
        }),
      );
    }
  });
});
