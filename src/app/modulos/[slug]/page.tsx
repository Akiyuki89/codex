import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionTitle } from "@/components/section-title";
import { conceptHref, ownerOf, publishedModules, twoDigits, type Topic } from "@/content/catalog";

export const dynamicParams = false;

const slugOf = (href: string) => href.split("/").pop()!;
const findModule = (slug: string) => publishedModules.find((module) => slugOf(module.href) === slug);

export function generateStaticParams() {
  return publishedModules.map(({ href }) => ({ slug: slugOf(href) }));
}

export async function generateMetadata({ params }: PageProps<"/modulos/[slug]">): Promise<Metadata> {
  const currentModule = findModule((await params).slug);
  if (!currentModule) return {};
  const owner = ownerOf(currentModule);
  return {
    title: `${owner.title}, ${currentModule.label}: ${currentModule.title}`,
    description: `Tópicos do ${currentModule.label} de ${owner.title}, na ordem de estudo.`,
  };
}

function TopicRow({ topic: { title, number, concept } }: { topic: Topic }) {
  const marker = <span className="w-8 shrink-0 font-mono text-[15px]">{number && `${twoDigits(number)}.`}</span>;
  if (!concept) {
    return (
      <div className="flex items-baseline gap-2 px-4 py-1.5 text-texto-2">
        {marker}
        <span>{title}<span className="sr-only"> (em preparação)</span></span>
      </div>
    );
  }
  return (
    <Link href={conceptHref(concept.slug)} className="cartao my-1.5 flex items-baseline gap-2 px-4 py-3">
      <span className="text-verde">{marker}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] leading-6 font-bold tracking-[-0.015em]">{title}</span>
        <span className="mt-1 block leading-6 text-texto-2">{concept.summary}</span>
      </span>
      <ArrowRight size={20} aria-hidden="true" className="seta shrink-0 self-center" />
    </Link>
  );
}

export default async function ModulePage({ params }: PageProps<"/modulos/[slug]">) {
  const currentModule = findModule((await params).slug);
  if (!currentModule) notFound();

  const owner = ownerOf(currentModule);
  const isIncomplete = currentModule.sections.some(
    ({ topics }) => topics.length === 0 || topics.some((topic) => !topic.concept),
  );

  return (
    <div className="mx-auto max-w-[1120px] py-6 md:py-9">
      <header className="max-w-[820px]">
        <Link
          href={owner.href}
          className="inline-flex min-h-[30px] items-center rounded-full border border-verde px-3 text-[14px] font-semibold text-verde hover:bg-verde-fundo"
        >
          {owner.title}
        </Link>
        <h1 className="mt-3 text-[32px] leading-[1.15] font-extrabold tracking-[-0.03em] text-balance md:text-[42px]">
          {currentModule.label} — {currentModule.title}
        </h1>
        {isIncomplete && (
          <p className="mt-4 text-[17px] leading-7 text-texto-2">
            Os tópicos sem destaque ainda estão em preparação.
          </p>
        )}
      </header>

      {currentModule.sections.map(({ title, number, topics }, index) => {
        const id = `secao-${number ?? index + 1}`;
        return (
          <section key={id} aria-labelledby={id} className="mt-10 scroll-mt-20">
            <SectionTitle id={id}>{title ? `${twoDigits(number!)}. ${title}` : "Tópicos"}</SectionTitle>
            {topics.length > 0 ? (
              <ol className="mt-4">
                {topics.map((topic) => <li key={topic.title}><TopicRow topic={topic} /></li>)}
              </ol>
            ) : (
              <p className="mt-4 px-4 text-texto-2">Em preparação.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
