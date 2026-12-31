import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contents } from "@/components/article/contents";
import { RichText } from "@/components/article/rich-text";
import { StepLink } from "@/components/article/step-link";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { conceptHref, findModule, ownerOf, recapHref, recapSlugs, stepOf, twoDigits } from "@/content/catalog";
import { recapsOf } from "@/content/recaps";

export const dynamicParams = false;

export const generateStaticParams = () => recapSlugs.map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/modulos/[slug]/resumo">): Promise<Metadata> {
  const currentModule = findModule((await params).slug);
  if (!currentModule) return {};
  const owner = ownerOf(currentModule);
  return {
    title: `Resumo: ${owner.title}, ${currentModule.label}`,
    description: `O essencial de cada tópico de ${currentModule.title}, para revisar.`,
  };
}

export default async function RecapPage({ params }: PageProps<"/modulos/[slug]/resumo">) {
  const currentModule = findModule((await params).slug);
  if (!currentModule) notFound();

  const owner = ownerOf(currentModule);
  const sections = currentModule.sections
    .map((section) => {
      const topics = section.topics.flatMap(({ title, number, concept }) => (concept ? [{ title, number, slug: concept.slug }] : []));
      const recaps = recapsOf(topics.map(({ slug }) => slug));
      return { ...section, topics: topics.map((topic, index) => ({ ...topic, points: recaps[index] })) };
    })
    .filter(({ topics }) => topics.length > 0);
  const isIncomplete = currentModule.sections.some(({ topics }) => topics.length === 0 || topics.some(({ concept }) => !concept));
  const topics = sections.flatMap((section) => section.topics);
  const titled = sections.flatMap(({ title, number }) => (title ? [{ id: `secao-${number}`, title }] : []));
  const contents = titled.length > 0 ? titled : topics.map(({ slug, title }) => ({ id: slug, title }));

  const last = currentModule.articles.at(-1)!;
  const { next } = stepOf(last);

  return (
    <div className="coluna flex justify-between gap-12 py-6 md:py-9">
      <PagePlace path={recapHref(currentModule)} />
      <article className="min-w-0 max-w-[770px] flex-1 text-[17px] leading-7 text-texto-2">
        <header>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href={owner.href}
              className="selo"
            >
              {owner.title}
            </Link>
            <Link href={currentModule.href} className="-my-2 rounded py-2 text-[15px] leading-6 font-semibold text-lilas hover:underline">
              {currentModule.label}: {currentModule.title}
            </Link>
          </div>
          <h1 className="mt-3 text-[34px] leading-[1.1] font-extrabold tracking-[-0.03em] text-texto md:text-[44px]">
            Resumo do módulo
          </h1>
          <p className="mt-3 max-w-[60ch] text-[19px] leading-8">
            O essencial de cada tópico, para revisar. Se algo não ficou claro, clique no título e volte ao artigo.
          </p>
          {isIncomplete && <p className="mt-2">Os tópicos em preparação entram aqui quando forem publicados.</p>}
          {contents.length > 1 && <Contents items={contents} compact />}
        </header>

        {sections.map(({ title, number, topics }) => (
          <section key={number ?? "topicos"} aria-labelledby={title && `secao-${number}`} className="mt-10">
            {title && <SectionTitle id={`secao-${number}`}>{`${twoDigits(number!)}. ${title}`}</SectionTitle>}
            <ol className="mt-4 space-y-3">
              {topics.map(({ slug, title, number, points }) => (
                <li key={slug} className="rounded-cartao border border-linha bg-superficie p-5">
                  <h3 id={slug} className="flex gap-2.5 text-[18px] leading-7 font-bold text-texto">
                    {number && <span className="shrink-0 font-mono text-[15px] text-verde">{twoDigits(number)}.</span>}
                    <Link href={conceptHref(slug)} className="-my-1.5 rounded py-1.5 hover:text-verde hover:underline">{title}</Link>
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[16px] leading-[26px] marker:text-verde">
                    {points.map((point) => <li key={point}><RichText>{point}</RichText></li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <nav aria-label="Ordem de estudo" className="mt-10 grid gap-3 sm:grid-cols-2">
          <StepLink href={conceptHref(last.slug)} title={last.title} direction="previous" />
          {next && <StepLink href={conceptHref(next.slug)} title={next.title} direction="next" label="Próximo módulo" />}
        </nav>
      </article>

      {contents.length > 1 && <Contents items={contents} />}
    </div>
  );
}
