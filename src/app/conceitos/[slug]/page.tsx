import { ArrowLeft, ArrowRight, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CodeExample } from "@/components/article/code-example";
import { Contents } from "@/components/article/contents";
import { Markdown } from "@/components/article/markdown";
import { RichText } from "@/components/article/rich-text";
import { DataDiagram } from "@/components/diagrams/data-diagram";
import { visuals } from "@/components/diagrams/registry";
import { SectionTitle } from "@/components/section-title";
import {
  allConcepts,
  conceptHref,
  concepts,
  findConcept,
  ownerOf,
  stepOf,
  twoDigits,
} from "@/content/catalog";
import { domains } from "@/content/domains";
import { headingId, headingsOf, readText } from "@/content/texts";
import type { Concept, GuidedConcept } from "@/content/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return allConcepts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/conceitos/[slug]">): Promise<Metadata> {
  const concept = findConcept((await params).slug);
  return concept ? { title: concept.title, description: concept.summary } : {};
}

const guidedSections = [
  ["o-que-e", "O que é"],
  ["problema", "Qual problema resolve"],
  ["como-funciona", "Como funciona"],
  ["exemplo", "Exemplo prático"],
  ["quando-usar", "Quando usar"],
  ["limitacoes", "Limitações"],
  ["erro-comum", "Erro comum"],
] as const;

const guidedTitles: Record<string, string> = Object.fromEntries(guidedSections);

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <div className="mb-4"><SectionTitle id={id}>{title}</SectionTitle></div>
      {children}
    </section>
  );
}

function ConceptVisual({ visual }: { visual: GuidedConcept["visual"] }) {
  if (typeof visual !== "string") return <DataDiagram visual={visual} />;
  const { Component, interactive, compact } = visuals[visual];
  if (interactive) return <Component />;
  return (
    <div className={`mx-auto ${compact ? "max-w-[360px]" : "max-w-[540px]"}`}><Component /></div>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => <p key={item}><RichText>{item}</RichText></p>)}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-verde">
      {items.map((item) => <li key={item}><RichText>{item}</RichText></li>)}
    </ul>
  );
}

function GuidedSection({ id, children }: { id: (typeof guidedSections)[number][0]; children: ReactNode }) {
  return <Section id={id} title={guidedTitles[id]}>{children}</Section>;
}

function GuidedBody({ concept }: { concept: GuidedConcept }) {
  return (
    <>
      <figure className="mt-7">
        <div className="cartao p-4 md:p-6">
          <ConceptVisual visual={concept.visual} />
        </div>
        <figcaption className="mt-3 text-[15px] leading-6">{concept.visualCaption}</figcaption>
      </figure>

      <GuidedSection id="o-que-e"><Paragraphs items={concept.whatItIs} /></GuidedSection>
      <GuidedSection id="problema"><Paragraphs items={concept.problem} /></GuidedSection>
      <GuidedSection id="como-funciona">
        <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-verde">
          {concept.howItWorks.map((step) => <li key={step} className="pl-1"><RichText>{step}</RichText></li>)}
        </ol>
      </GuidedSection>

      <GuidedSection id="exemplo">
        <p className="mb-4"><RichText>{concept.example.intro}</RichText></p>
        <CodeExample samples={concept.example.samples} />
        <h3 className="mt-5 mb-2 text-[17px] font-bold text-texto">Resultado esperado</h3>
        <pre
          tabIndex={0}
          role="region"
          aria-label="Resultado esperado"
          className="overflow-x-auto rounded-cartao border border-verde/40 bg-superficie p-4 font-mono text-[14px] leading-[1.65] text-texto"
        >
          {concept.example.result}
        </pre>
        <p className="mt-4"><RichText>{concept.example.explanation}</RichText></p>
      </GuidedSection>

      <GuidedSection id="quando-usar"><Bullets items={concept.whenToUse} /></GuidedSection>
      <GuidedSection id="limitacoes"><Bullets items={concept.limitations} /></GuidedSection>

      <GuidedSection id="erro-comum">
        <div className="rounded-cartao border border-lilas/45 bg-lilas-fundo p-5">
          <h3 className="flex items-start gap-3 text-[18px] font-bold text-texto">
            <TriangleAlert size={20} aria-hidden="true" className="mt-1 shrink-0 text-lilas" />
            {concept.commonMistake.title}
          </h3>
          <p className="mt-2"><RichText>{concept.commonMistake.description}</RichText></p>
          {concept.commonMistake.sample && (
            <div className="mt-4 text-texto"><CodeExample samples={[concept.commonMistake.sample]} /></div>
          )}
        </div>
      </GuidedSection>
    </>
  );
}

