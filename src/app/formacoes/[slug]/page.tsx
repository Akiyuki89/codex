import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { resolveStep, stepCount } from "@/content/career-steps";
import { allCareers, careerHref, familyHref, familyOf, findCareer } from "@/content/careers";
import type { Stage } from "@/content/careers/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return allCareers.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/formacoes/[slug]">): Promise<Metadata> {
  const career = findCareer((await params).slug);
  return career ? { title: career.title, description: career.summary } : {};
}

function StageSteps({ stage }: { stage: Stage }) {
  return (
    <ol className="topicos passos cartao-linha mt-4">
      {stage.steps.map((slug, index) => {
        const { title, context, href } = resolveStep(slug);
        const content = (
          <>
            <span className="topico-numero">{String(index + 1).padStart(2, "0")}</span>
            <span>
              {href ? <strong>{title}</strong> : <span className="block">{title}</span>}
              <span className="text-[15px]">
                {slug === stage.project && <span className="font-semibold text-lilas">Projeto para praticar · </span>}
                {context}
              </span>
            </span>
          </>
        );
        return (
          <li key={slug}>
            {href ? (
              <Link href={href} className="topico">
                {content}
                <ArrowRight size={20} aria-hidden="true" className="seta self-center" />
              </Link>
            ) : (
              <div className="topico">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default async function CareerPage({ params }: PageProps<"/formacoes/[slug]">) {
  const career = findCareer((await params).slug);
  if (!career) notFound();
  const family = familyOf(career);

  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={careerHref(career.slug)} />
      <header className="max-w-[760px]">
        <Link href={familyHref(family.slug)} className="selo">{family.title}</Link>
        <h1 className="mt-3 text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">{career.title}</h1>
        <p className="mt-2 text-[19px] leading-7 text-verde">{career.summary}</p>
        <p className="mt-4 text-[15.5px] leading-6 text-texto-2">
          <span className="font-semibold text-texto">Também aparece como:</span> {career.aliases.join(", ")}.
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="para-que-serve">
          <SectionTitle id="para-que-serve">Para que serve</SectionTitle>
          <p className="mt-4 text-[17px] leading-7 text-texto-2">{career.purpose}</p>
          <h3 className="mt-6 text-[18px] font-bold">Por onde entrar</h3>
          <p className="mt-2 text-[17px] leading-7 text-texto-2">{career.entry}</p>
        </section>
        <section aria-labelledby="o-que-faz">
          <SectionTitle id="o-que-faz">O que faz no dia a dia</SectionTitle>
          <ul className="topicos cartao-linha mt-4">
            {career.tasks.map((task) => <li key={task} className="px-5 py-3 leading-6 text-texto-2">{task}</li>)}
          </ul>
        </section>
      </div>

      <section aria-labelledby="trilha" className="mt-12">
        <SectionTitle id="trilha">Trilha para chegar lá</SectionTitle>
        <p className="mt-3 max-w-[760px] text-[17px] leading-7 text-texto-2">
          São {career.path.length} etapas e {stepCount(career)} passos. Siga a ordem se está começando, ou pule para a etapa
          em que você já se reconhece. Cada passo abre a página dele no CODEX.
        </p>
        <ol className="trilha mt-7">
          {career.path.map((stage, index) => (
            <li key={stage.title}>
              <span aria-hidden="true" className="trilha-numero">{index + 1}</span>
              <h3 className="text-[21px] leading-7 font-bold tracking-[-0.02em]">{stage.title}</h3>
              <p className="mt-1 text-[16.5px] leading-6 text-texto-2">{stage.goal}</p>
              <StageSteps stage={stage} />
            </li>
          ))}
        </ol>
      </section>

      {career.beyond && (
        <section aria-labelledby="fora" className="mt-12">
          <SectionTitle id="fora">Estude também fora do CODEX</SectionTitle>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-[17px] leading-7 text-texto-2 marker:text-lilas">
            {career.beyond.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      <section aria-labelledby="parecidas" className="mt-12">
        <SectionTitle id="parecidas">Não confunda com</SectionTitle>
        <ul className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {career.similar.map(({ career: slug, difference }) => (
            <li key={slug}>
              <Link href={careerHref(slug)} className="cartao cartao-linha block h-full p-4">
                <h3 className="text-[18px] leading-6 font-bold tracking-[-0.015em]">{findCareer(slug)!.title}</h3>
                <p className="mt-2 text-[15.5px] leading-6 text-texto-2">{difference[0].toUpperCase() + difference.slice(1)}.</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
