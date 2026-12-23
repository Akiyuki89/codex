import { toRoman } from "@/lib/roman";
import type { SearchEntry } from "@/lib/search";
import { bigO, buscaBinaria } from "./concepts/algoritmos";
import { apiGateway, eventos } from "./concepts/arquitetura";
import { idempotencia } from "./concepts/engenharia";
import { arvoresBinarias, listasEncadeadas } from "./concepts/estruturas";
import { conteineres, http, indices } from "./concepts/infraestrutura";
import { arquiteturaGeral } from "./concepts/arquitetura-geral";
import { ciCd } from "./concepts/ci-cd";
import { cpp } from "./concepts/cpp";
import { designPatterns } from "./concepts/design-patterns";
import { dockerKubernetes } from "./concepts/docker-kubernetes";
import { estilos } from "./concepts/estilos";
import { gitGithub } from "./concepts/git-github";
import { htmlCss } from "./concepts/html-css";
import { javascript } from "./concepts/javascript";
import { lua } from "./concepts/lua";
import { matematica } from "./concepts/matematica";
import { mensageria } from "./concepts/mensageria";
import { mongodb } from "./concepts/mongodb";
import { nestjs } from "./concepts/nestjs";
import { nextjs } from "./concepts/nextjs";
import { nodejs } from "./concepts/nodejs";
import { nuvem } from "./concepts/nuvem";
import { observabilidade } from "./concepts/observabilidade";
import { performance } from "./concepts/performance";
import { postgresql } from "./concepts/postgresql";
import { python } from "./concepts/python";
import { react } from "./concepts/react";
import { sql } from "./concepts/sql";
import { terraform } from "./concepts/terraform";
import { threejs } from "./concepts/threejs";
import { trafegoPago } from "./concepts/trafego-pago";
import { typescript } from "./concepts/typescript";
import { condicionais, lacos } from "./concepts/logica";
import { funcional, poo } from "./concepts/paradigmas";
import { curriculum } from "./curriculum";
import { domains } from "./domains";
import { tracks } from "./tracks";
import {
  domainSlugs,
  trackSlugs,
  type Concept,
  type ConceptSlug,
  type Domain,
  type DomainSlug,
  type Track,
  type TrackSlug,
  type TrailSlug,
} from "./types";

/** `Record<ConceptSlug, …>` faz o TypeScript acusar artigo faltando ou sobrando. */
export const concepts: Record<ConceptSlug, Concept> = {
  condicionais,
  "lacos-de-repeticao": lacos,
  "listas-encadeadas": listasEncadeadas,
  "arvores-binarias-de-busca": arvoresBinarias,
  "busca-binaria": buscaBinaria,
  "complexidade-big-o": bigO,
  "programacao-orientada-a-objetos": poo,
  "programacao-funcional": funcional,
  "arquitetura-orientada-a-eventos": eventos,
  "api-gateway": apiGateway,
  idempotencia,
  http,
  conteineres,
  indices,
  ...javascript,
  ...typescript,
  ...react,
  ...nextjs,
  ...nodejs,
  ...nestjs,
  ...sql,
  ...postgresql,
  ...mongodb,
  ...dockerKubernetes,
  ...nuvem,
  ...arquiteturaGeral,
  ...performance,
  ...gitGithub,
  ...ciCd,
  ...terraform,
  ...observabilidade,
  ...htmlCss,
  ...estilos,
  ...threejs,
  ...mensageria,
  ...matematica,
  ...trafegoPago,
  ...python,
  ...cpp,
  ...lua,
  ...designPatterns,
};

export const allDomains: Domain[] = domainSlugs.map((slug) => domains[slug]);
export const allTracks: Track[] = trackSlugs.map((slug) => tracks[slug]);

export interface Topic {
  title: string;
  /** Ausente nas aberturas, como “Visão geral”. */
  number?: number;
  /** Ausente enquanto o artigo não foi escrito. */
  concept?: Concept;
}

export interface Section {
  title?: string;
  number?: number;
  topics: Topic[];
}

export interface Module {
  href: string;
  trail: TrailSlug;
  title: string;
  /** Ex.: “Módulo IV”. */
  label: string;
  sections: Section[];
  /** Artigos publicados. Sem nenhum, o módulo aparece na lista, mas não tem página. */
  articles: Concept[];
}

function buildModules(trail: TrailSlug): Module[] {
  let moduleNumber = 0;
  let sectionNumber = 0;
  return curriculum[trail].map((outline) => {
    moduleNumber = "number" in outline ? outline.number : moduleNumber + 1;
    const sections = outline.sections.map((section): Section => {
      let topicNumber = 0;
      const topics = section.topics.map((topic): Topic => {
        if (typeof topic !== "string" && "article" in topic) {
          return { title: concepts[topic.article].title, concept: concepts[topic.article] };
        }
        if (typeof topic !== "string" && "unnumbered" in topic) return { title: topic.planned };
        topicNumber += 1;
        return typeof topic === "string"
          ? { title: concepts[topic].title, number: topicNumber, concept: concepts[topic] }
          : { title: topic.planned, number: topicNumber };
      });
      return "title" in section ? { title: section.title, number: (sectionNumber += 1), topics } : { topics };
    });
    return {
      href: `/modulos/${trail}-${moduleNumber}`,
      trail,
      title: outline.title,
      label: `Módulo ${toRoman(moduleNumber)}`,
      sections,
      articles: sections.flatMap((section) => section.topics.flatMap((topic) => topic.concept ?? [])),
    };
  });
}

const modules = Object.fromEntries(
  (Object.keys(curriculum) as TrailSlug[]).map((trail) => [trail, buildModules(trail)]),
) as Record<TrailSlug, Module[]>;

export function modulesOf(trail: TrailSlug): Module[] {
  return modules[trail];
}

