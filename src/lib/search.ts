export interface SearchEntry {
  /** Também serve de identificador único. */
  href: string;
  title: string;
  kind: "conceito" | "tecnologia" | "dominio" | "modulo" | "pagina";
  /** Nome do domínio exibido junto ao resultado. */
  domain: string;
  /** Nome curto para o breadcrumb, como “Módulo IV”. */
  label?: string;
  /** Página acima desta: o módulo de um artigo, a tecnologia de um módulo. */
  parent?: string;
  aliases: readonly string[];
  keywords: readonly string[];
}

/** Remove acentos, caixa e pontuação: "Big-O" e "big o" viram a mesma chave. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

const hasWordPrefix = (field: string, query: string) =>
  ` ${field}`.includes(` ${query}`);

/** Quanto maior, melhor. Exatas vêm antes de prefixos, que vêm antes do resto. */
function score(entry: SearchEntry, query: string): number {
  const title = normalize(entry.title);
  const aliases = entry.aliases.map(normalize);
  const domain = normalize(entry.domain);
  const keywords = entry.keywords.map(normalize);
  const names = [title, ...aliases];

  if (title === query) return 100;
  if (aliases.includes(query)) return 95;
  if (keywords.includes(query)) return 90;
  if (domain === query) return 85;

  if (title.startsWith(query)) return 80;
  if (aliases.some((alias) => alias.startsWith(query))) return 75;
  if (names.some((name) => hasWordPrefix(name, query))) return 70;
  if (keywords.some((keyword) => hasWordPrefix(keyword, query))) return 60;
  if (hasWordPrefix(domain, query)) return 50;

  const everything = [...names, ...keywords, domain];
  if (everything.some((field) => field.includes(query))) return 40;

  const words = query.split(" ");
  const matchesAllWords = words.every((word) =>
    everything.some((field) => hasWordPrefix(field, word)),
  );
  return words.length > 1 && matchesAllWords ? 30 : 0;
}

export function searchEntries(
  entries: readonly SearchEntry[],
  rawQuery: string,
  limit = 8,
): SearchEntry[] {
  const query = normalize(rawQuery);
  if (!query) return [];

  return entries
    // Módulos agrupam artigos: só aparecem depois de tudo o que corresponde.
    .map((entry, position) => ({
      entry,
      position,
      score: score(entry, query) / (entry.kind === "modulo" ? 100 : 1),
    }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.position - b.position)
    .slice(0, limit)
    .map((match) => match.entry);
}
