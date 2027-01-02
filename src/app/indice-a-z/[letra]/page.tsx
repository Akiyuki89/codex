import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { LetterNav } from "@/components/letter-nav";
import { PagePlace } from "@/components/shell/page-place";
import { indexParts, letters } from "@/content/index-a-z";
import { INDEX_PAGE, letterLabel } from "@/lib/trail";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...indexParts.keys()].map((letra) => ({ letra }));
}

export async function generateMetadata({ params }: PageProps<"/indice-a-z/[letra]">): Promise<Metadata> {
  const label = letterLabel((await params).letra);
  return { title: `Índice A–Z: ${label}`, description: `Verbetes da enciclopédia: ${label}.` };
}

const capitalized = (prefix: string) => prefix.charAt(0).toUpperCase() + prefix.slice(1);

export default async function LetterPage({ params }: PageProps<"/indice-a-z/[letra]">) {
  const { letra } = await params;
  const part = indexParts.get(letra);
  if (!part) notFound();
  const { letter, groups } = part;
  const total = letters.get(letter)!.length;
  // Todos os começos da letra, inclusive os que estão em outra parte.
  const prefixes = [...indexParts].flatMap(([slug, other]) =>
    other.letter === letter
      ? other.groups.map(([prefix]) => ({ prefix, href: slug === letra ? `#${prefix}` : `${INDEX_PAGE.href}/${slug}#${prefix}` }))
      : [],
  );

  return (
    <div className="coluna py-6 md:py-9">
      <PagePlace path={`${INDEX_PAGE.href}/${letra}`} />
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">{letterLabel(letra)}</h1>
      <p className="mt-3 text-[17px] leading-7 text-texto-2">
        {total.toLocaleString("pt-BR")} {total === 1 ? "verbete" : "verbetes"} do Índice A–Z.
      </p>
      <LetterNav current={letter} />
      {prefixes.length > 1 && (
        <nav
          aria-label="Começo do termo"
          className="sticky top-(--altura-topo) z-10 -mx-(--margem) mt-6 overflow-x-auto bg-fundo/95 px-(--margem) backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-1 py-1.5">
            {prefixes.map(({ prefix, href }) => (
              <li key={prefix}>
                <a
                  href={href}
                  aria-current={groups.some(([own]) => own === prefix) ? "true" : undefined}
                  className="grid h-10 min-w-10 place-items-center rounded-lg px-2 text-[15px] font-semibold text-texto-2 hover:bg-superficie-2 hover:text-verde aria-[current=true]:text-texto"
                >
                  {capitalized(prefix)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className={prefixes.length > 1 ? "" : "mt-6"}>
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
