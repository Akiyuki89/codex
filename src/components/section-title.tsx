import type { ReactNode } from "react";

export function SectionTitle({ id, letter, children }: { id: string; letter?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-5">
      {letter && (
        <span
          aria-hidden="true"
          className="-mr-1.5 grid size-12 shrink-0 place-items-center rounded-cartao border border-verde bg-verde-fundo text-[26px] font-extrabold text-verde"
        >
          {letter}
        </span>
      )}
      <h2 id={id} className="text-[24px] leading-[1.35] font-bold text-texto tracking-[-0.02em] md:text-[29px]">
        {children}
      </h2>
      <div className="filete mt-3" aria-hidden="true" />
    </div>
  );
}
