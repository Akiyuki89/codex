import type { Metadata } from "next";
import Link from "next/link";
import { letters } from "@/content/index-a-z";
import { INDEX_PAGE, letterLabel, OTHER_LETTERS } from "@/lib/trail";

export const metadata: Metadata = {
  title: "Índice A–Z",
  description: "Todos os verbetes da enciclopédia em ordem alfabética, com siglas e nomes alternativos.",
};

export default function IndexPage() {
  return (
    <div className="mx-auto max-w-[1120px] py-6 md:py-9">
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">Índice A–Z</h1>
      <p className="mt-3 max-w-[60ch] text-[17px] leading-7 text-texto-2">
        Todos os verbetes em ordem alfabética. Escolha uma letra. Siglas e nomes alternativos levam ao verbete principal.
      </p>
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {[...letters].map(([slug, entries]) => (
          <li key={slug}>
            <Link href={`${INDEX_PAGE.href}/${slug}`} prefetch={false} aria-label={`${letterLabel(slug)}, ${entries.length} verbetes`} className="cartao px-4 py-3">
              <span className="block text-[30px] leading-9 font-extrabold text-verde">
                {slug === OTHER_LETTERS ? "0–9" : slug.toUpperCase()}
              </span>
              <span className="block text-[14.5px] text-texto-2">
                {entries.length.toLocaleString("pt-BR")} {entries.length === 1 ? "verbete" : "verbetes"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
