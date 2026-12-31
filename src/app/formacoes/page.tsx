import type { Metadata } from "next";
import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { stepCount } from "@/content/career-steps";
import { allCareers, careerFamilies, careerHref, CAREERS_HREF, familyHref, findCareer, tastes } from "@/content/careers";

export const metadata: Metadata = {
  title: "Formações",
  description: `${allCareers.length} profissões da área de tecnologia: o que cada uma faz e a trilha de estudo para chegar lá.`,
};

export default function CareersPage() {
  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={CAREERS_HREF} />
      <header className="max-w-[760px]">
        <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">Formações</h1>
        <p className="mt-2 text-[19px] leading-7 text-verde">Escolha uma profissão e siga a trilha até ela.</p>
        <div className="mt-5 space-y-4 text-[17px] leading-7 text-texto-2">
          <p>
            São {allCareers.length} profissões da área de tecnologia. Cada página conta o que a pessoa faz, para que a função
            existe, por onde se costuma entrar e quais conceitos estudar, em ordem. Clique em um conceito e você vai direto
            para ele no CODEX.
          </p>
          <p>
            As trilhas são uma sugestão. Os nomes mudam de empresa para empresa, e uma vaga pode pedir mais ou menos do que
            está aqui.
          </p>
        </div>
      </header>

      <nav aria-label="Grupos de formações" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {careerFamilies.map(({ slug, title }) => (
            <li key={slug}><Link href={familyHref(slug)} className="botao">{title}</Link></li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="por-onde-comecar" className="mt-10">
        <SectionTitle id="por-onde-comecar">Ainda não sabe qual?</SectionTitle>
        <p className="mt-3 text-[17px] leading-7 text-texto-2">Comece pelo que você gosta de fazer.</p>
        <dl className="topicos cartao-linha mt-4">
          {tastes.map(({ taste, careers }) => (
            <div key={taste} className="gosto">
              <dt className="font-semibold">{taste}</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {careers.map((slug) => (
                  <Link key={slug} href={careerHref(slug)} className="py-1.5 text-verde underline-offset-4 hover:underline">
                    {findCareer(slug)!.title}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {careerFamilies.map(({ slug, title, description, careers }) => (
        <section key={slug} id={slug} aria-labelledby={`${slug}-titulo`} className="mt-12">
          <SectionTitle id={`${slug}-titulo`}>{title}</SectionTitle>
          <p className="mt-1 text-[17px] leading-7 text-lilas">{description}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {careers.map((career) => (
              <li key={career.slug}>
                <Link href={careerHref(career.slug)} className="cartao cartao-linha flex h-full flex-col p-4">
                  <h3 className="text-[18px] leading-6 font-bold tracking-[-0.015em]">{career.title}</h3>
                  <p className="mt-2 mb-3 text-[15.5px] leading-6 text-texto-2">{career.summary}</p>
                  <span className="mt-auto text-[14px] text-verde">
                    {career.path.length} etapas, {stepCount(career)} passos
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
