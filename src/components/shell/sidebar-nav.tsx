"use client";

import {
  Activity,
  AppWindow,
  Blocks,
  BookA,
  Braces,
  ChevronDown,
  Cloud,
  Crown,
  Database,
  Gauge,
  Info,
  type LucideIcon,
  Network,
  Server,
  Shapes,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigationTree } from "@/content/navigation-tree";
import type { DomainSlug } from "@/content/types";
import { ABOUT_PAGE, findPlace, INDEX_PAGE } from "@/lib/trail";
import { LogoMark } from "./logo";

const icons: Record<DomainSlug, LucideIcon> = {
  "fundamentos-da-programacao": Braces,
  "front-end": AppWindow,
  "back-end": Server,
  "bibliotecas-e-complementos": Blocks,
  "banco-de-dados": Database,
  "ci-cd": Workflow,
  "infraestrutura-devops": Cloud,
  "observabilidade-e-qualidade": Activity,
  "arquitetura-de-software": Network,
  "engenharia-de-performance": Gauge,
  "variantes-do-programador": Shapes,
  "cybersec-devsecops": ShieldCheck,
  "manual-da-idempotencia-do-rei": Crown,
};

const footerLinks = [
  { ...INDEX_PAGE, Icon: BookA },
  { ...ABOUT_PAGE, Icon: Info },
];

interface SidebarNavProps {
  /** Recolhe para um trilho de ícones abaixo de 1280 px. */
  collapsible?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ collapsible = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const place = findPlace(navigationTree, pathname);
  const currentArea = place?.area.slug;

  // Só uma área fica aberta. A escolha manual vale até a próxima navegação,
  // quando volta a abrir a área da página atual.
  const [choice, setChoice] = useState<{ pathname: string; area?: DomainSlug }>();
  const openArea = choice?.pathname === pathname ? choice.area : currentArea;

  const label = collapsible ? "sr-only xl:not-sr-only xl:whitespace-nowrap" : "whitespace-nowrap";
  const onlyExpanded = collapsible ? "hidden xl:block" : "";

  return (
    <div className="px-3">
      <Link
        href="/"
        onClick={onNavigate}
        title={collapsible ? "CODEX, página inicial" : undefined}
        className={`flex h-[88px] items-center gap-4 border-b border-linha ${
          collapsible ? "justify-center xl:justify-start xl:px-[10px]" : "px-[10px]"
        }`}
      >
        <LogoMark className="w-[46px] shrink-0" />
        <span className={label}>
          <span className="block text-[26px] leading-7 font-extrabold tracking-[-0.03em]">CODEX</span>
          <span className="block text-[13.5px] leading-5 text-texto-2">Atlas da Programação</span>
        </span>
      </Link>

      <nav aria-label="Biblioteca" className="py-4">
        <ul className="space-y-1">
          {navigationTree.map((area) => {
            const Icon = icons[area.slug];
            const isCurrent = area.slug === currentArea;
            const isOpen = area.slug === openArea;
            const listId = `${collapsible ? "lateral" : "gaveta"}-${area.slug}`;
            return (
              <li key={area.slug}>
                <div
                  className={`flex items-center rounded-lg ${
                    isCurrent ? "bg-verde-fundo text-verde" : "text-texto hover:bg-superficie-2"
                  }`}
                >
                  <Link
                    href={area.href}
                    onClick={onNavigate}
                    title={collapsible ? area.label : undefined}
                    aria-current={pathname === area.href ? "page" : undefined}
                    className={`flex h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-[14.5px] font-semibold tracking-[-0.015em] ${
                      collapsible ? "justify-center xl:justify-start xl:pl-[10px]" : "pl-[10px]"
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />
                    {/* Nomes longos quebram em duas linhas em vez de cobrir a seta. */}
                    <span className={collapsible ? "sr-only xl:not-sr-only" : ""}>
                      <span className="block leading-[18px]">{area.label}</span>
                    </span>
                  </Link>
                  {area.items.length > 0 && (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={listId}
                      aria-label={`${area.itemsLabel} de ${area.label}`}
                      onClick={() => setChoice({ pathname, area: isOpen ? undefined : area.slug })}
                      className={`h-11 w-8 shrink-0 rounded-lg text-texto-2 hover:text-verde ${onlyExpanded}`}
                    >
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={`mx-auto transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>
                {area.items.length > 0 && (
                  <div id={listId} hidden={!isOpen}>
                    <ul className={`mt-1 mb-2 ml-[19px] border-l border-linha pl-[13px] ${onlyExpanded}`}>
                      {area.items.map((item) => {
                        const isActive = item === place?.item;
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={onNavigate}
                              aria-current={pathname === item.href ? "page" : undefined}
                              className={`flex h-9 items-center rounded-lg px-[10px] text-[14.5px] hover:bg-superficie-2 ${
                                isActive ? "font-semibold text-verde" : "text-texto-2 hover:text-texto"
                              }`}
                            >
                              {item.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <ul className="mt-4 space-y-2">
          {footerLinks.map(({ label: pageLabel, href, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                title={collapsible ? pageLabel : undefined}
                aria-current={pathname === href ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-lg border border-linha text-[14.5px] font-semibold hover:border-verde ${
                  pathname.startsWith(href) ? "text-verde" : ""
                } ${collapsible ? "justify-center xl:justify-start xl:pl-[9px]" : "pl-[9px]"}`}
              >
                <Icon size={20} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />
                <span className={label}>{pageLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
