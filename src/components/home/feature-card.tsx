import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentType } from "react";

interface FeatureCardProps {
  href: string;
  id: string;
  title: string;
  description: string;
  Illustration: ComponentType;
  illustrationWidth: number;
}

export function FeatureCard({ href, id, title, description, Illustration, illustrationWidth }: FeatureCardProps) {
  return (
    <Link href={href} aria-labelledby={id} className="cartao @container">
      <div className="flex h-full flex-col gap-5 p-[18px] pr-3 @min-[560px]:min-h-[191px] @min-[560px]:flex-row @min-[560px]:gap-4 @min-[560px]:py-3">
        <div className="flex min-w-0 flex-1 flex-col @min-[560px]:py-[6px]">
          <h3 id={id} className="text-[23px] leading-7 font-bold tracking-[-0.025em] @min-[560px]:whitespace-nowrap">{title}</h3>
          <p className="mt-3 max-w-[46ch] text-[15px] leading-[19px] text-texto-2">{description}</p>
          <ArrowRight size={21} aria-hidden="true" className="seta mt-3 shrink-0 @min-[560px]:mt-auto @min-[560px]:box-content @min-[560px]:pt-2" />
        </div>
        <div
          className="mx-auto w-full shrink-0 self-center @min-[560px]:mx-0"
          style={{ maxWidth: illustrationWidth }}
        >
          <Illustration />
        </div>
      </div>
    </Link>
  );
}
