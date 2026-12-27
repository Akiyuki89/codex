import { ArrowRight, Check, ChevronDown, Crosshair, Crown, ExternalLink, FileCode, Folder, Lightbulb, Puzzle, TriangleAlert, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ScenePlayer } from "@/components/demos";
import { scenes, type SceneId } from "@/components/demos/scenes";
import type { VisualId } from "@/components/diagrams/ids";
import { visuals } from "@/components/diagrams/registry";
import { SectionTitle } from "@/components/section-title";
import { headingId, splitHeading } from "@/content/texts";
import type { CodeLanguage } from "@/content/types";
import { CodeExample } from "./code-example";
import { FileControls } from "./file-controls";
import { FileTree } from "./file-tree";
import { RichText } from "./rich-text";
import { structure, type Tone } from "./structure";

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
  go: "Go",
  rust: "Rust",
  lua: "Lua",
  vue: "Vue",
  toml: "TOML",
  csv: "CSV",
  properties: "Properties",
  jinja: "Jinja",
  diff: "Diff",
  http: "HTTP",
  promql: "PromQL",
  bicep: "Bicep",
  xml: "XML",
  kql: "KQL",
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

const callouts: Record<Tone, { Icon: LucideIcon; className: string; color: string }> = {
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

function Callout({ tone, title, children }: { tone: Tone; title: string; children: ReactNode }) {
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

const components: Components = {
  h2: ({ children }) => {
    const { letter, title, subtitle } = splitHeading(textOf(children));
    return (
      <div className="pt-9">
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
    if (dataTone) return <Callout tone={dataTone as Tone} title={String(dataTitle)}>{children}</Callout>;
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
  code: ({ children }) => <RichText>{`\`${textOf(children)}\``}</RichText>,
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
  table: ({ children }) => (
    <div className="relative overflow-x-auto rounded-cartao border border-linha bg-superficie px-5">
      <table className="w-full text-left">{children}</table>
    </div>
  ),
  tr: ({ children }) => <tr className="border-b border-linha [tbody_&]:last:border-0">{children}</tr>,
  th: ({ children }) => <th className="py-3 pr-4 text-[14px] font-semibold first:w-[31%]">{children}</th>,
  td: ({ children }) => <td className="py-3 pr-4 align-top xl:[&_code]:[overflow-wrap:break-word] first:font-bold first:text-texto first:[&_code]:[overflow-wrap:break-word] max-sm:first:[&_code]:text-[12px] sm:first:[&_code]:whitespace-nowrap">{children}</td>,
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="mt-8 space-y-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[structure]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
