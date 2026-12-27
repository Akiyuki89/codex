import {
  allDomains,
  domainHref,
  generalModulesOf,
  modulesOf,
  trackHref,
  tracksOf,
  type Module,
} from "./catalog";
import type { DomainSlug } from "./types";

export interface NavModule {
  /** Ex.: “Módulo IV”. */
  label: string;
  href: string;
  /** Título de cada artigo, pelo slug. */
  articles: Record<string, string>;
}

/** Tecnologia mostrada ao expandir a área. */
export interface NavItem {
  label: string;
  href: string;
  modules: NavModule[];
}

export interface NavArea {
  slug: DomainSlug;
  title: string;
  /** Nome no menu, que pode ser mais curto que o título. */
  label: string;
  itemsLabel: string;
  href: string;
  items: NavItem[];
  /** Módulos de conceitos gerais da área. */
  modules: NavModule[];
}

/** Só os módulos publicados, que são os que têm página. */
const navModules = (modules: Module[]): NavModule[] =>
  modules
    .filter((module) => module.articles.length > 0)
    .map(({ label, href, articles }) => ({
      label,
      href,
      articles: Object.fromEntries(articles.map(({ slug, title }) => [slug, title])),
    }));

/**
 * O menu e a trilha saem do catálogo: não há links para manter à mão.
 * No navegador, use `navigation-tree.ts`: importar este arquivo levaria o catálogo inteiro junto.
 */
export const navigation: NavArea[] = allDomains.map((domain) => ({
  slug: domain.slug,
  title: domain.title,
  label: domain.menuLabel ?? domain.title,
  itemsLabel: domain.tracksLabel ?? "Tecnologias",
  href: domainHref(domain.slug),
  items: tracksOf(domain.slug).map((track) => ({
    label: track.title,
    href: trackHref(track.slug),
    modules: navModules(modulesOf(track.slug)),
  })),
  modules: navModules(generalModulesOf(domain.slug)),
}));
