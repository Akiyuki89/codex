import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ConceptSlug } from "./types";

const folder = join(process.cwd(), "src/content/recaps");

/** Lê um arquivo de resumos: `## slug do artigo` e uma lista com o que lembrar dele. */
export function parseRecaps(source: string): [string, string[]][] {
  return source
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [slug, ...lines] = block.trim().split("\n");
      return [slug, lines.filter((line) => line.startsWith("- ")).map((line) => line.slice(2))];
    });
}

/** Resumos de todos os artigos. Há um arquivo para cada tecnologia ou área. */
export const readRecaps = () => readdirSync(folder).flatMap((file) => parseRecaps(readFileSync(join(folder, file), "utf8")));

/** O que lembrar de cada artigo. O build para se faltar algum. */
export function recapsOf(slugs: ConceptSlug[]): string[][] {
  const recaps = new Map(readRecaps());
  return slugs.map((slug) => {
    const points = recaps.get(slug);
    if (!points) throw new Error(`Artigo sem resumo em src/content/recaps/: ${slug}`);
    return points;
  });
}
