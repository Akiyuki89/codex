import { describe, expect, it } from "vitest";
import { classesOf, compileTailwind } from "./tailwind";

describe("exemplos de Tailwind", () => {
  it("separa as classes do HTML", () => {
    expect(classesOf(`<p class="p-4  md:p-8"><b class="font-bold">a</b></p>`)).toEqual(["p-4", "md:p-8", "font-bold"]);
  });

  it("gera só as classes usadas", async () => {
    const css = await compileTailwind(`<p class="p-4">a</p>`, "");
    expect(css).toContain(".p-4");
    expect(css).not.toContain(".p-8");
  });

  it("usa o tema escrito no exemplo", async () => {
    const css = await compileTailwind(`<p class="bg-marca">a</p>`, "@theme { --color-marca: #0b7a5b; }");
    expect(css).toContain("--color-marca: #0b7a5b");
  });
});
