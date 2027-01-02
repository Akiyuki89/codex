import type { Element, ElementContent } from "hast";
import { ArrowRight, Check, ChevronDown, Crosshair, Crown, ExternalLink, FileCode, Folder, Lightbulb, Puzzle, TriangleAlert, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { FigurePlayer, ScenePlayer } from "@/components/demos";
import { scenes, type SceneId } from "@/components/demos/scenes";
import type { VisualId } from "@/components/diagrams/ids";
import { visuals } from "@/components/diagrams/registry";
import { SectionTitle } from "@/components/section-title";
import { headingId, splitHeading } from "@/content/texts";
import type { CodeLanguage } from "@/content/types";
import { parseFigure } from "@/lib/figure";
import { CodeExample } from "./code-example";
import { FileControls } from "./file-controls";
import { FileTree } from "./file-tree";
import { Formula } from "./formula";
import { RichText } from "./rich-text";
import { structure, type Tone } from "./structure";
import { WorkedSteps } from "./worked-steps";

/** Linguagem informada depois das crases, como em ```ts. */
const languages: Record<string, CodeLanguage> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  py: "Python",
  java: "Java",
  json: "JSON",
  sql: "SQL",
  yaml: "YAML",
  hcl: "HCL",
  dockerfile: "Dockerfile",
  nginx: "Nginx",
  ini: "INI",
  c: "C",
  cpp: "C++",
  go: "Go",
  rust: "Rust",
  csharp: "C#",
  kotlin: "Kotlin",
  php: "PHP",
  blade: "Blade",
  twig: "Twig",
  swift: "Swift",
  dart: "Dart",
  lua: "Lua",
  vue: "Vue",
  toml: "TOML",
  csv: "CSV",
  properties: "Properties",
  jinja: "Jinja",
  diff: "Diff",
  http: "HTTP",
  promql: "PromQL",
  logql: "LogQL",
  bicep: "Bicep",
  xml: "XML",
  kql: "KQL",
  cmake: "CMake",
  glsl: "GLSL",
  hlsl: "HLSL",
  razor: "Razor",
  proto: "Protobuf",
  prisma: "Prisma",
  graphql: "GraphQL",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  redis: "Redis",
  bash: "Bash",
  text: "Texto",
};

const callouts: Record<Exclude<Tone, "resposta">, { Icon: LucideIcon; className: string; color: string }> = {
  definicao: { Icon: Lightbulb, className: "border-verde/45 bg-verde-fundo text-[19px] leading-8 text-texto", color: "text-verde" },
  analogia: { Icon: Puzzle, className: "border-linha-forte bg-superficie", color: "text-lilas" },
  sim: { Icon: Check, className: "border-verde/45 bg-verde-fundo", color: "text-verde" },
  nao: { Icon: X, className: "border-erro/45 bg-erro/8", color: "text-erro" },
  atencao: { Icon: TriangleAlert, className: "border-lilas/45 bg-lilas-fundo", color: "text-lilas" },
  tatica: { Icon: Crosshair, className: "border-lilas/45 bg-lilas-fundo", color: "text-lilas" },
  dominio: { Icon: Crown, className: "border-verde/45 bg-verde-fundo", color: "text-verde" },
};

interface CodeProps {
  className?: string;
  children?: ReactNode;
  "data-file"?: string;
  "data-live"?: string;
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

/** `> [!resposta] Resolução` fica fechada até a pessoa tentar sozinha. */
function Answer({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-cartao border border-linha bg-superficie">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-cartao px-5 font-semibold text-verde [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={19} aria-hidden="true" className="shrink-0 transition-[rotate] duration-(--duracao) group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-linha p-5">{children}</div>
    </details>
  );
}

function Callout({ tone, title, children }: { tone: Exclude<Tone, "resposta">; title: string; children: ReactNode }) {
  const { Icon, className, color } = callouts[tone];
  return (
    <div data-aviso={tone} className={`flex min-w-0 gap-3.5 rounded-cartao border p-5 ${className}`}>
      <Icon size={21} aria-hidden="true" className={`mt-1 shrink-0 ${color}`} />
      <div className="min-w-0 flex-1 space-y-3">
        {title && <p className="font-bold text-texto">{title}</p>}
        {children}
      </div>
    </div>
  );
}

/** Uma etapa por linha em um bloco ```fluxo. */
function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-3 rounded-cartao border border-linha bg-superficie p-5">
      {steps.map((step, index) => (
        <li key={index} className="flex items-center gap-1.5">
          <span
            className={`rounded-lg border px-2.5 py-1.5 text-[14px] leading-6 font-semibold text-texto ${
              index % 2 === 0 ? "border-verde bg-verde-fundo" : "border-lilas bg-lilas-fundo"
            }`}
          >
            {step}
          </span>
          {index < steps.length - 1 && <ArrowRight size={15} aria-hidden="true" className="shrink-0" />}
        </li>
      ))}
    </ol>
  );
}