function StepLink({ concept, direction }: { concept: Concept; direction: "previous" | "next" }) {
  const isNext = direction === "next";
  const Icon = isNext ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={conceptHref(concept.slug)}
      rel={isNext ? "next" : "prev"}
      className={`cartao flex items-center gap-4 p-4 ${isNext ? "justify-between sm:col-start-2" : ""}`}
    >
      {!isNext && <Icon size={19} aria-hidden="true" className="shrink-0 text-verde" />}
      <span>
        <span className="block text-[14px] leading-5">{isNext ? "Próximo tópico" : "Tópico anterior"}</span>
        <span className="block font-bold text-texto">{concept.title}</span>
      </span>
      {isNext && <Icon size={19} aria-hidden="true" className="seta shrink-0" />}
    </Link>
  );
}

export default async function ConceptPage({ params }: PageProps<"/conceitos/[slug]">) {
  const concept = findConcept((await params).slug);
  if (!concept) notFound();

  const { module: currentModule, section, topic, previous, next } = stepOf(concept);
  const owner = ownerOf(currentModule);
  const text = "authored" in concept ? readText(concept.slug) : undefined;
  const contents = [
    ...(text ? headingsOf(text).map((title) => ({ id: headingId(title), title })) : guidedSections.map(([id, title]) => ({ id, title }))),
    { id: "relacionados", title: "Conceitos relacionados" },
  ];

  return (
    <div className="mx-auto flex max-w-[1120px] gap-14 py-6 md:py-9">
      <article className="min-w-0 max-w-[780px] flex-1 text-[17px] leading-7 text-texto-2">
        <header>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href={owner.href}
              className="inline-flex min-h-[30px] items-center rounded-full border border-verde px-3 text-[14px] font-semibold text-verde hover:bg-verde-fundo"
            >
              {owner.title}
            </Link>
            <p className="text-[15px] leading-6">
              <Link href={currentModule.href} className="rounded font-semibold text-lilas hover:underline">
                {currentModule.label}
              </Link>
              {section.title && ` · ${twoDigits(section.number!)}. ${section.title}`}
              {topic.number ? ` · tópico ${twoDigits(topic.number)}` : " · abertura"}
            </p>
          </div>
          <h1 className="mt-3 text-[34px] leading-[1.1] font-extrabold tracking-[-0.03em] text-texto md:text-[44px]">
            {concept.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-[19px] leading-8">{concept.summary}</p>
          <Contents items={contents} compact />
        </header>

        {"authored" in concept ? <Markdown>{text!}</Markdown> : <GuidedBody concept={concept} />}

        {(previous || next) && (
          <nav aria-label="Ordem de estudo" className="mt-10 grid gap-3 sm:grid-cols-2">
            {previous && <StepLink concept={previous} direction="previous" />}
            {next && <StepLink concept={next} direction="next" />}
          </nav>
        )}

        <Section id="relacionados" title="Conceitos relacionados">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {concept.related.map((slug) => (
              <li key={slug}>
                <Link href={conceptHref(slug)} className="cartao flex h-full items-center justify-between gap-3 p-4">
                  <span>
                    <span className="block font-bold text-texto">{concepts[slug].title}</span>
                    <span className="block text-[14px] leading-5">{domains[concepts[slug].domain].title}</span>
                  </span>
                  <ArrowRight size={19} aria-hidden="true" className="seta shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </article>

      <Contents items={contents} />
    </div>
  );
}
