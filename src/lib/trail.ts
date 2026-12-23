import type { NavArea, NavItem, NavModule } from "@/content/navigation";

export const INDEX_PAGE = { label: "Índice A–Z", href: "/indice-a-z" };

const articleHref = (slug: string) => `/conceitos/${slug}`;

interface Place {
  area: NavArea;
  /** Tecnologia, quando a página pertence a uma. */
  item?: NavItem;
  module?: NavModule;
  /** Título do artigo aberto, ou “Resumo”. */
  article?: string;
}

/** Onde a página fica na biblioteca. */
export function findPlace(areas: NavArea[], pathname: string): Place | undefined {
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
        if (`${navModule.href}/resumo` === pathname) return { area, item, module: navModule, article: "Resumo" };
        const slug = Object.keys(navModule.articles).find((key) => articleHref(key) === pathname);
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
    ...area.items.map((item) => item.href),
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
  if (pathname === INDEX_PAGE.href) return [{ label: INDEX_PAGE.label }];

  const place = findPlace(areas, pathname);
  if (!place) return [{ label: "Página não encontrada" }];
  const { area, item, module: navModule, article } = place;
  const crumbs: Crumb[] = [{ label: area.title, href: area.href }];
  if (item) crumbs.push({ label: item.label, href: item.href });
  if (navModule) crumbs.push({ label: navModule.label, href: navModule.href });
  if (article) crumbs.push({ label: article });
  return crumbs.map(({ label, href }) => (href === pathname ? { label } : { label, href }));
}
