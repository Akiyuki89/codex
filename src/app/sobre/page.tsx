import { Check, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { allowed, author, career, copyright, education, motto, needsPermission, reasons } from "@/content/about";
import { allConcepts, allTracks, conceptHref } from "@/content/catalog";
import { ABOUT_PAGE } from "@/lib/trail";

export const metadata: Metadata = {
  title: "Sobre o CODEX",
  description: `Quem criou o CODEX, por que ele existe e quais são os direitos autorais. Por ${author.name}.`,
};

const paragraph = "mt-4 max-w-[68ch] text-[17px] leading-7 text-texto-2";
const link = "font-semibold text-verde underline underline-offset-4 hover:no-underline";

export default function AboutPage() {
  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={ABOUT_PAGE.href} />
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">Sobre o CODEX</h1>
      <p className={paragraph}>
        O CODEX é uma enciclopédia de programação em português, criada por{" "}
        <strong className="text-texto">{author.name}</strong>. Hoje reúne{" "}
        {allConcepts.length.toLocaleString("pt-BR")} artigos e {allTracks.length} tecnologias, do primeiro
        programa à arquitetura de sistemas.
      </p>

      <section aria-labelledby="motivo" className="mt-10">
        <SectionTitle id="motivo">Por que o CODEX existe</SectionTitle>
        <p className={paragraph}>
          Quem estuda programação costuma juntar pedaços: um vídeo aqui, um artigo ali, uma documentação em inglês. Falta
          alguém dizer o que vem primeiro e explicar sem complicar.
        </p>
        <p className={paragraph}>
          O CODEX nasceu dos manuais de estudo que Akiyuki escreveu ao longo da carreira. A ideia foi reunir tudo em um só
          lugar, em ordem e em linguagem que qualquer pessoa entenda, sem perder a profundidade da área.
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {reasons.map(({ title, text }) => (
            <li key={title} className="cartao p-5">
              <h3 className="text-[18px] font-bold">{title}</h3>
              <p className="mt-2 text-[15.5px] leading-6 text-texto-2">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="autor" className="mt-10">
        <SectionTitle id="autor">Quem criou</SectionTitle>
        <p className={paragraph}>
          <strong className="text-texto">{author.name}</strong> é arquiteto de sistemas e líder de engenharia. Começou pela
          análise de dados, passou pelo front-end e pelo back-end e chegou à arquitetura e à liderança técnica. Trabalha
          com sistemas distribuídos, plataformas que atendem várias empresas e infraestrutura na AWS.
        </p>
        <p className={paragraph}>
          Em cada decisão técnica, procura equilibrar{" "}
          <Link href={conceptHref("as-5-variaveis")} className={link}>cinco variáveis</Link>: desempenho, escala, tempo,
          custo e complexidade. Nas palavras de Akiyuki:
        </p>
        <blockquote className="mt-5 max-w-[735px] border-l-2 border-verde pl-5 text-[18px] leading-8 font-semibold">
          “{motto}”
        </blockquote>
        <h3 className="mt-8 text-[20px] font-bold">Carreira</h3>
        <ol className="mt-5 ml-[6px] max-w-[760px] border-l border-linha-forte">
          {career.map(({ period, role, company, text }, index) => (
            <li key={role} className="relative pb-6 pl-6 last:pb-0">
              <span
                aria-hidden="true"
                className={`absolute top-[7px] -left-[6px] size-[11px] rounded-full border ${
                  index === 0 ? "border-verde bg-verde" : "border-lilas bg-fundo"
                }`}
              />
              <p className="text-[14.5px] text-lilas">{period}</p>
              <h4 className="mt-0.5 text-[17px] font-bold">
                {role} <span className="font-normal text-texto-2">na {company}</span>
              </h4>
              <p className="mt-1 text-[16px] leading-6 text-texto-2">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[16px] leading-6 text-texto-2">
          <strong className="text-texto">Formação:</strong> {education}.
        </p>
        <p className="mt-6 flex flex-wrap gap-3">
          <a href={author.portfolio} className="botao" target="_blank" rel="noreferrer">Portfólio</a>
          <a href={author.github} className="botao" target="_blank" rel="noreferrer">GitHub</a>
        </p>
      </section>

      <section aria-labelledby="como" className="mt-10">
        <SectionTitle id="como">Como foi feito</SectionTitle>
        <p className={paragraph}>
          A ideia, a organização e a direção do projeto são de Akiyuki, que também escreveu parte dos artigos. Outra parte,
          além do código do site e das animações, foi produzida com ajuda de inteligência artificial (Claude, da
          Anthropic), a pedido e sob a direção de Akiyuki.
        </p>
      </section>

      <section aria-labelledby="direitos" className="mt-10">
        <SectionTitle id="direitos">Direitos autorais</SectionTitle>
        <p className={paragraph}>
          <strong className="text-texto">{copyright}. Todos os direitos reservados.</strong> No Brasil, as obras
          intelectuais são protegidas pela{" "}
          <a
            href="https://www.planalto.gov.br/ccivil_03/leis/l9610.htm"
            className={link}
            target="_blank"
            rel="noreferrer"
          >
            Lei nº 9.610, de 1998
          </a>
          , mesmo sem registro.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="cartao p-5">
            <h3 className="text-[18px] font-bold">Você pode</h3>
            <ul className="mt-3 space-y-2">
              {allowed.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-6 text-texto-2">
                  <Check size={18} aria-hidden="true" className="mt-[3px] shrink-0 text-verde" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="cartao p-5">
            <h3 className="text-[18px] font-bold">Peça autorização antes de</h3>
            <ul className="mt-3 space-y-2">
              {needsPermission.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-6 text-texto-2">
                  <Lock size={18} aria-hidden="true" className="mt-[3px] shrink-0 text-lilas" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className={paragraph}>
          Para pedir autorização, fale com o autor pelo{" "}
          <a href={`${author.portfolio}/#contact`} className={link} target="_blank" rel="noreferrer">portfólio</a>. Os nomes e as marcas das
          tecnologias citadas pertencem aos seus donos, e os programas de código aberto seguem as próprias licenças.
        </p>
      </section>
    </div>
  );
}
