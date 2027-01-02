import { toRoman } from "@/lib/roman";
import type { SearchEntry } from "@/lib/search";
import { bigO, buscaBinaria } from "./concepts/algoritmos";
import { apiGateway } from "./concepts/arquitetura";
import { idempotencia } from "./concepts/engenharia";
import { arvoresBinarias, listasEncadeadas } from "./concepts/estruturas";
import { http } from "./concepts/infraestrutura";
import { arquiteturaGeral } from "./concepts/arquitetura-geral";
import { arquiteturaMigracao } from "./concepts/arquitetura-migracao";
import { arquiteturaResiliencia } from "./concepts/arquitetura-resiliencia";
import { ciCd } from "./concepts/ci-cd";
import { cpp } from "./concepts/cpp";
import { arquiteturas } from "./concepts/arquiteturas";
import { governanca } from "./concepts/governanca";
import { lideranca } from "./concepts/lideranca";
import { designPatterns } from "./concepts/design-patterns";
import { docker } from "./concepts/docker";
import { kubernetes } from "./concepts/kubernetes";
import { estilos } from "./concepts/estilos";
import { gitGithub } from "./concepts/git-github";
import { css } from "./concepts/css";
import { html } from "./concepts/html";
import { javascript } from "./concepts/javascript";
import { lua } from "./concepts/lua";
import { preCalculo } from "./concepts/pre-calculo";
import { calculo1 } from "./concepts/calculo-1";
import { calculo2 } from "./concepts/calculo-2";
import { seriesInfinitas } from "./concepts/series-infinitas";
import { calculo3 } from "./concepts/calculo-3";
import { calculo4 } from "./concepts/calculo-4";
import { equacoesDiferenciais } from "./concepts/equacoes-diferenciais";
import { pontosEVetoresNoPlano } from "./concepts/pontos-e-vetores-no-plano";
import { retasECircunferencias } from "./concepts/retas-e-circunferencias";
import { conicas } from "./concepts/conicas";
import { geometriaNoEspaco } from "./concepts/geometria-no-espaco";
import { sistemasEMatrizes } from "./concepts/sistemas-e-matrizes";
import { espacosVetoriais } from "./concepts/espacos-vetoriais";
import { transformacoesLineares } from "./concepts/transformacoes-lineares";
import { ortogonalidade } from "./concepts/ortogonalidade";
import { autovalores } from "./concepts/autovalores";
import { decomposicoes } from "./concepts/decomposicoes";
import { contasGrandes } from "./concepts/contas-grandes";
import { tensores } from "./concepts/tensores";
import { algebraLinearNoMundoReal } from "./concepts/algebra-linear-no-mundo-real";
import { curvasFamosas } from "./concepts/curvas-famosas";
import { transformacoesGeometricas } from "./concepts/transformacoes-geometricas";
import { geometriaComputacional } from "./concepts/geometria-computacional";
import { combinatoria } from "./concepts/combinatoria";
import { probabilidade } from "./concepts/probabilidade";
import { variaveisAleatorias } from "./concepts/variaveis-aleatorias";
import { distribuicoes } from "./concepts/distribuicoes";
import { processosAleatorios } from "./concepts/processos-aleatorios";
import { estatisticaDescritiva } from "./concepts/estatistica-descritiva";
import { relacoesEPrevisao } from "./concepts/relacoes-e-previsao";
import { estatisticaInferencial } from "./concepts/estatistica-inferencial";
import { estatisticaBayesiana } from "./concepts/estatistica-bayesiana";
import { exerciciosPreCalculo } from "./concepts/exercicios-pre-calculo";
import { exerciciosCalculo } from "./concepts/exercicios-calculo";
import { exerciciosGeometriaAnalitica } from "./concepts/exercicios-geometria-analitica";
import { exerciciosAlgebraLinear } from "./concepts/exercicios-algebra-linear";
import { exerciciosProbabilidade } from "./concepts/exercicios-probabilidade";
import { logicaMatematica } from "./concepts/logica-matematica";
import { demonstracoes } from "./concepts/demonstracoes";
import { conjuntosRelacoesEFuncoes } from "./concepts/conjuntos-relacoes-e-funcoes";
import { recursaoERecorrencias } from "./concepts/recursao-e-recorrencias";
import { grafos } from "./concepts/grafos";
import { arvores } from "./concepts/arvores";
import { discretaNoMundoReal } from "./concepts/discreta-no-mundo-real";
import { exerciciosMatematicaDiscreta } from "./concepts/exercicios-matematica-discreta";
import { mensageria } from "./concepts/mensageria";
import { bullmq } from "./concepts/bullmq";
import { azure } from "./concepts/azure";
import { gcp } from "./concepts/gcp";
import { graphql } from "./concepts/graphql";
import { deploysRapidos } from "./concepts/deploys-rapidos";
import { adonisjs } from "./concepts/adonisjs";
import { machineLearning } from "./concepts/machine-learning";
import { angular } from "./concepts/angular";
import { fastify } from "./concepts/fastify";
import { express } from "./concepts/express";
import { digitalocean } from "./concepts/digitalocean";
import { nuxtjs } from "./concepts/nuxtjs";
import { ansible } from "./concepts/ansible";
import { vuejs } from "./concepts/vuejs";
import { argocd } from "./concepts/argocd";
import { go } from "./concepts/go";
import { rust } from "./concepts/rust";
import { opentelemetry } from "./concepts/opentelemetry";
import { githubActions } from "./concepts/github-actions";
import { grpc } from "./concepts/grpc";
import { rabbitmq } from "./concepts/rabbitmq";
import { websocket } from "./concepts/websocket";
import { mongodbBase } from "./concepts/mongodb-base";
import { nestjs } from "./concepts/nestjs";
import { nextjs } from "./concepts/nextjs";
import { nodejs } from "./concepts/nodejs";
import { nuvem } from "./concepts/nuvem";
import { observabilidade } from "./concepts/observabilidade";
import { performance } from "./concepts/performance";
import { postgresql } from "./concepts/postgresql";
import { python } from "./concepts/python";
import { linux } from "./concepts/linux";
import { react } from "./concepts/react";
import { reactMais } from "./concepts/react-mais";
import { redis } from "./concepts/redis";
import { sql } from "./concepts/sql";
import { terraformBase } from "./concepts/terraform-base";
import { threejsBase } from "./concepts/threejs-base";
import { trafegoPago } from "./concepts/trafego-pago";
import { typescript } from "./concepts/typescript";
import { reactNative } from "./concepts/react-native";
import { kotlin } from "./concepts/kotlin";
import { swift } from "./concepts/swift";
import { flutterDart } from "./concepts/flutter-dart";
import { cybersec } from "./concepts/cybersec";
import { java } from "./concepts/java";
import { php } from "./concepts/php";
import { prometheusGrafana } from "./concepts/prometheus-grafana";
import { terraform } from "./concepts/terraform";
import { mongodb } from "./concepts/mongodb";
import { cloudflare } from "./concepts/cloudflare";
import { threejs } from "./concepts/threejs";
import { istio } from "./concepts/istio";
import { sonarqube } from "./concepts/sonarqube";
import { javascriptCompleto } from "./concepts/javascript-completo";
import { typescriptCompleto } from "./concepts/typescript-completo";
import { redisCompleto } from "./concepts/redis-completo";
import { csharp } from "./concepts/csharp";
import { cppCompleto } from "./concepts/cpp-completo";
import { awsCompleto } from "./concepts/aws-completo";
import { projetosIntegradores } from "./concepts/projetos-integradores";
import { condicionais, lacos } from "./concepts/logica";
import { funcional, poo } from "./concepts/paradigmas";
import { author } from "./about";
import { careerFamilies, careerHref, CAREERS_HREF } from "./careers";
import { curriculum, type ModuleGroupOutline, type ModuleOutline } from "./curriculum";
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
  "api-gateway": apiGateway,
  idempotencia,
  http,
  ...javascript,
  ...typescript,
  ...linux,
  ...react,
  ...reactMais,
  ...nextjs,
  ...nodejs,
  ...nestjs,
  ...sql,
  ...postgresql,
  ...mongodbBase,
  ...docker,
  ...kubernetes,
  ...nuvem,
  ...arquiteturaGeral,
  ...arquiteturaMigracao,
  ...arquiteturaResiliencia,
  ...performance,
  ...gitGithub,
  ...ciCd,
  ...terraformBase,
  ...observabilidade,
  ...html,
  ...css,
  ...estilos,
  ...threejsBase,
  ...mensageria,
  ...bullmq,
  ...rabbitmq,
  ...websocket,
  ...grpc,
  ...graphql,
  ...deploysRapidos,
  ...adonisjs,
  ...machineLearning,
  ...angular,
  ...fastify,
  ...express,
  ...digitalocean,
  ...nuxtjs,
  ...ansible,
  ...vuejs,
  ...argocd,
  ...go,
  ...rust,
  ...gcp,
  ...azure,
  ...opentelemetry,
  ...githubActions,
  ...redis,
  ...preCalculo,
  ...exerciciosMatematicaDiscreta,
  ...discretaNoMundoReal,
  ...arvores,
  ...grafos,
  ...recursaoERecorrencias,
  ...conjuntosRelacoesEFuncoes,
  ...demonstracoes,
  ...logicaMatematica,
  ...exerciciosProbabilidade,
  ...exerciciosAlgebraLinear,
  ...exerciciosGeometriaAnalitica,
  ...exerciciosCalculo,
  ...exerciciosPreCalculo,
  ...estatisticaBayesiana,
  ...estatisticaInferencial,
  ...relacoesEPrevisao,
  ...estatisticaDescritiva,
  ...processosAleatorios,
  ...distribuicoes,
  ...variaveisAleatorias,
  ...probabilidade,
  ...combinatoria,
  ...geometriaComputacional,
  ...transformacoesGeometricas,
  ...curvasFamosas,
  ...algebraLinearNoMundoReal,
  ...tensores,
  ...contasGrandes,
  ...decomposicoes,
  ...autovalores,
  ...ortogonalidade,
  ...transformacoesLineares,
  ...espacosVetoriais,
  ...sistemasEMatrizes,
  ...geometriaNoEspaco,
  ...conicas,
  ...retasECircunferencias,
  ...pontosEVetoresNoPlano,
  ...equacoesDiferenciais,
  ...calculo4,
  ...calculo3,
  ...seriesInfinitas,
  ...calculo2,
  ...calculo1,
  ...trafegoPago,
  ...python,
  ...cpp,
  ...lua,
  ...designPatterns,
  ...arquiteturas,
  ...lideranca,
  ...governanca,
  ...reactNative,
  ...kotlin,
  ...swift,
  ...flutterDart,
  ...cybersec,
  ...java,
  ...php,
  ...prometheusGrafana,
  ...terraform,
  ...mongodb,
  ...cloudflare,
  ...threejs,
  ...istio,
  ...sonarqube,
  ...javascriptCompleto,
  ...typescriptCompleto,
  ...redisCompleto,
  ...csharp,
  ...cppCompleto,
  ...awsCompleto,
  ...projetosIntegradores,
};

