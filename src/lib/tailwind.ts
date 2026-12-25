import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { compile } from "tailwindcss";

const root = join(process.cwd(), "node_modules/tailwindcss");

/** O `@import "tailwindcss"` do exemplo lê o próprio pacote instalado no projeto. */
async function loadStylesheet(id: string) {
  if (id !== "tailwindcss") throw new Error(`Exemplo de Tailwind com um @import que não existe aqui: ${id}`);
  const path = join(root, "index.css");
  return { path, base: root, content: await readFile(path, "utf8") };
}

/** Tudo que está dentro de um `class="…"`. */
export function classesOf(html: string): string[] {
  return [...html.matchAll(/class="([^"]*)"/g)].flatMap(([, value]) => value.split(/\s+/)).filter(Boolean);
}

/** Gera, no build, o CSS das classes usadas no exemplo. `css` é o arquivo do projeto, com `@theme` e afins. */
export async function compileTailwind(html: string, css: string): Promise<string> {
  const source = css.includes('@import "tailwindcss"') ? css : `@import "tailwindcss";\n${css}`;
  const compiler = await compile(source, { base: root, loadStylesheet });
  return compiler.build(classesOf(html));
}