/** Bloco ```ramos: a primeira linha é a origem, e as demais, quem depende dela. */
function Branches({ source, targets }: { source: string; targets: string[] }) {
  return (
    <div className="rounded-cartao border border-linha bg-superficie p-5 font-mono text-[14px] text-texto sm:flex sm:items-center">
      <p className="w-fit rounded-lg border border-verde bg-verde-fundo px-3 py-2 font-semibold">{source}</p>
      <span aria-hidden="true" className="hidden w-5 shrink-0 border-t border-linha-forte sm:block" />
      <ul className="ml-5 min-w-0 space-y-3 border-l border-linha-forte pt-3 sm:ml-0 sm:py-1">
        {targets.map((target) => (
          <li key={target} className="flex items-center gap-1.5">
            <ArrowRight size={18} aria-hidden="true" className="shrink-0 text-texto-2" />
            <span className="min-w-0 rounded-lg border border-lilas bg-lilas-fundo px-3 py-1.5 [overflow-wrap:anywhere]">{target}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bloco ```letras: um atalho para cada seção “S — Single…” da página. */
function Letters({ headings }: { headings: string[] }) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-5">
      {headings.map((heading) => {
        const { letter, title } = splitHeading(heading);
        return (
          <li key={heading}>
            <a
              href={`#${headingId(title)}`}
              className="flex h-full items-center gap-4 rounded-cartao border border-linha bg-superficie px-4 py-2.5 text-[14px] leading-5 font-semibold text-texto-2 hover:border-verde hover:text-texto sm:flex-col sm:items-start sm:gap-2 sm:p-3.5"
            >
              <span aria-hidden="true" className="w-7 text-[32px] leading-9 font-extrabold text-verde">{letter}</span>
              {title}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Parte sempre visível de uma ficha: o caminho e a explicação curta. */
function FileSummary({ path, children }: { path: string; children: ReactNode }) {
  const [, folder, name] = path.match(/^(.*\/)?([^/]+\/?)$/)!;
  const isFolder = name.endsWith("/");
  const Icon = isFolder ? Folder : FileCode;
  return (
    <summary className="flex cursor-pointer list-none gap-3.5 p-5 [&::-webkit-details-marker]:hidden">
      <Icon size={20} aria-hidden="true" className={`mt-1 shrink-0 ${isFolder ? "text-verde" : "text-lilas"}`} />
      <span className="min-w-0 flex-1">
        <h3 className="font-mono text-[15px] leading-7 [overflow-wrap:anywhere]">
          {folder}
          <span className="inline-block text-[17px] font-bold text-texto">{name}</span>
        </h3>
        <span className="mt-1 block">{children}</span>
      </span>
      <ChevronDown size={20} aria-hidden="true" className="ficha-seta mt-1 shrink-0" />
    </summary>
  );
}

const cellText = (node: ElementContent): string => (node.type === "text" ? node.value : node.type === "element" ? node.children.map(cellText).join("") : "");

/** Tabela só com valores curtos, como uma tabela-verdade: cabe inteira no celular. */
function isShortTable(table: Element) {
  const cells = (node: ElementContent): ElementContent[] =>
    node.type !== "element" ? [] : ["td", "th"].includes(node.tagName) ? [node] : node.children.flatMap(cells);
  return cells(table).every((cell) => cellText(cell).length <= 26);
}

const components: Components = {
  h2: ({ children }) => {
    const { letter, title, subtitle } = splitHeading(textOf(children));
    return (
      <div className="pt-9 first:pt-1">
        <SectionTitle id={headingId(title)} letter={letter}>{title}</SectionTitle>
        {subtitle && <p className="mt-1 text-[18px] text-lilas first-letter:uppercase">{subtitle}</p>}
      </div>
    );
  },
  h3: ({ children }) => {
    const [, number, title] = textOf(children).match(/^(\d+)\. (.+)$/) ?? [];
    return (
      <h3 className="flex items-center gap-3 text-[20px] leading-7 font-bold text-texto">
        {number && (
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-verde bg-verde-fundo text-[15px] text-verde">
            {number}
          </span>
        )}
        {title ?? children}
      </h3>
    );
  },
  summary: ({ node, children }) => <FileSummary path={String(node?.properties.dataPath)}>{children}</FileSummary>,
  button: () => <FileControls />,
  input: ({ checked }) => <input type="checkbox" defaultChecked={checked} />,
  strong: ({ children }) => <strong className="font-semibold text-texto">{children}</strong>,
  ul: ({ className, children }) => (
    <ul className={className ?? "list-disc space-y-1.5 pl-5 marker:text-verde"}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-verde">{children}</ol>
  ),
  blockquote: ({ node, children }) => {
    const { dataTone, dataTitle } = node?.properties ?? {};
    if (dataTone === "resposta") return <Answer title={String(dataTitle) || "Ver a resposta"}>{children}</Answer>;
    if (dataTone) return <Callout tone={dataTone as keyof typeof callouts} title={String(dataTitle)}>{children}</Callout>;
    return <blockquote className="border-l-[3px] border-lilas py-0.5 pl-4 text-texto">{children}</blockquote>;
  },
  a: ({ href = "", children }) => {
    const className = "rounded font-semibold text-verde hover:underline";
    if (href.startsWith("/") || href.startsWith("#")) return <Link href={href} className={className}>{children}</Link>;
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
        <ExternalLink size={14} aria-hidden="true" className="ml-1 inline align-[-1px]" />
        <span className="sr-only"> (abre em outra aba)</span>
      </a>
    );
  },
  code: ({ className, children }) =>
    className?.includes("math-inline") ? <Formula>{textOf(children)}</Formula> : <RichText>{`\`${textOf(children)}\``}</RichText>,
  pre: ({ children }) => {
    const blocks = Children.toArray(children)
      .filter((child): child is ReactElement<CodeProps> => isValidElement(child))
      .map(({ props }) => ({
        name: props.className?.replace("language-", "") ?? "text",
        code: textOf(props.children).trimEnd(),
        file: props["data-file"],
        live: props["data-live"],
      }));
    const [{ name, code, file }] = blocks;
    if (name.includes("math-display")) return <Formula block>{code}</Formula>;
    if (name === "figura") return <FigurePlayer figure={parseFigure(code)} />;
    if (name === "conta") return <WorkedSteps source={code} />;
    if (name === "arvore") return <FileTree source={code} article={file} />;
    if (name === "fluxo") return <Flow steps={code.split("\n")} />;
    if (name === "ramos") {
      const [source, ...targets] = code.split("\n");
      return <Branches source={source} targets={targets} />;
    }
    if (name === "letras") return <Letters headings={code.split("\n")} />;
    if (name === "animacao") {
      if (!(code in scenes)) throw new Error(`Animação sem cena em scenes.ts: ${code}`);
      return <ScenePlayer scene={scenes[code as SceneId]} />;
    }
    if (name === "demonstracao") {
      const visual = visuals[code as VisualId];
      if (!visual?.interactive) throw new Error(`Demonstração sem registro em registry.tsx: ${code}`);
      return <div className="cartao p-4 md:p-6"><visual.Component /></div>;
    }
    if (name === "diagrama") {
      const visual = visuals[code as VisualId];
      if (!visual || visual.interactive) throw new Error(`Diagrama sem registro em registry.tsx: ${code}`);
      return <div className="cartao mx-auto w-full max-w-xl p-4 md:p-6"><visual.Component /></div>;
    }
    if (blocks[0].live !== undefined) {
      const sourceOf = (language: string) => blocks.filter((block) => block.name.startsWith(language)).map((block) => block.code).join("\n");
      const options = blocks.map((block) => block.live).join(" ");
      const visible = blocks.filter((block) => block.name.endsWith("-vivo"));
      if (!visible.length) throw new Error(`Resultado ao vivo sem código visível: ${code}`);
      return (
        <CodeExample
          samples={visible.map((block) => ({ language: languages[block.name.split("-")[0]], code: block.code }))}
          preview={{
            html: sourceOf("html"),
            css: sourceOf("css"),
            height: Number(options.match(/altura=(\d+)/)?.[1]) || undefined,
            resizable: options.includes("redimensionar"),
            tailwind: options.includes("tailwind"),
          }}
        />
      );
    }
    const samples = blocks.map((block) => {
      const language = languages[block.name];
      if (!language) throw new Error(`Linguagem de código sem nome em markdown.tsx: ${block.name}`);
      return { language, code: block.code, file: block.file };
    });
    return <CodeExample samples={samples} />;
  },
  table: ({ node, children }) => (
    <div className={`tabela rola ${node && isShortTable(node) ? "tabela-curta" : ""}`}><table>{children}</table></div>
  ),
};

/** `math` lê `$x^2$` como fórmula. Nos outros textos, o cifrão é dinheiro ou código. */
export function Markdown({ children, math }: { children: string; math?: boolean }) {
  return (
    <div className="mt-8 space-y-5">
      <ReactMarkdown remarkPlugins={math ? [remarkGfm, remarkMath] : [remarkGfm]} rehypePlugins={[structure]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