export const allDomains: Domain[] = domainSlugs.map((slug) => domains[slug]);
export const allTracks: Track[] = trackSlugs.map((slug) => tracks[slug]);

export interface Topic {
  title: string;
  /** Ausente nas aberturas, como “Visão geral”. */
  number?: number;
  /** Ausente enquanto o artigo não foi escrito. */
  concept?: Concept;
  /** O artigo mora em outro módulo, e aqui há só um atalho para ele. */
  isReference?: boolean;
}

export interface Section {
  title?: string;
  subtitle?: string;
  number?: number;
  topics: Topic[];
}

export interface Module {
  href: string;
  trail: TrailSlug;
  title: string;
  /** Ex.: “Módulo IV”, ou “Submódulo IV.2”. */
  label: string;
  /** Vazio no módulo dividido em submódulos. */
  sections: Section[];
  submodules: Module[];
  /** O módulo que contém este submódulo. */
  parent?: Module;
  /** Artigos publicados, inclusive os dos submódulos. Sem nenhum, o módulo aparece na lista, mas não tem página. */
  articles: Concept[];
}

function buildModules(trail: TrailSlug): Module[] {
  let moduleNumber = 0;
  let sectionNumber = 0;
  // O tipo comum evita que o TypeScript combine os tipos literais de todos os módulos.
  const outlines: readonly (ModuleOutline<ConceptSlug> | ModuleGroupOutline<ConceptSlug>)[] = curriculum[trail];

  function buildModule(outline: ModuleOutline<ConceptSlug>, number: string, label: string, parent?: Module): Module {
    const sections = outline.sections.map((section): Section => {
      let topicNumber = 0;
      const topics = section.topics.map((topic): Topic => {
        if (typeof topic === "string") {
          return { title: concepts[topic].title, number: (topicNumber += 1), concept: concepts[topic] };
        }
        const number = "unnumbered" in topic && topic.unnumbered ? undefined : (topicNumber += 1);
        if ("article" in topic) return { title: concepts[topic.article].title, number, concept: concepts[topic.article] };
        if ("reference" in topic) return { title: topic.title, number, concept: concepts[topic.reference], isReference: true };
        return { title: topic.planned, number };
      });
      if (!section.title) return { topics };
      return { title: section.title, subtitle: section.subtitle, number: (sectionNumber += 1), topics };
    });
    return {
      href: `/modulos/${trail}-${number}`,
      trail,
      title: outline.title,
      label,
      sections,
      submodules: [],
      parent,
      articles: sections.flatMap((section) => section.topics.flatMap((topic) => (topic.isReference ? [] : topic.concept ?? []))),
    };
  }

  return outlines.map((outline) => {
    moduleNumber = ("number" in outline ? outline.number : undefined) ?? moduleNumber + 1;
    const roman = toRoman(moduleNumber);
    if (!("submodules" in outline)) return buildModule(outline, `${moduleNumber}`, `Módulo ${roman}`);
    const group: Module = {
      href: `/modulos/${trail}-${moduleNumber}`,
      trail,
      title: outline.title,
      label: `Módulo ${roman}`,
      sections: [],
      submodules: [],
      articles: [],
    };
    group.submodules = outline.submodules.map((submodule, index) =>
      buildModule(submodule, `${moduleNumber}-${index + 1}`, `Submódulo ${roman}.${index + 1}`, group),
    );
    group.articles = group.submodules.flatMap(({ articles }) => articles);
    return group;
  });
}

