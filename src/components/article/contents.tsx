"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

/** “Nesta página”: ao lado do texto em telas largas e recolhido no topo nas demais. */
export function Contents({ items, compact }: { items: { id: string; title: string }[]; compact?: boolean }) {
  const [current, setCurrent] = useState<string>();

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

  const list = (
    <ul className="mt-3 border-l border-linha text-[15px] leading-[22px]">
      {items.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-texto-2 hover:text-verde aria-[current]:border-verde aria-[current]:font-semibold aria-[current]:text-verde"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );

  if (compact) {
    return (
      <details className="group mt-6 rounded-cartao border border-linha bg-superficie px-4 py-3 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-texto [&::-webkit-details-marker]:hidden">
          Nesta página
          <ChevronDown size={19} aria-hidden="true" className="group-open:rotate-180" />
        </summary>
        {list}
      </details>
    );
  }
  return (
    <nav aria-label="Nesta página" className="sticky top-[84px] ml-auto hidden w-[220px] shrink-0 self-start lg:block">
      <p className="text-[15px] font-bold">Nesta página</p>
      {list}
    </nav>
  );
}
