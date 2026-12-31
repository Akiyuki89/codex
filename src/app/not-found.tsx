import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { allDomains, domainHref } from "@/content/catalog";
import { INDEX_PAGE } from "@/lib/trail";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path="/nao-encontrada" />
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-[60ch] text-[17px] leading-7 text-texto-2">
        Este endereço não corresponde a nenhuma página da biblioteca. Use a busca ou escolha uma área.
      </p>
      <p className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="botao botao-principal">Voltar à biblioteca</Link>
        <Link href={INDEX_PAGE.href} className="botao">{INDEX_PAGE.label}</Link>
      </p>
      <nav aria-labelledby="areas" className="mt-10">
        <SectionTitle id="areas">Áreas</SectionTitle>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {allDomains.map((domain) => (
            <li key={domain.slug}>
              <Link
                href={domainHref(domain.slug)}
                className="cartao cartao-linha flex h-full items-center justify-between gap-3 px-4 py-3 font-semibold"
              >
                {domain.title}
                <ArrowRight size={18} aria-hidden="true" className="seta shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
