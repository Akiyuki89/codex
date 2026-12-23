import type { Element, ElementContent, Root, RootContent } from "hast";

/** Tipos de aviso, escritos em Markdown como `> [!sim] Use quando:`. */
export const tones = ["definicao", "analogia", "sim", "nao", "atencao"] as const;
export type Tone = (typeof tones)[number];

type Node = RootContent | ElementContent;

const isElement = <T extends string>(node: Node | undefined, tag?: T): node is Element & { tagName: T } =>
  node?.type === "element" && (!tag || node.tagName === tag);

const textOf = (node: Node): string =>
  node.type === "text" ? node.value : isElement(node) ? node.children.map(textOf).join("") : "";

const contains = (node: Node, tag: string): boolean =>
  isElement(node) && (node.tagName === tag || node.children.some((child) => contains(child, tag)));

const box = (className: string, children: Node[]): Element => ({
  type: "element",
  tagName: "div",
  properties: { className: [className] },
  children: children as ElementContent[],
});

/** `> [!sim] Título` vira um aviso com o tipo e o título nos atributos. */
function markCallout(quote: Element) {
  const first = quote.children.find((child) => isElement(child));
  const marker = first && textOf(first).match(/^\[!(\w+)\]\s*(.*)$/);
  if (!marker) return;
  if (!tones.includes(marker[1] as Tone)) throw new Error(`Tipo de aviso desconhecido: ${marker[1]}`);
  quote.properties = { dataTone: marker[1], dataTitle: marker[2] };
  quote.children = quote.children.filter((child) => child !== first);
}

/** Blocos seguidos com nome de arquivo, como ```ts app.module.ts, viram um só, com uma aba para cada. */
function joinFiles(nodes: Node[]): Node[] {
  const result: Node[] = [];
  let open: Element | undefined;
  for (const node of nodes) {
    const code = isElement(node, "pre") ? node.children.find((child) => isElement(child, "code")) : undefined;
    const file = (code?.data as { meta?: string } | undefined)?.meta;
    if (code && file) code.properties.dataFile = file;
    if (code && file && open) {
      open.children.push(code);
      continue;
    }
    open = file ? (node as Element) : undefined;
    result.push(node);
  }
  return result;
}

/** Listas em que todo item começa em negrito viram linhas de termo e explicação. */
function markTerms(list: Element): boolean {
  const items = list.children.filter((child) => isElement(child, "li"));
  if (items.length < 2 || items.some((item) => !isElement(item.children[0], "strong") || contains(item, "p"))) return false;
  list.properties = { className: ["termos"] };
  items.forEach((item) => {
    const [term, ...description] = item.children as [Element, ...ElementContent[]];
    const last = term.children.at(-1);
    if (last?.type === "text") last.value = last.value.replace(/:$/, "");
    item.children = [term, { type: "element", tagName: "span", properties: {}, children: description }];
  });
  return true;
}

/** Listas só com itens curtos, fora dos cartões, viram etiquetas lado a lado, sem a pontuação final. */
function markChips(list: Element) {
  const items = list.children.filter((child) => isElement(child, "li"));
  if (items.length < 2 || items.some((item) => textOf(item).trim().length > 28 || contains(item, "p"))) return;
  list.properties = { className: ["etiquetas"] };
  items.forEach((item) => {
    const last = item.children.at(-1);
    if (last?.type === "text") last.value = last.value.trimEnd().replace(/[;.]$/, "");
  });
}

/**
 * Dá forma ao texto corrido: cada `###` e o que vem depois viram um bloco, até o
 * próximo título ou um `---`. Blocos sem código ficam em cartões lado a lado.
 */
export function structure() {
  return (tree: Root) => {
    const nodes = joinFiles(tree.children.filter((node) => node.type !== "text"));
    nodes.forEach((node) => {
      if (isElement(node, "blockquote")) markCallout(node);
    });

    const chips = (node: Node) => {
      if (isElement(node, "ul") && !markTerms(node)) markChips(node);
    };
    const result: Node[] = [];
    let groups: Node[][] = [];
    let pair: Element[] = [];
    const closePair = () => {
      const fitsSideBySide = pair.length > 1 && !pair.some((callout) => contains(callout, "pre"));
      result.push(...(fitsSideBySide ? [box("grid gap-4 sm:grid-cols-2", pair)] : pair));
      pair = [];
    };
    const closeGroups = () => {
      if (!groups.length) return;
      const hasCode = groups.flat().some((node) => contains(node, "pre"));
      if (hasCode) groups.flat().forEach(chips);
      result.push(
        hasCode
          ? box("space-y-10", groups.map((group) => box("trilho space-y-4", group)))
          : box("grid gap-4 sm:grid-cols-2", groups.map((group) => box("bloco space-y-3", group))),
      );
      groups = [];
    };

    for (const node of nodes) {
      const isBreak = isElement(node, "hr") || isElement(node, "h2");
      if (isBreak) closeGroups();
      if (isElement(node, "h3")) {
        closePair();
        groups.push([node]);
      } else if (groups.length) {
        groups.at(-1)!.push(node);
      } else if (isElement(node, "blockquote") && node.properties.dataTone) {
        pair.push(node);
      } else {
        closePair();
        chips(node);
        if (!isElement(node, "hr")) result.push(node);
      }
    }
    closePair();
    closeGroups();
    tree.children = result as RootContent[];
  };
}
