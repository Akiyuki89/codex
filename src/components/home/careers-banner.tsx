import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { allCareers, careerFamilies, CAREERS_HREF, familyHref } from "@/content/careers";

/** Convite para as formações, logo antes das áreas. */
export function CareersBanner() {
  return (
    <section aria-labelledby="formacoes" className="cartao p-5 md:p-6">
      <Link href={CAREERS_HREF} className="group flex items-center gap-4">
        <GraduationCap size={30} strokeWidth={1.7} aria-hidden="true" className="shrink-0 text-verde" />
        <span className="min-w-0 flex-1">
          <h2 id="formacoes" className="text-[23px] leading-7 font-bold tracking-[-0.02em] group-hover:text-verde">
            Formações
          </h2>
          <span className="mt-0.5 block text-[16px] leading-6 text-texto-2">
            {allCareers.length} profissões de tecnologia, com o que cada uma faz e a trilha para chegar lá.
          </span>
        </span>
        <ArrowRight size={21} aria-hidden="true" className="seta shrink-0" />
      </Link>
      <ul className="mt-4 flex flex-wrap gap-2">
        {careerFamilies.map(({ slug, title }) => (
          <li key={slug}><Link href={familyHref(slug)} className="botao">{title}</Link></li>
        ))}
      </ul>
    </section>
  );
}
