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

/** Fichas de um artigo: os títulos `#### caminho`. */
export const cardsOf = (text: string) => [...text.matchAll(/^#### (.+)$/gm)].map((match) => match[1]);

// Ficha de um item da árvore. A de `apps/*/Dockerfile` serve para o Dockerfile de todas as pastas de `apps/`.
export const cardFor = (path: string, cards: string[]) =>
  cards.includes(path) ? path : cards.find((card) => card.includes("*") && card === path.replace(/^([^/]+)\/[^/]+\//, "$1/*/"));

/** Âncora da ficha de um arquivo ou pasta, escrita como `#### src/app.ts`. */
export const fileId = (path: string) => `ficha-${headingId(path)}`;

export interface TreeNode {
  name: string;
  /** Caminho a partir da raiz. Se a árvore tem uma raiz só, o nome dela fica de fora. */
  path: string;
  note?: string;
  children: TreeNode[];
}

/** Lê uma árvore desenhada com `├──`. O que vem depois de `# ` é a explicação do item. */
export function parseTree(source: string): TreeNode[] {
  const roots: TreeNode[] = [];
  const parents: { indent: number; node: TreeNode }[] = [];
  const lines = source.split("\n");
  const rootDepth = lines.filter((line) => /^[^\s│├└─]/.test(line)).length > 1 ? 0 : 1;
  for (const line of lines) {
    const [, indent, name, comment, aside] = line.match(/^([│├└─\s]*)([^\s│├└─]\S*(?: -> \S+)?)(?:\s+(?:# (.+)|\((.+)\)))?$/) ?? [];
    if (!name) continue;
    // O nível vem do recuo da linha de cima, seja ele de dois ou de quatro espaços.
    while (parents.length && parents[parents.length - 1].indent >= indent.length) parents.pop();
    const parent = parents.at(-1)?.node;
    const node: TreeNode = { name, note: comment ?? aside, path: parent && parents.length > rootDepth ? parent.path + name : name, children: [] };
    (parent?.children ?? roots).push(node);
    parents.push({ indent: indent.length, node });
  }
  return roots;
}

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
