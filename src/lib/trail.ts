import type { AreaSlug, NavArea, NavItem, NavModule } from "@/content/navigation";

export const INDEX_PAGE = { label: "Índice A–Z", href: "/indice-a-z" };
export const ABOUT_PAGE = { label: "Sobre o CODEX", href: "/sobre" };
/** Páginas que não pertencem a nenhuma área. */
const loosePages = [INDEX_PAGE, ABOUT_PAGE];

/** Página do índice que junta números e símbolos. */
export const OTHER_LETTERS = "0-9";
/** `a` vira “Letra A”, e `co`, uma parte da letra C, “Letra C, desde Co”. */
export function letterLabel(slug: string): string {
  if (slug === OTHER_LETTERS) return "0–9 e símbolos";
  const letter = slug[0].toUpperCase();
  return slug.length > 1 ? `Letra ${letter}, desde ${letter}${slug.slice(1)}` : `Letra ${letter}`;
}

const articleHref = (slug: string) => `/conceitos/${slug}`;

interface FoundPlace {
  area: NavArea;
  /** Tecnologia, quando a página pertence a uma. */
  item?: NavItem;
  module?: NavModule;
  /** Título do artigo aberto, ou “Resumo”. */
  article?: string;
}

/** Onde a página fica na biblioteca. */
export function findPlace(areas: NavArea[], pathname: string): FoundPlace | undefined {
  for (const area of areas) {
    if (area.href === pathname) return { area };
    const groups: { item?: NavItem; modules: NavModule[] }[] = [
      { modules: area.modules },
      ...area.items.map((item) => ({ item, modules: item.modules })),
    ];
    for (const { item, modules } of groups) {
      if (item?.href === pathname) return { area, item };
      for (const navModule of modules) {
        if (navModule.href === pathname) return { area, item, module: navModule };
        const slugs = Object.keys(navModule.articles);
        // Módulo dividido não tem resumo: cada submódulo tem o seu.
        if (slugs.length > 0 && `${navModule.href}/resumo` === pathname) return { area, item, module: navModule, article: "Resumo" };
        const slug = slugs.find((key) => articleHref(key) === pathname);
        if (slug) return { area, item, module: navModule, article: navModule.articles[slug] };
      }
    }
  }
}

/** Todas as páginas de uma área. */
export function pagesOf(area: NavArea): string[] {
  const modules = [...area.modules, ...area.items.flatMap((item) => item.modules)];
  return [
    area.href,
    // Os grupos de formações são trechos de uma página, e não páginas.
    ...area.items.map((item) => item.href).filter((href) => !href.includes("#")),
    ...modules.flatMap(({ href, articles }) => [href, ...Object.keys(articles).map(articleHref)]),
  ];
}

export interface Crumb {
  label: string;
  /** Ausente na página atual. */
  href?: string;
}

export function crumbsFor(areas: NavArea[], pathname: string): Crumb[] {
  if (pathname === "/") return [{ label: "Visão geral" }];
  if (pathname.startsWith(`${INDEX_PAGE.href}/`)) {
    return [INDEX_PAGE, { label: letterLabel(pathname.slice(INDEX_PAGE.href.length + 1)) }];
  }
  const loosePage = loosePages.find(({ href }) => href === pathname);
  if (loosePage) return [{ label: loosePage.label }];

  const place = findPlace(areas, pathname);
  if (!place) return [{ label: "Página não encontrada" }];
  const { area, item, module: navModule, article } = place;
  const crumbs: Crumb[] = [{ label: area.title, href: area.href }];
  if (item) crumbs.push({ label: item.label, href: item.href });
  if (navModule?.parent) crumbs.push(navModule.parent);
  if (navModule) crumbs.push({ label: navModule.label, href: navModule.href });
  if (article) crumbs.push({ label: article });
  return crumbs.map(({ label, href }) => (href === pathname ? { label } : { label, href }));
}

/** O que o menu e a trilha mostram sobre a página aberta. */
export interface Place {
  area?: AreaSlug;
  /** Endereço da tecnologia marcada no menu. */
  item?: string;
  crumbs: Crumb[];
}

export function placeAt(areas: NavArea[], pathname: string): Place {
  const found = findPlace(areas, pathname);
  return { area: found?.area.slug, item: found?.item?.href, crumbs: crumbsFor(areas, pathname) };
}
