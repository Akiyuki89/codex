import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { concepts } from "@/content/catalog";
import { highlight } from "./highlight";

const styles = readFileSync("src/app/globals.css", "utf8");
const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

it("colore sem mudar o código, só com classes que têm cor", async () => {
  const samples = Object.values(concepts).flatMap((concept) => ("authored" in concept ? [] : concept.example.samples));
  for (const sample of samples) {
    const html = await highlight(sample);
    expect(plainText(html)).toBe(sample.code);
    for (const [, name] of html.matchAll(/<i class="([^"]+)">/g)) expect(styles).toMatch(new RegExp(`\\.${name}\\b(?!-)`));
  }
}, 20_000);

it("escapa o que poderia virar HTML", async () => {
  expect(await highlight({ language: "Texto", code: "<b>&</b>" })).toBe("&lt;b&gt;&amp;&lt;/b&gt;");
});

it("PromQL tem funções, rótulos e janelas coloridos", async () => {
  const html = await highlight({
    language: "PromQL",
    code: 'sum by (rota) (rate(http_requests_total{status=~"5.."}[5m])) > 0.05 # erros',
  });
  expect(html).toContain('<i class="c-function">sum </i><i class="c-keyword">by</i>');
  expect(html).toContain('<i class="c-function">rate</i>');
  expect(html).toContain('<i class="c-string-expression">"5.."</i>');
  expect(html).toContain('<i class="c-constant">5m</i>');
  expect(html).toContain('<i class="c-constant">0.05 </i>');
  expect(html).toContain('<i class="c-comment"># erros</i>');
});
