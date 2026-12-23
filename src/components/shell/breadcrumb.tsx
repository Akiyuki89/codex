"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavArea } from "@/content/navigation";
import { crumbsFor, type Crumb } from "@/lib/trail";

export function Breadcrumb({ areas }: { areas: NavArea[] }) {
  const crumbs: Crumb[] = [{ label: "Biblioteca", href: "/" }, ...crumbsFor(areas, usePathname())];

  return (
    <nav aria-label="Trilha de navegação" className="min-w-0">
      <ol className="flex items-center gap-x-3 text-[15px]">
        <li className="shrink-0">
          <Link href="/" aria-label="Página inicial" className="block rounded hover:text-verde">
            <House size={21} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </li>
        {crumbs.map(({ label, href }, index) => (
          <li
            key={label}
            // Uma linha só, para a página não pular quando a fonte carrega: em telas estreitas
            // ficam os três últimos níveis, e só os nomes longos e o último são cortados.
            className={`flex items-center gap-3 ${label.length > 14 ? "min-w-0" : "shrink-0 last:min-w-0 last:shrink"} ${
              index < crumbs.length - 3 ? "max-md:hidden" : ""
            }`}
          >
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
