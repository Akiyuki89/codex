import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

interface StepLinkProps {
  href: string;
  title: string;
  direction: "previous" | "next";
  /** Texto pequeno acima do título. */
  label?: string;
}

export function StepLink({ href, title, direction, label }: StepLinkProps) {
  const isNext = direction === "next";
  const Icon = isNext ? ArrowRight : ArrowLeft;
  return (
    <Link
      href={href}
      rel={isNext ? "next" : "prev"}
      className={`cartao flex items-center gap-4 p-4 ${isNext ? "justify-between sm:col-start-2" : ""}`}
    >
      {!isNext && <Icon size={19} aria-hidden="true" className="shrink-0 text-verde" />}
      <span>
        <span className="block text-[14px] leading-5">{label ?? (isNext ? "Próximo tópico" : "Tópico anterior")}</span>
        <span className="block font-bold text-texto">{title}</span>
      </span>
      {isNext && <Icon size={19} aria-hidden="true" className="seta shrink-0" />}
    </Link>
  );
}
