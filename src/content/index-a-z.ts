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

/** Primeiras letras do termo, ou só a primeira em casos como “C++” e “C index”. */
const prefixOf = (term: string, length: number) => normalize(term).match(/^[a-z]+/)?.[0].slice(0, length) ?? "";

export interface IndexPart {
  letter: string;
  /** Verbetes desta parte, agrupados pelo começo do termo. */
  groups: [prefix: string, entries: IndexEntry[]][];
}

/** Uma letra com milhares de verbetes pesava megabytes: cada parte leva até isto, sem partir um grupo. */
const PART_SIZE = 500;

/** Agrupa por duas letras, e por três quando o grupo sozinho passa do tamanho de uma página. */
const groupsOf = (list: IndexEntry[]) =>
  [...Map.groupBy(list, ({ term }) => prefixOf(term, 2))].flatMap(([prefix, group]) =>
    group.length > PART_SIZE ? [...Map.groupBy(group, ({ term }) => prefixOf(term, 3))] : [[prefix, group] as [string, IndexEntry[]]],
  );

/** Páginas do índice. A primeira parte fica em `c`; as seguintes, no começo do primeiro grupo, como `co`. */
export const indexParts = new Map<string, IndexPart>();
for (const [letter, list] of letters) {
  let part: IndexPart | undefined;
  let size = 0;
  for (const group of groupsOf(list)) {
    if (!part || size + group[1].length > PART_SIZE) {
      indexParts.set(part ? group[0] : letter, (part = { letter, groups: [] }));
      size = 0;
    }
    part.groups.push(group);
    size += group[1].length;
  }
}
