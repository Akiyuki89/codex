import type { Element, ElementContent, Root, RootContent } from "hast";
import { fileId } from "@/content/texts";

/** Tipos de aviso, escritos em Markdown como `> [!sim] Use quando:`. */
export const tones = ["definicao", "analogia", "sim", "nao", "atencao", "tatica", "dominio", "resposta"] as const;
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

/** Blocos seguidos com nome de arquivo, como ```ts app.module.ts, viram um só, com uma aba para cada. Nome repetido, como em duas saídas, abre outro bloco. */
function joinFiles(nodes: Node[]): Node[] {
  const result: Node[] = [];
  let open: Element | undefined;
  const isNamed = (file: string) => (child: Node) => isElement(child) && child.properties.dataFile === file;
  for (const node of nodes) {
    const code = isElement(node, "pre") ? node.children.find((child) => isElement(child, "code")) : undefined;
    const file = (code?.data as { meta?: string } | undefined)?.meta;
    if (code && code.properties.dataLive !== undefined) {
      open = undefined;
      result.push(node);
      continue;
    }
    const isRepeated = Boolean(file && open?.children.some(isNamed(file)));
    if (code && file) code.properties.dataFile = file;
    if (code && file && open && !isRepeated) {
      open.children.push(code);
      continue;
    }
    open = file ? (node as Element) : undefined;
    result.push(node);
  }
  return result;
}

/**
 * Blocos seguidos com resultado ao vivo viram um só: ```html-vivo e ```css-vivo aparecem no
 * código, e ```html-oculto e ```css-oculto só entram no resultado. ```scss-vivo e ```tsx-vivo
 * só aparecem no código. Depois do nome, valem `altura=240`, `redimensionar` e `tailwind`,
 * que gera o CSS a partir das classes do HTML.
 */
function joinLive(nodes: Node[]): Node[] {
  const result: Node[] = [];
  let open: Element | undefined;
  for (const node of nodes) {
    const code = isElement(node, "pre") ? node.children.find((child) => isElement(child, "code")) : undefined;
    const isLive = /language-(html|css|scss|tsx)-(vivo|oculto)/.test(String(code?.properties.className));
    if (!code || !isLive) {
      open = undefined;
      result.push(node);
      continue;
    }
    code.properties.dataLive = (code.data as { meta?: string } | undefined)?.meta ?? "";
    if (open) open.children.push(code);
    else result.push((open = node as Element));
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

/** `#### src/app.ts` e o que vem depois viram uma ficha: o primeiro parágrafo fica à vista, e o resto abre com um clique. */
function fileCard([heading, intro, ...body]: Node[]): Element {
  const path = textOf(heading).trim();
  if (!isElement(intro, "p")) throw new Error(`A ficha de ${path} precisa começar com um parágrafo.`);
  return {
    type: "element",
    tagName: "details",
    properties: { id: fileId(path), className: ["ficha"] },
    children: [
      { type: "element", tagName: "summary", properties: { dataPath: path }, children: intro.children },
      box("space-y-4 border-t border-linha p-5", body),
    ],
  };
}

/** Em listas de verificação, clicar no texto também marca o item. */
function labelChecklist(list: Element) {
  for (const item of list.children) {
    if (!isElement(item, "li")) continue;
    const [box, ...text] = item.children;
    // O texto fica em um elemento só: solto, cada negrito ou código viraria uma coluna do label.
    item.children = [
      { type: "element", tagName: "label", properties: {}, children: [box, { type: "element", tagName: "span", properties: { className: ["min-w-0"] }, children: text }] },
    ];
  }
}

/**
 * Dá forma ao texto corrido: cada `###` e o que vem depois viram um bloco, até o
 * próximo título ou um `---`. Blocos sem código nem tabela ficam em cartões lado a lado.
 */
export function structure() {
  return (tree: Root) => {
    const nodes = joinFiles(joinLive(tree.children.filter((node) => node.type !== "text")));
    nodes.forEach((node) => {
      if (isElement(node, "blockquote")) markCallout(node);
    });

    const chips = (node: Node) => {
      if (isElement(node, "ul") && String(node.properties.className).includes("task-list")) labelChecklist(node);
      else if (isElement(node, "ul") && !markTerms(node)) markChips(node);
    };
    const result: Node[] = [];
    let groups: Node[][] = [];
    let pair: Element[] = [];
    let files: Node[][] = [];
    let hasControls = false;
    const closeFiles = () => {
      if (!files.length) return;
      files.flat().forEach(chips);
      if (!hasControls) result.push({ type: "element", tagName: "button", properties: {}, children: [] });
      hasControls = true;
      result.push(box("space-y-3", files.map(fileCard)));
      files = [];
    };
    const closePair = () => {
      // A definição é o texto principal da página: em meia coluna, as linhas ficariam curtas demais.
      const fitsSideBySide =
        pair.length > 1 && !pair.some((callout) => callout.properties.dataTone === "definicao" || contains(callout, "pre"));
      result.push(...(fitsSideBySide ? [box("grid gap-4 sm:grid-cols-2", pair)] : pair));
      pair = [];
    };
    const closeGroups = () => {
      if (!groups.length) return;
      const isWide = groups.flat().some((node) => contains(node, "pre") || contains(node, "table"));
      if (isWide) groups.flat().forEach(chips);
      result.push(
        isWide
          ? box("space-y-10", groups.map((group) => box("trilho space-y-4", group)))
          : box("grid gap-4 sm:grid-cols-2", groups.map((group) => box("bloco space-y-3", group))),
      );
      groups = [];
    };

    for (const node of nodes) {
      const isBreak = isElement(node, "hr") || isElement(node, "h2");
      if (isBreak || isElement(node, "h4")) closeGroups();
      if (isBreak || isElement(node, "h3")) closeFiles();
      if (isElement(node, "h4")) {
        closePair();
        files.push([node]);
      } else if (files.length) {
        files.at(-1)!.push(node);
      } else if (isElement(node, "h3")) {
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
    closeFiles();
    tree.children = result as RootContent[];
  };
}
