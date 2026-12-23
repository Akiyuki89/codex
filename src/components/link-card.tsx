import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useId } from "react";

interface LinkCardProps {
  href: string;
  title: string;
  description: string;
  /** Informação curta ao lado da seta. */
  meta?: string;
}

export function LinkCard({ href, title, description, meta }: LinkCardProps) {
  const id = useId();
  return (
    <Link href={href} aria-labelledby={id} className="cartao flex h-full flex-col p-5">
      <h3 id={id} className="text-[22px] leading-7 font-bold tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 mb-4 text-base leading-6 text-texto-2">{description}</p>
      <span className="mt-auto flex items-center gap-3">
        <ArrowRight size={21} aria-hidden="true" className="seta" />
        {meta && <span className="text-[14px] text-verde">{meta}</span>}
      </span>
    </Link>
  );
}
