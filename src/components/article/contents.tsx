"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** “Nesta página”: ao lado do texto em telas largas e recolhido no topo nas demais. */
export function Contents({ items, compact }: { items: { id: string; title: string }[]; compact?: boolean }) {
  const [current, setCurrent] = useState<string>();
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
        // Ao trocar de página, os títulos podem sair da tela antes deste componente.
        const headings = items.flatMap(({ id }) => document.getElementById(id) ?? []);
        if (headings.length < items.length) return;
        const read = headings.filter((heading) => heading.getBoundingClientRect().top < 140);
        setCurrent((atEnd ? headings : read).at(-1)?.id);
      });
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [items]);

  useEffect(() => {
    // Em índices mais altos que a tela, a lista acompanha a leitura.
    const link = nav.current?.querySelector("[aria-current]");
    if (!nav.current || !link) return;
    const [view, { top, bottom }] = [nav.current.getBoundingClientRect(), link.getBoundingClientRect()];
    if (top < view.top + 40 || bottom > view.bottom - 40) nav.current.scrollTop += top - view.top - view.height / 2;
  }, [current]);

  const list = (
    <ul className="mt-3 border-l border-linha text-[15px] leading-[22px]">
      {items.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className={`-ml-px block border-l-2 border-transparent pl-4 text-texto-2 hover:text-verde aria-[current]:border-verde aria-[current]:font-semibold aria-[current]:text-verde ${
              compact ? "py-[9px]" : "py-1.5"
            }`}
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );

  if (compact) {
    return (
      <details className="sumario group mt-6 rounded-cartao border border-linha bg-superficie lg:hidden">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between rounded-cartao px-4 font-semibold text-texto [&::-webkit-details-marker]:hidden">
          Nesta página
          <ChevronDown size={19} aria-hidden="true" className="transition-[rotate] duration-(--duracao) group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-3">{list}</div>
      </details>
    );
  }
  return (
    <nav
      ref={nav}
      aria-label="Nesta página"
      className="sticky top-[calc(var(--altura-topo)+36px)] hidden max-h-[calc(100dvh-var(--altura-topo)-60px)] w-[232px] shrink-0 self-start overflow-y-auto overscroll-contain [scrollbar-color:var(--linha)_transparent] [scrollbar-width:thin] lg:block"
    >
      <p className="text-[15px] font-bold">Nesta página</p>
      {list}
    </nav>
  );
}
