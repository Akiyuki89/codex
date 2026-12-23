import {
  allDomains,
  conceptHref,
  domainHref,
  generalModulesOf,
  modulesOf,
  trackHref,
  tracksOf,
  type Module,
} from "./catalog";
import type { DomainSlug } from "./types";

export interface NavArea {
  slug: DomainSlug;
  label: string;
  itemsLabel: string;
  href: string;
  /** Tecnologias mostradas ao expandir a área. */
  items: { label: string; href: string; pages: string[] }[];
  /** Todas as páginas da área, para marcar onde a pessoa está. */
  pages: string[];
}

/** Páginas dos módulos publicados e dos seus artigos. */
const pagesOf = (modules: Module[]) =>
  modules
    .filter((module) => module.articles.length > 0)
    .flatMap((module) => [module.href, ...module.articles.map((concept) => conceptHref(concept.slug))]);

/** O menu sai do catálogo: não há links para manter à mão. */
export const navigation: NavArea[] = allDomains.map((domain) => {
  const items = tracksOf(domain.slug).map((track) => ({
    label: track.title,
    href: trackHref(track.slug),
    pages: [trackHref(track.slug), ...pagesOf(modulesOf(track.slug))],
  }));
  return {
    slug: domain.slug,
    label: domain.menuLabel ?? domain.title,
    itemsLabel: domain.tracksLabel ?? "Tecnologias",
    href: domainHref(domain.slug),
    items,
    pages: [
      domainHref(domain.slug),
      ...items.flatMap((item) => item.pages),
      ...pagesOf(generalModulesOf(domain.slug)),
    ],
  };
});
