import type { Metadata } from "next";
import Link from "next/link";
import { allConcepts, allTracks, conceptHref, trackHref } from "@/content/catalog";
import { domains } from "@/content/domains";
import { tracks } from "@/content/tracks";
import { normalize } from "@/lib/search";

export const metadata: Metadata = {
  title: "Índice A–Z",
  description: "Todos os verbetes da enciclopédia em ordem alfabética, com siglas e nomes alternativos.",
};

interface IndexEntry {
  term: string;
  href: string;
  context: string;
  /** Preenchido nas remissões, como POO → Programação orientada a objetos. */
  seeAlso?: string;
}

/** Remissões úteis: descarta nomes que ficariam ao lado do próprio título. */
function crossReferences(title: string, aliases: string[]): string[] {
  const main = normalize(title);
  return aliases.filter((alias) => {
    const other = normalize(alias);
    return !main.startsWith(other) && !other.startsWith(main);
  });
}

const entries: IndexEntry[] = [
  ...allConcepts.map((concept) => ({
    title: concept.title,
    aliases: concept.aliases,
    href: conceptHref(concept.slug),
    context: concept.track ? tracks[concept.track].title : domains[concept.domain].title,
  })),
  ...allTracks.map((track) => ({
    title: track.title,
    aliases: track.aliases,
    href: trackHref(track.slug),
    context: domains[track.domain].title,
  })),
]
  .flatMap(({ title, aliases, href, context }): IndexEntry[] => [
    { term: title, href, context },
    ...crossReferences(title, aliases).map((term) => ({ term, href, context, seeAlso: title })),
  ])
  .sort((a, b) => normalize(a.term).localeCompare(normalize(b.term), "pt-BR"));

const letters = Map.groupBy(entries, (entry) => normalize(entry.term)[0].toUpperCase());

export default function IndexPage() {
  return (
    <div className="mx-auto max-w-[1120px] py-6 md:py-9">
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] md:text-[44px]">Índice A–Z</h1>
      <p className="mt-3 max-w-[60ch] text-[17px] leading-7 text-texto-2">
        Todos os verbetes em ordem alfabética. Siglas e nomes alternativos levam ao verbete principal.
      </p>

      <nav aria-label="Letras" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {[...letters.keys()].map((letter) => (
            <li key={letter}>
              <a
                href={`#letra-${letter}`}
                className="grid size-10 place-items-center rounded-lg border border-linha font-semibold hover:border-verde hover:text-verde"
              >
                {letter}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {[...letters].map(([letter, items]) => (
        <section key={letter} aria-labelledby={`letra-${letter}`} className="mt-9 border-t border-linha pt-5">
          <h2 id={`letra-${letter}`} className="text-[26px] leading-8 font-bold text-verde">{letter}</h2>
          <ul className="mt-3 columns-1 gap-8 sm:columns-2 lg:columns-3">
            {items.map((entry) => (
              <li key={`${entry.term}-${entry.href}`} className="break-inside-avoid pb-3">
                <Link href={entry.href} className="group block rounded">
                  <span className="block font-semibold group-hover:text-verde">{entry.term}</span>
                  <span className="block text-[14px] leading-5 text-texto-2">
                    {entry.seeAlso ? `ver ${entry.seeAlso}` : entry.context}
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