const modules = Object.fromEntries(
  (Object.keys(curriculum) as TrailSlug[]).map((trail) => [trail, buildModules(trail)]),
) as Record<TrailSlug, Module[]>;

export function modulesOf(trail: TrailSlug): Module[] {
  return modules[trail];
}

/** Cada módulo seguido dos seus submódulos. */
export const withSubmodules = (list: Module[]): Module[] => list.flatMap((module) => [module, ...module.submodules]);

/** Módulos e submódulos com ao menos um artigo, que são os que têm página. */
export const publishedModules: Module[] = withSubmodules(Object.values(modules).flat()).filter(
  (module) => module.articles.length > 0,
);

/** Os que guardam os próprios tópicos: deixa de fora os módulos divididos em submódulos. */
export const topicModules: Module[] = publishedModules.filter(({ submodules }) => submodules.length === 0);

const slugOfModule = ({ href }: Module) => href.split("/").pop()!;
export const moduleSlugs: string[] = publishedModules.map(slugOfModule);
/** Só os módulos com tópicos têm resumo. */
export const recapSlugs: string[] = topicModules.map(slugOfModule);
export const findModule = (slug: string) => publishedModules.find((module) => slugOfModule(module) === slug);

/** Página que fecha o módulo, com o essencial de cada tópico. */
export const recapHref = (module: Module) => `${module.href}/resumo`;