/** Módulos com ao menos um artigo, que são os que têm página. */
export const publishedModules: Module[] = Object.values(modules)
  .flat()
  .filter((module) => module.articles.length > 0);

/** Todos os artigos, na ordem de estudo. */
export const allConcepts: Concept[] = publishedModules.flatMap((module) => module.articles);

const moduleByConcept = new Map(publishedModules.flatMap((module) => module.articles.map((concept) => [concept, module])));

export const domainHref = (slug: DomainSlug) => `/dominios/${slug}`;
export const trackHref = (slug: TrackSlug) => `/tecnologias/${slug}`;
export const conceptHref = (slug: ConceptSlug) => `/conceitos/${slug}`;

export function findDomain(slug: string): Domain | undefined {
  return allDomains.find((domain) => domain.slug === slug);
}

export function findTrack(slug: string): Track | undefined {
  return allTracks.find((track) => track.slug === slug);
}

export function findConcept(slug: string): Concept | undefined {
  return allConcepts.find((concept) => concept.slug === slug);
}

/** Módulos de conceitos gerais da área, que não pertencem a uma tecnologia. */
export function generalModulesOf(domain: DomainSlug): Module[] {
  return domain in modules ? modules[domain as TrailSlug] : [];
}

/** Os conceitos gerais abrem a área, exceto onde dependem das tecnologias. */
export const generalComesLast = (domain: DomainSlug) => domain === "fundamentos-da-programacao";

export function articlesOf(track: TrackSlug): Concept[] {
  return modulesOf(track).flatMap((module) => module.articles);
}

export function tracksOf(domain: DomainSlug): Track[] {
  return allTracks.filter((track) => track.domain === domain);
}

/** Todos os artigos da área em sequência, passando por cada tecnologia. */
function sequenceOf(domain: DomainSlug): Concept[] {
  const general = generalModulesOf(domain).flatMap((module) => module.articles);
  const specific = tracksOf(domain).flatMap((track) => articlesOf(track.slug));
  return generalComesLast(domain) ? [...specific, ...general] : [...general, ...specific];
}

export interface Step {
  module: Module;
  section: Section;
  topic: Topic;
  previous?: Concept;
  next?: Concept;
}

/** Onde o artigo está no programa e o que ler antes e depois dele. */
export function stepOf(concept: Concept): Step {
  const currentModule = moduleByConcept.get(concept)!;
  const isCurrent = (topic: Topic) => topic.concept === concept;
  const section = currentModule.sections.find(({ topics }) => topics.some(isCurrent))!;
  const sequence = sequenceOf(concept.domain);
  const index = sequence.indexOf(concept);
  return {
    module: currentModule,
    section,
    topic: section.topics.find(isCurrent)!,
    previous: sequence[index - 1],
    next: sequence[index + 1],
  };
}

/** Tecnologia ou área a que o módulo pertence. */
export function ownerOf({ trail }: Module): { title: string; href: string; domain: DomainSlug } {
  const track = findTrack(trail);
  if (track) return { title: track.title, href: trackHref(track.slug), domain: track.domain };
  const domain = domains[trail as DomainSlug];
  return { title: domain.title, href: domainHref(domain.slug), domain: domain.slug };
}

/** Ex.: 3 → “03”. */
export const twoDigits = (number: number) => String(number).padStart(2, "0");

/** Título e endereço de um pré-requisito, que pode ser tecnologia ou artigo. */
export function linkTo(slug: TrackSlug | ConceptSlug): { title: string; href: string } {
  const track = findTrack(slug);
  return track
    ? { title: track.title, href: trackHref(track.slug) }
    : { title: concepts[slug as ConceptSlug].title, href: conceptHref(slug as ConceptSlug) };
}

export interface Feature {
  concept: ConceptSlug;
  title: string;
  description: string;
}

/** Cartões de “Conceitos em destaque”. */
export const features: Feature[] = [
  {
    concept: "complexidade-big-o",
    title: "Complexidade Big O",
    description: concepts["complexidade-big-o"].summary,
  },
  {
    concept: "arquitetura-orientada-a-eventos",
    title: "Event-Driven Architecture",
    description:
      "Um estilo de arquitetura em que sistemas se comunicam por meio de eventos, de forma assíncrona e desacoplada.",
  },
];

/** Índice enxuto enviado ao navegador para a busca e o breadcrumb. */
export const searchIndex: SearchEntry[] = [
  ...allTracks.map((track): SearchEntry => ({
    href: trackHref(track.slug),
    title: track.title,
    kind: "tecnologia",
    domain: domains[track.domain].title,
    aliases: track.aliases,
    keywords: track.keywords,
  })),
  ...allConcepts.map((concept): SearchEntry => ({
    href: conceptHref(concept.slug),
    title: concept.title,
    kind: "conceito",
    domain: domains[concept.domain].title,
    parent: moduleByConcept.get(concept)?.href,
    aliases: concept.aliases,
    keywords: concept.keywords,
  })),
  ...allDomains.map((domain): SearchEntry => ({
    href: domainHref(domain.slug),
    title: domain.title,
    kind: "dominio",
    domain: domain.title,
    aliases: domain.aliases,
    keywords: domain.keywords,
  })),
  ...publishedModules.map((module): SearchEntry => {
    const owner = ownerOf(module);
    return {
      href: module.href,
      title: module.title,
      kind: "modulo",
      label: module.label,
      domain: domains[owner.domain].title,
      parent: owner.href,
      aliases: [],
      keywords: [owner.title],
    };
  }),
  {
    href: "/indice-a-z",
    title: "Índice A–Z",
    kind: "pagina",
    domain: "Biblioteca",
    aliases: ["Índice alfabético", "Enciclopédia"],
    keywords: ["todos os conceitos"],
  },
];
