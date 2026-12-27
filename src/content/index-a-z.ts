import { allConcepts, allTracks, conceptHref, trackHref } from "./catalog";
import { domains } from "./domains";
import { tracks } from "./tracks";
import { normalize } from "@/lib/search";
import { OTHER_LETTERS } from "@/lib/trail";

export interface IndexEntry {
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

/** Verbetes por página do índice: `a` a `z`, e números e símbolos juntos. */
export const letters: Map<string, IndexEntry[]> = Map.groupBy(entries, ({ term }) => {
  const first = normalize(term)[0];
  return /[a-z]/.test(first) ? first : OTHER_LETTERS;
});
