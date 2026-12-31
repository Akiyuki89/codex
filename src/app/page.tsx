import type { ComponentType } from "react";
import { BigOThumb } from "@/components/diagrams/big-o-thumb";
import { EventsThumb } from "@/components/diagrams/events-thumb";
import { visuals } from "@/components/diagrams/registry";
import { CareersBanner } from "@/components/home/careers-banner";
import { DomainCard } from "@/components/home/domain-card";
import { FeatureCard } from "@/components/home/feature-card";
import { Hero } from "@/components/home/hero";
import { SectionTitle } from "@/components/section-title";
import { PagePlace } from "@/components/shell/page-place";
import { allDomains, conceptHref, domainHref, features, tracksOf } from "@/content/catalog";
import type { ConceptSlug } from "@/content/types";

/** Miniaturas próprias: as versões dos artigos são interativas. */
const thumbnails: Partial<Record<ConceptSlug, { Component: ComponentType; width: number }>> = {
  "complexidade-big-o": { Component: BigOThumb, width: 326 },
  "arquitetura-orientada-a-eventos": { Component: EventsThumb, width: 360 },
};

/**
 * Fecha as linhas da grade com qualquer número de áreas. Em três colunas, os
 * últimos cartões ocupam meia linha. Em duas, o primeiro pode ocupar uma inteira.
 */
function cardSpan(index: number, total: number): string {
  const halves = [0, 4, 2][total % 3];
  const medium = index === 0 && total % 2 === 1 ? "@min-[600px]:col-span-6" : "@min-[600px]:col-span-3";
  return `${medium} ${index >= total - halves ? "@min-[1180px]:col-span-3" : "@min-[1180px]:col-span-2"}`;
}

export default function HomePage() {
  return (
    <>
      <PagePlace path="/" />
      <Hero />

      <CareersBanner />

      <section aria-labelledby="dominios" className="@container mt-6">
        <SectionTitle id="dominios">Explore por área</SectionTitle>
        <ul className="mt-[14px] grid gap-[15px] @min-[600px]:grid-cols-6">
          {allDomains.map((domain, index) => (
            <li key={domain.slug} className={`grid ${cardSpan(index, allDomains.length)}`}>
              <DomainCard
                href={domainHref(domain.slug)}
                id={`dominio-${domain.slug}`}
                title={domain.title}
                description={domain.description}
                Illustration={visuals[domain.visual].Component}
                technologies={tracksOf(domain.slug).map((track) => track.title)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="destaques" className="@container mt-4">
        <SectionTitle id="destaques">Conceitos em destaque</SectionTitle>
        <div className="mt-[14px] grid gap-[15px] @min-[900px]:grid-cols-2">
          {features.map((feature) => {
            const thumbnail = thumbnails[feature.concept];
            return thumbnail ? (
              <FeatureCard
                key={feature.concept}
                href={conceptHref(feature.concept)}
                id={`destaque-${feature.concept}`}
                title={feature.title}
                description={feature.description}
                Illustration={thumbnail.Component}
                illustrationWidth={thumbnail.width}
              />
            ) : null;
          })}
        </div>
      </section>
    </>
  );
}