/** Todos os artigos, na ordem de estudo. */
export const allConcepts: Concept[] = topicModules.flatMap((module) => module.articles);

const moduleByConcept = new Map(topicModules.flatMap((module) => module.articles.map((concept) => [concept, module])));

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

/** Índice da busca, baixado pelo navegador em `/busca.json`. */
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
      domain: domains[owner.domain].title,
      aliases: [],
      keywords: [owner.title],
    };
  }),
  ...careerFamilies.flatMap(({ title, careers }) => careers.map((career): SearchEntry => ({
    href: careerHref(career.slug),
    title: career.title,
    kind: "formacao",
    domain: `Formações em ${title}`,
    aliases: career.aliases,
    keywords: career.keywords,
  }))),
  {
    href: CAREERS_HREF,
    title: "Formações",
    kind: "pagina",
    domain: "Biblioteca",
    aliases: ["Profissões", "Carreiras", "Trilhas de estudo"],
    keywords: ["profissão", "carreira", "trilha", "roadmap", "vaga", "qual área escolher"],
  },
  {
    href: "/indice-a-z",
    title: "Índice A–Z",
    kind: "pagina",
    domain: "Biblioteca",
    aliases: ["Índice alfabético", "Enciclopédia"],
    keywords: ["todos os conceitos"],
  },
  {
    href: "/sobre",
    title: "Sobre o CODEX",
    kind: "pagina",
    domain: "Biblioteca",
    aliases: [author.name, "Direitos autorais do CODEX", "Autor do CODEX"],
    keywords: ["quem criou o codex", "copyright"],
  },
];
