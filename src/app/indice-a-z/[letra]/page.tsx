import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { LetterNav } from "@/components/letter-nav";
import { PagePlace } from "@/components/shell/page-place";
import { letters } from "@/content/index-a-z";
import { normalize } from "@/lib/search";
import { INDEX_PAGE, letterLabel } from "@/lib/trail";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...letters.keys()].map((letra) => ({ letra }));
}

export async function generateMetadata({ params }: PageProps<"/indice-a-z/[letra]">): Promise<Metadata> {
  const label = letterLabel((await params).letra);
  return { title: `Índice A–Z: ${label}`, description: `Verbetes da enciclopédia: ${label}.` };
}

/** Duas primeiras letras do termo, ou só a primeira em casos como “C++” e “C index”. */
const prefixOf = (term: string) => normalize(term).match(/^[a-z]{1,2}/)?.[0] ?? "";

const capitalized = (prefix: string) => prefix.charAt(0).toUpperCase() + prefix.slice(1);

export default async function LetterPage({ params }: PageProps<"/indice-a-z/[letra]">) {
  const { letra } = await params;
  const entries = letters.get(letra);
  if (!entries) notFound();
  const groups = [...Map.groupBy(entries, ({ term }) => prefixOf(term))];

  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={`${INDEX_PAGE.href}/${letra}`} />
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">{letterLabel(letra)}</h1>
      <p className="mt-3 text-[17px] leading-7 text-texto-2">
        {entries.length.toLocaleString("pt-BR")} {entries.length === 1 ? "verbete" : "verbetes"} do Índice A–Z.
      </p>
      <LetterNav current={letra} />
      {groups.length > 1 && (
        <nav
          aria-label="Começo do termo"
          className="sticky top-(--altura-topo) z-10 -mx-(--margem) mt-6 overflow-x-auto bg-fundo/95 px-(--margem) backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-1 py-1.5">
            {groups.map(([prefix]) => (
              <li key={prefix}>
                <a
                  href={`#${prefix}`}
                  className="grid h-10 min-w-10 place-items-center rounded-lg px-2 text-[15px] font-semibold text-texto-2 hover:bg-superficie-2 hover:text-verde"
                >
                  {capitalized(prefix)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className={groups.length > 1 ? "" : "mt-6"}>
        {groups.map(([prefix, group]) => (
          <section
            key={prefix}
            id={prefix || undefined}
            aria-labelledby={prefix ? `termos-${prefix}` : undefined}
            aria-label={prefix ? undefined : "Verbetes"}
            className="verbetes"
            style={{ "--itens": group.length } as CSSProperties}
          >
            {prefix && <h2 id={`termos-${prefix}`}>{capitalized(prefix)}</h2>}
            <ul>
              {group.map((entry) => (
                <li key={`${entry.term}-${entry.href}`}>
                  <Link href={entry.href} prefetch={false}>
                    {entry.term}
                    <small>{entry.seeAlso ? `ver ${entry.seeAlso}` : entry.context}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
