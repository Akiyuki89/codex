import { ArrowRight, Check, Lightbulb, Puzzle, TriangleAlert, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ScenePlayer } from "@/components/demos/scene-player";
import { scenes, type SceneId } from "@/components/demos/scenes";
import { SectionTitle } from "@/components/section-title";
import { headingId, splitHeading } from "@/content/texts";
import type { CodeLanguage } from "@/content/types";
import { CodeExample } from "./code-example";
import { RichText } from "./rich-text";
import { structure, type Tone } from "./structure";

/** Linguagem informada depois das crases, como em ```ts. */
const languages: Record<string, CodeLanguage> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  json: "JSON",
  sql: "SQL",
  bash: "Bash",
  text: "Texto",
};

const callouts: Record<Tone, { Icon: LucideIcon; className: string; color: string }> = {
  definicao: { Icon: Lightbulb, className: "border-verde/45 bg-verde-fundo text-[19px] leading-8 text-texto", color: "text-verde" },
  analogia: { Icon: Puzzle, className: "border-linha-forte bg-superficie", color: "text-lilas" },
  sim: { Icon: Check, className: "border-verde/45 bg-verde-fundo", color: "text-verde" },
  nao: { Icon: X, className: "border-erro/45 bg-erro/8", color: "text-erro" },
  atencao: { Icon: TriangleAlert, className: "border-lilas/45 bg-lilas-fundo", color: "text-lilas" },
};

interface CodeProps {
  className?: string;
  children?: ReactNode;
  "data-file"?: string;
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

function Callout({ tone, title, children }: { tone: Tone; title: string; children: ReactNode }) {
  const { Icon, className, color } = callouts[tone];
  return (
    <div data-aviso={tone} className={`flex gap-3.5 rounded-cartao border p-5 ${className}`}>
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
        <li key={step} className="flex items-center gap-1.5">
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
  a: ({ href = "", children }) => (
    <Link href={href} className="rounded font-semibold text-verde hover:underline">{children}</Link>
  ),
  code: ({ children }) => <RichText>{`\`${textOf(children)}\``}</RichText>,
  pre: ({ children }) => {
    const blocks = Children.toArray(children)
      .filter((child): child is ReactElement<CodeProps> => isValidElement(child))
      .map(({ props }) => ({
        name: props.className?.replace("language-", "") ?? "text",
        code: textOf(props.children).trimEnd(),
        file: props["data-file"],
      }));
    const [{ name, code }] = blocks;
    if (name === "fluxo") return <Flow steps={code.split("\n")} />;
    if (name === "ramos") {
      const [source, ...targets] = code.split("\n");
      return <Branches source={source} targets={targets} />;
    }
    if (name === "letras") return <Letters headings={code.split("\n")} />;
    if (name === "animacao") {
      if (!(code in scenes)) throw new Error(`Animação sem cena em scenes.ts: ${code}`);
      return <ScenePlayer id={code as SceneId} />;
    }
    const samples = blocks.map((block) => {
      const language = languages[block.name];
      if (!language) throw new Error(`Linguagem de código sem nome em markdown.tsx: ${block.name}`);
      return { language, code: block.code, file: block.file };
    });
    return <CodeExample samples={samples} />;
  },
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-cartao border border-linha bg-superficie px-5">
      <table className="w-full text-left">{children}</table>
    </div>
  ),
  tr: ({ children }) => <tr className="border-b border-linha [tbody_&]:last:border-0">{children}</tr>,
  th: ({ children }) => <th className="py-3 pr-4 text-[14px] font-semibold first:w-[38%]">{children}</th>,
  td: ({ children }) => <td className="py-3 pr-4 align-top first:font-bold first:text-texto">{children}</td>,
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
