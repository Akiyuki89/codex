import type { Metadata } from "next";
import Link from "next/link";
import { allDomains, domainHref } from "@/content/catalog";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <div className="max-w-[720px] py-12">
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[42px]">
        Página não encontrada
      </h1>
      <p className="mt-4 text-[17px] leading-7 text-texto-2">
        Este endereço não corresponde a nenhuma página da biblioteca. Use a busca ou
        escolha uma área.
      </p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {allDomains.map((domain) => (
          <li key={domain.slug}>
            <Link href={domainHref(domain.slug)} className="botao">{domain.title}</Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="botao botao-principal mt-8">Voltar à biblioteca</Link>
    </div>
  );
}
