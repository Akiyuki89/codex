import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pages = globSync("src/app/**/{page,not-found}.tsx");
const shell = globSync("src/components/**/*.tsx");

describe("lugar da página", () => {
  it.each(pages)("%s conta ao menu e à trilha onde fica", (file) => {
    expect(readFileSync(file, "utf8")).toContain("<PagePlace path=");
  });

  it.each(shell.filter((file) => readFileSync(file, "utf8").startsWith('"use client"')))(
    "%s não leva a árvore completa para o navegador",
    (file) => {
      expect(readFileSync(file, "utf8")).not.toMatch(/import (?!type).*(navigation\.generated|content\/navigation"|content\/catalog")/);
    },
  );
});
