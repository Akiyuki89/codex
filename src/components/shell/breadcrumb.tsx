"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SearchEntry } from "@/lib/search";

interface Crumb {
  label: string;
  href?: string;
}

function crumbsFor(pathname: string, entries: SearchEntry[]): Crumb[] {
  if (pathname === "/") return [{ label: "Visão geral" }];

  const entry = entries.find((item) => item.href === pathname);
  if (!entry) return [{ label: "Página não encontrada" }];
  if (entry.kind === "dominio" || entry.kind === "pagina") return [{ label: entry.title }];

  const domain = entries.find((item) => item.kind === "dominio" && item.title === entry.domain);
  const crumbs: Crumb[] = [{ label: entry.label ?? entry.title }];
  let parent = entries.find((item) => item.href === entry.parent);
  while (parent && parent !== domain) {
    crumbs.unshift({ label: parent.label ?? parent.title, href: parent.href });
    const above: string | undefined = parent.parent;
    parent = entries.find((item) => item.href === above);
  }
  return [{ label: entry.domain, href: domain?.href }, ...crumbs];
}

export function Breadcrumb({ entries }: { entries: SearchEntry[] }) {
  const crumbs: Crumb[] = [
    { label: "Biblioteca", href: "/" },
    ...crumbsFor(usePathname(), entries),
  ];

  return (
    <nav aria-label="Trilha de navegação" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] lg:flex-nowrap">
        <li className="shrink-0">
          <Link href="/" aria-label="Página inicial" className="block rounded hover:text-verde">
            <House size={21} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </li>
        {crumbs.map(({ label, href }) => (
          <li key={label} className="flex shrink-0 items-center gap-3 last:min-w-0 last:shrink">
            <span aria-hidden="true" className="text-texto-2">/</span>
            {href ? (
              <Link href={href} className="truncate rounded text-texto-2 hover:text-texto">
                {label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-semibold text-verde">
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
