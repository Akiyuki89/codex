import { ArrowRight, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepLink } from "@/components/article/step-link";
import { ModuleList } from "@/components/module-list";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { conceptHref, findModule, moduleSlugs, modulesOf, ownerOf, recapHref, twoDigits, withSubmodules, type Topic } from "@/content/catalog";

export const dynamicParams = false;

export const generateStaticParams = () => moduleSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/modulos/[slug]">): Promise<Metadata> {
  const currentModule = findModule((await params).slug);
  if (!currentModule) return {};
  const owner = ownerOf(currentModule);
  return {
    title: `${owner.title}, ${currentModule.label}: ${currentModule.title}`,
    description: `Tópicos do ${currentModule.label} de ${owner.title}, na ordem de estudo.`,
  };
}

function TopicRow({ topic: { title, number, concept, isReference } }: { topic: Topic }) {
  const marker = <span className="topico-numero">{number && `${twoDigits(number)}.`}</span>;
  if (!concept) {
    return (
      <div className="topico">
        {marker}
        <span>{title}</span>
        <span className="text-[14px]">Em preparação</span>
      </div>
    );
  }
  return (
    <Link href={conceptHref(concept.slug)} className="topico">
      {marker}
      <span>
        <strong>{title}</strong>
        {isReference ? `Leia em “${concept.title}”.` : concept.summary}
      </span>
      <ArrowRight size={20} aria-hidden="true" className="seta self-center" />
    </Link>
  );
}

export default async function ModulePage({ params }: PageProps<"/modulos/[slug]">) {
  const currentModule = findModule((await params).slug);
  if (!currentModule) notFound();

  const owner = ownerOf(currentModule);
  const isGroup = currentModule.submodules.length > 0;
  // O submódulo segue para o próximo submódulo; o módulo dividido, para o próximo módulo.
  const trailModules = isGroup
    ? modulesOf(currentModule.trail)
    : withSubmodules(modulesOf(currentModule.trail)).filter(({ submodules }) => submodules.length === 0);
  const siblings = trailModules.filter(({ articles }) => articles.length > 0);
  const position = siblings.indexOf(currentModule);
  const [previous, next] = [siblings[position - 1], siblings[position + 1]];

  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={currentModule.href} />
      <header className="max-w-[820px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={owner.href} className="selo">{owner.title}</Link>
          {currentModule.parent && (
            <Link href={currentModule.parent.href} className="-my-2 rounded py-2 text-[15px] leading-6 font-semibold text-lilas hover:underline">
              {currentModule.parent.label}: {currentModule.parent.title}
            </Link>
          )}
          <p className="text-[15px] leading-6 font-semibold text-lilas">{currentModule.label}</p>
        </div>
        <h1 className="mt-3 text-[32px] leading-[1.15] font-extrabold tracking-[-0.03em] md:text-[42px]">
          {currentModule.title}
        </h1>
        {isGroup && (
          <p className="mt-3 text-[17px] leading-7 text-texto-2">
            {currentModule.submodules.length} submódulos e {currentModule.articles.length} artigos, na ordem de estudo.
          </p>
        )}
      </header>

      {isGroup && (
        <section aria-labelledby="submodulos" className="mt-10">
          <SectionTitle id="submodulos">Submódulos</SectionTitle>
          <ModuleList modules={currentModule.submodules} />
        </section>
      )}

      {currentModule.sections.map(({ title, subtitle, number, topics }, index) => {
        const id = number ? `secao-${number}` : `topicos-${index + 1}`;
        return (
          <section key={id} aria-labelledby={id} className="mt-10 scroll-mt-20">
            <SectionTitle id={id}>{title ? `${twoDigits(number!)}. ${title}` : "Tópicos"}</SectionTitle>
            {subtitle && <p className="mt-1 text-[17px] text-lilas">{subtitle}</p>}
            {topics.length > 0 ? (
              <ol className="topicos cartao-linha mt-4">
                {topics.map((topic) => <li key={topic.title}><TopicRow topic={topic} /></li>)}
              </ol>
            ) : (
              <p className="mt-4 text-texto-2">Em preparação.</p>
            )}
          </section>
        );
      })}

      {!isGroup && <Link
        href={recapHref(currentModule)}
        className="mt-10 flex items-center gap-4 rounded-cartao border border-verde/45 bg-verde-fundo p-5 hover:border-verde"
      >
        <ListChecks size={26} aria-hidden="true" className="shrink-0 text-verde" />
        <span className="min-w-0 flex-1">
          <span className="block text-[18px] leading-6 font-bold tracking-[-0.015em]">Resumo do módulo</span>
          <span className="mt-1 block leading-6 text-texto-2">O essencial de cada tópico em uma página só, para revisar.</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" className="seta shrink-0" />
      </Link>}

      {(previous || next) && (
        <nav aria-label="Outros módulos" className="mt-4 grid gap-3 text-texto-2 sm:grid-cols-2">
          {previous && <StepLink href={previous.href} title={previous.title} direction="previous" label={`Anterior: ${previous.label}`} />}
          {next && <StepLink href={next.href} title={next.title} direction="next" label={`Próximo: ${next.label}`} />}
        </nav>
      )}
    </div>
  );
}
