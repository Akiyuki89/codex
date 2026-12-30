import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { conceptHref, twoDigits, type Module, type Section } from "@/content/catalog";

/** Espaços fixos: o número não se separa do título, nem o ponto do item anterior. */
const outlineOf = (items: { title?: string; number?: number }[]) =>
  items.map(({ title, number }) => (number ? `${twoDigits(number)}.\u00a0${title}` : title)).join("\u00a0· ");

/** Seções e tópicos de um módulo sem artigos, numerados como na página do módulo. */
function PlannedTopics({ sections }: { sections: Section[] }) {
  return (
    <div className="planejados">
      {sections.map(({ title, subtitle, number, topics }, index) => (
        <div key={number ?? index}>
          {title && <h3>{`${twoDigits(number!)}. ${title}`}</h3>}
          {subtitle && <p>{subtitle}</p>}
          {topics.length > 0 && (
            <ol>
              {topics.map((topic) => (
                <li key={topic.title}>
                  <span>{topic.number && `${twoDigits(topic.number)}.`}</span>
                  {topic.concept ? <Link href={conceptHref(topic.concept.slug)}>{topic.title}</Link> : topic.title}
                </li>
              ))}
            </ol>
          )}
        </div>
      ))}
    </div>
  );
}

/** Módulos, ou os submódulos de um deles, na ordem de estudo. Os que ainda não têm artigos abrem ali mesmo e mostram os tópicos planejados. */
export function ModuleList({ modules }: { modules: Module[] }) {
  return (
    <ol className="mt-5 space-y-2.5">
      {modules.map((module) => {
        const count = module.articles.length;
        const isGroup = module.submodules.length > 0;
        const canOpen = count === 0 && (isGroup || module.sections.some(({ topics }) => topics.length > 0));
        const sections = module.sections.filter((section) => section.title);
        // Sem seções com título, a prévia mostra os tópicos.
        const outline = isGroup
          ? module.submodules.map(({ title }) => ({ title }))
          : sections.length > 0 ? sections : module.sections.flatMap((section) => section.topics);
        const content = (
          <>
            <span className={`text-[14px] leading-6 font-semibold sm:pt-px ${count > 0 ? "text-verde" : ""}`}>{module.label}</span>
            <span className="min-w-0 max-sm:col-span-2 max-sm:row-start-2">
              <span className="block text-[18px] leading-6 font-bold tracking-[-0.015em]">{module.title}</span>
              {outline.length > 0 && (
                <span
                  className={`mt-1 text-[15px] leading-6 text-texto-2 ${
                    // A prévia dos tópicos some ao abrir, para não repetir a lista logo abaixo.
                    isGroup || sections.length > 0 ? "block max-sm:line-clamp-3" : "line-clamp-2 [[open]>summary_&]:hidden"
                  }`}
                >
                  {outlineOf(outline)}
                </span>
              )}
            </span>
            <span className="flex items-center justify-end gap-3 text-[14px] leading-6 whitespace-nowrap text-texto-2">
              {count > 0 ? (
                <>
                  {count} {count === 1 ? "artigo" : "artigos"}
                  <ArrowRight size={20} aria-hidden="true" className="seta" />
                </>
              ) : (
                <>
                  Em preparação
                  {canOpen && <ChevronDown size={20} aria-hidden="true" className="ficha-seta" />}
                </>
              )}
            </span>
          </>
        );
        const layout = `grid grid-cols-[1fr_auto] gap-x-5 gap-y-1 px-4 py-4 sm:px-5 ${
          module.parent ? "sm:grid-cols-[7rem_minmax(0,1fr)_auto]" : "sm:grid-cols-[5.75rem_minmax(0,1fr)_auto]"
        }`;
        return (
          <li key={module.href}>
            {count > 0 ? (
              <Link href={module.href} className={`cartao cartao-linha ${layout}`}>{content}</Link>
            ) : canOpen ? (
              <details className="ficha border-dashed text-texto-2">
                <summary className={`cursor-pointer list-none rounded-cartao [&::-webkit-details-marker]:hidden ${layout}`}>{content}</summary>
                {isGroup ? (
                  <div className="px-3 pb-3 sm:px-4 sm:pb-4"><ModuleList modules={module.submodules} /></div>
                ) : (
                  <PlannedTopics sections={module.sections} />
                )}
              </details>
            ) : (
              <div className={`rounded-cartao border border-dashed border-linha text-texto-2 ${layout}`}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
