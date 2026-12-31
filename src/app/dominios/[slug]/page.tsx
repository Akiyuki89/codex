import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { visuals } from "@/components/diagrams/registry";
import { LinkCard } from "@/components/link-card";
import { ModuleList } from "@/components/module-list";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import {
  allDomains,
  domainHref,
  findDomain,
  generalComesLast,
  generalModulesOf,
  modulesOf,
  trackHref,
  tracksOf,
} from "@/content/catalog";
import type { TrackSlug } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return allDomains.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/dominios/[slug]">): Promise<Metadata> {
  const domain = findDomain((await params).slug);
  return domain ? { title: domain.title, description: domain.description } : {};
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Ex.: “3 módulos, 9 artigos”. Sem nenhum artigo, “11 módulos, em preparação”. */
function trackSummary(slug: TrackSlug): string {
  const modules = modulesOf(slug);
  const articles = modules.reduce((total, module) => total + module.articles.length, 0);
  return `${plural(modules.length, "módulo")}, ${articles > 0 ? plural(articles, "artigo") : "em preparação"}`;
}

export default async function DomainPage({ params }: PageProps<"/dominios/[slug]">) {
  const domain = findDomain((await params).slug);
  if (!domain) notFound();

  const { Component: Illustration } = visuals[domain.visual];
  const tracks = tracksOf(domain.slug);
  const generalModules = generalModulesOf(domain.slug);
  const isLast = generalComesLast(domain.slug);

  const general = generalModules.length > 0 && (
    <section aria-labelledby="modulos" className="mt-10">
      <SectionTitle id="modulos">
        {tracks.length === 0 ? "Módulos" : isLast ? "Para aprofundar" : "Comece por aqui"}
      </SectionTitle>
      <ModuleList modules={generalModules} />
    </section>
  );

  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={domainHref(domain.slug)} />
      <header className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[620px]">
          <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">
            {domain.title}
          </h1>
          <p className="mt-2 text-[19px] leading-7 text-verde">{domain.description}</p>
          <div className="mt-5 space-y-4 text-[17px] leading-7 text-texto-2">
            {domain.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <div className="cartao w-full max-w-[420px] p-6">
          <Illustration />
        </div>
      </header>

      {!isLast && general}

      {tracks.length > 0 && (
        <section aria-labelledby="tecnologias" className="mt-10">
          <SectionTitle id="tecnologias">{domain.tracksLabel ?? "Tecnologias"}</SectionTitle>
          <ul className="mt-5 grid gap-3 sm:gap-4 lg:grid-cols-2">
            {tracks.map((track) => (
              <li key={track.slug} className="lg:last:odd:col-span-2">
                <LinkCard
                  href={trackHref(track.slug)}
                  title={track.title}
                  description={track.description}
                  meta={trackSummary(track.slug)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {isLast && general}
    </div>
  );
}
