import { articlesOf, concepts, conceptHref, findTrack, modulesOf, ownerOf, stepOf, trackHref } from "./catalog";
import type { Career, StepSlug } from "./careers/types";
import type { ConceptSlug, TrailSlug } from "./types";

export interface PathStep {
  title: string;
  /** Onde o passo mora, como “React.js · Módulo IV · 12 artigos”. */
  context: string;
  /** Ausente enquanto o módulo não tem artigos. */
  href?: string;
}

const articles = (count: number) => (count === 0 ? "em preparação" : `${count} ${count === 1 ? "artigo" : "artigos"}`);

/** Título e endereço de um passo. Os módulos ganham link sozinhos quando são publicados. */
export function resolveStep(slug: StepSlug): PathStep {
  const track = findTrack(slug);
  if (track) return { title: track.title, context: `Tecnologia · ${articles(articlesOf(track.slug).length)}`, href: trackHref(track.slug) };

  const concept = concepts[slug as ConceptSlug];
  if (concept) return { title: concept.title, context: ownerOf(stepOf(concept).module).title, href: conceptHref(concept.slug) };

  const trail = slug.slice(0, slug.lastIndexOf("-")) as TrailSlug;
  const found = modulesOf(trail)?.find(({ href }) => href === `/modulos/${slug}`);
  if (!found) throw new Error(`Passo de formação sem página: ${slug}`);
  return {
    title: found.title,
    context: `${ownerOf(found).title} · ${found.label} · ${articles(found.articles.length)}`,
    href: found.articles.length > 0 ? found.href : undefined,
  };
}

export const stepCount = ({ path }: Career) => path.reduce((total, stage) => total + stage.steps.length, 0);
