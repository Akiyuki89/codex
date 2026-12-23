import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { twoDigits, type Module } from "@/content/catalog";

/** Módulos na ordem de estudo. Os que ainda não têm artigos aparecem sem link. */
export function ModuleList({ modules }: { modules: Module[] }) {
  return (
    <ol className="mt-5 space-y-3">
      {modules.map((module) => {
        const isPublished = module.articles.length > 0;
        const sections = module.sections.filter((section) => section.title);
        const content = (
          <>
            <span className="min-w-0 flex-1">
              <span className="block text-[18px] leading-6 font-bold tracking-[-0.015em]">
                <span className={isPublished ? "text-verde" : ""}>{module.label}</span> — {module.title}
              </span>
              {sections.length > 0 && (
                <span className="mt-1 block text-[15px] leading-6 text-texto-2">
                  {sections.map((section) => `${twoDigits(section.number!)}. ${section.title}`).join(" · ")}
                </span>
              )}
            </span>
            {isPublished ? (
              <ArrowRight size={20} aria-hidden="true" className="seta shrink-0" />
            ) : (
              <span className="shrink-0 text-[14px]">Em preparação</span>
            )}
          </>
        );
        return (
          <li key={module.href}>
            {isPublished ? (
              <Link href={module.href} className="cartao flex items-center gap-4 px-5 py-4">{content}</Link>
            ) : (
              <div className="flex items-center gap-4 rounded-cartao border border-dashed border-linha px-5 py-3 text-texto-2">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
