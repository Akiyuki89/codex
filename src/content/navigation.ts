import {
  allDomains,
  domainHref,
  generalModulesOf,
  modulesOf,
  trackHref,
  tracksOf,
  withSubmodules,
  type Module,
} from "./catalog";
import { CAREERS_HREF, careerFamilies, careerHref, familyHref } from "./careers";
import type { DomainSlug } from "./types";

/** As áreas da biblioteca e a página de formações, que abre o menu. */
export type AreaSlug = DomainSlug | "formacoes";

export interface NavModule {
  /** Ex.: “Módulo IV”. */
  label: string;
  href: string;
  /** O módulo que contém este submódulo. */
  parent?: { label: string; href: string };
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
  slug: AreaSlug;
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
  withSubmodules(modules)
    .filter((module) => module.articles.length > 0)
    .map(({ label, href, parent, submodules, articles }) => ({
      label,
      href,
      ...(parent && { parent: { label: parent.label, href: parent.href } }),
      // Os artigos ficam só no submódulo, para cada um ter um lugar.
      articles: submodules.length > 0 ? {} : Object.fromEntries(articles.map(({ slug, title }) => [slug, title])),
    }));

const domainAreas = allDomains.map((domain): NavArea => ({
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

/** Cada grupo é um trecho da página de formações, e cada profissão ocupa o lugar de um módulo. */
const careersArea: NavArea = {
  slug: "formacoes",
  title: "Formações",
  label: "Formações",
  itemsLabel: "Grupos",
  href: CAREERS_HREF,
  items: careerFamilies.map(({ slug, title, careers }) => ({
    label: title,
    href: familyHref(slug),
    modules: careers.map((career) => ({ label: career.title, href: careerHref(career.slug), articles: {} })),
  })),
  modules: [],
};

/**
 * O menu e a trilha saem do catálogo: não há links para manter à mão.
 * Componentes do navegador não importam este arquivo, que levaria o catálogo inteiro junto:
 * o menu usa `menu.generated.json`, e o lugar da página vem de `<PagePlace>`.
 */
export const navigation: NavArea[] = [careersArea, ...domainAreas];

/** O que o menu desenha: as áreas e as tecnologias, sem os módulos e os artigos. */
export type MenuArea = Pick<NavArea, "slug" | "label" | "itemsLabel" | "href"> & { items: Pick<NavItem, "label" | "href">[] };

export const menu: MenuArea[] = navigation.map(({ slug, label, itemsLabel, href, items }) => ({
  slug,
  label,
  itemsLabel,
  href,
  items: items.map((item) => ({ label: item.label, href: item.href })),
}));
