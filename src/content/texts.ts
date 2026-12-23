import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { normalize } from "@/lib/search";

const folder = join(process.cwd(), "src/content/texts");

/** Texto em Markdown de um artigo com `authored: true`. */
export function readText(slug: string): string {
  return readFileSync(join(folder, `${slug}.md`), "utf8");
}

export const textSlugs = () => readdirSync(folder).map((file) => file.replace(/\.md$/, ""));

/** Âncora de um título: “Quando não usar” → “quando-nao-usar”. */
export const headingId = (title: string) => normalize(title).replaceAll(" ", "-");

/** “Padrões Criacionais — como os objetos nascem” tem título e subtítulo. Em “S — Single…”, a letra vira um selo. */
export function splitHeading(heading: string): { letter?: string; title: string; subtitle?: string } {
  const [title, subtitle] = heading.split(" — ");
  if (title.length === 1 && subtitle) return { letter: title, title: subtitle };
  return { title, subtitle };
}

/** Títulos de seção (`##`), na ordem, sem contar os que estão dentro de código. */
export function headingsOf(text: string): string[] {
  const prose = text.replace(/^```[\s\S]*?^```/gm, "");
  return [...prose.matchAll(/^## (.+)$/gm)].map((match) => splitHeading(match[1].replace(/[*`]/g, "").trim()).title);
}
