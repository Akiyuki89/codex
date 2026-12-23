import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";

interface DomainCardProps {
  href: string;
  id: string;
  title: string;
  description: string;
  technologies: string[];
  Illustration: ComponentType;
}

/**
 * Cartão inteiro clicável, em três formatos conforme a própria largura:
 * tudo empilhado, desenho ao lado da descrição ou desenho ao lado de todo o texto.
 */
export function DomainCard({ href, id, title, description, technologies, Illustration }: DomainCardProps) {
  return (
    <Link href={href} aria-labelledby={id} className="cartao @container">
      <div className="grid h-full content-between gap-x-2 gap-y-2 p-[18px] @min-[370px]:grid-cols-[minmax(0,1fr)_206px] @min-[370px]:grid-rows-[auto_1fr_auto] @min-[370px]:py-[14px] @min-[370px]:pr-3">
        <h3
          id={id}
          className="text-[23px] leading-[26px] font-bold tracking-[-0.025em] text-balance @min-[370px]:col-span-2 @min-[430px]:col-span-1"
        >
          {title}
        </h3>
        <p className="max-w-[42ch] text-[15px] leading-[19px] text-texto-2">{description}</p>
        <div className="mx-auto my-3 w-full max-w-[206px] self-center @min-[370px]:my-0 @min-[430px]:col-start-2 @min-[430px]:row-span-3 @min-[430px]:row-start-1">
          <Illustration />
        </div>
        <div className="flex items-end gap-3 @min-[370px]:col-span-2 @min-[430px]:col-span-1">
          <ArrowRight size={21} aria-hidden="true" className="seta shrink-0" />
          {technologies.length > 0 && (
            <p className="text-[13px] leading-[18px] text-verde">
              {technologies.map((name, index) => (
                <span key={name}>
                  <span className="whitespace-nowrap">
                    {name}
                    {index < technologies.length - 1 && " ·"}
                  </span>{" "}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
