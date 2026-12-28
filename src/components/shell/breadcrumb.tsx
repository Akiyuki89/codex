"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationTree } from "@/content/navigation-tree";
import { crumbsFor, type Crumb } from "@/lib/trail";

export function Breadcrumb() {
  const crumbs: Crumb[] = [{ label: "Biblioteca", href: "/" }, ...crumbsFor(navigationTree, usePathname())];

  return (
    <nav aria-label="Trilha de navegação" className="@container min-w-0">
      <ol className="flex items-center gap-x-3 text-[15px]">
        <li className="shrink-0">
          <Link href="/" aria-label="Página inicial" className="-m-2.5 block rounded p-2.5 hover:text-verde">
            <House size={21} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </li>
        {crumbs.map(({ label, href }, index) => (
          <li
            key={label}
            // Uma linha só, para a página não pular quando a fonte carrega: sem espaço, somem os
            // primeiros níveis, e só o título da página é cortado.
            className={`flex max-w-[calc(100%-9.5rem)] shrink-0 items-center gap-3 last:max-w-none last:min-w-0 last:shrink ${
              index < crumbs.length - 2 ? "@max-[480px]:hidden" : ""
            } ${index < crumbs.length - 3 ? "@max-[760px]:hidden" : ""}`}
          >
            <span aria-hidden="true" className="text-texto-2">/</span>
            {href ? (
              <Link href={href} className="-my-2.5 truncate rounded py-2.5 text-texto-2 hover:text-texto">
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
