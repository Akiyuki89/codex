import type { VisualId } from "@/components/diagrams/ids";
import type { curriculum } from "./curriculum";

/** Slugs usados nas URLs. Um slug fora desta lista não compila no catálogo. */
export const domainSlugs = [
  "fundamentos-da-programacao",
  "front-end",
  "desenvolvimento-mobile",
  "back-end",
  "bibliotecas-e-complementos",
  "banco-de-dados",
  "ci-cd",
  "infraestrutura-devops",
  "observabilidade-e-qualidade",
  "arquitetura-de-software",
  "engenharia-de-performance",
  "variantes-do-programador",
  "cybersec-devsecops",
  "manual-da-idempotencia-do-rei",
] as const;

export const trackSlugs = [
  "linux",
  "git-github",
  "html",
  "css",
  "javascript",
  "typescript",
  "react",
  "nextjs",
  "vuejs",
  "nuxtjs",
  "angular",
  "react-native",
  "kotlin",
  "swift",
  "flutter-dart",
  "nodejs",
  "express",
  "fastify",
  "nestjs",
  "adonisjs",
  "java",
  "php",
  "sass",
  "styled-components",
  "tailwindcss",
  "threejs",
  "redis",
  "bullmq",
  "rabbitmq",
  "websocket",
  "grpc",
  "graphql",
  "sql",
  "postgresql",
  "mongodb",
  "github-actions",
  "argocd",
  "docker",
  "kubernetes",
  "terraform",
  "ansible",
  "cloudflare",
  "aws",
  "gcp",
  "azure",
  "digitalocean",
  "deploys-rapidos",
  "opentelemetry",
  "prometheus-grafana",
  "istio",
  "sonarqube",
  "matematica",
  "trafego-pago",
  "python",
  "cpp",
  "csharp",
  "lua",
  "go",
  "rust",
  "machine-learning",
] as const;


export type DomainSlug = (typeof domainSlugs)[number];
export type TrackSlug = (typeof trackSlugs)[number];
type Curriculum = typeof curriculum;
/** Uma trilha pertence a uma tecnologia ou reúne os conceitos gerais de uma área. */
export type TrailSlug = keyof Curriculum;
/** O slug de um artigo é cadastrado em `curriculum.ts`, no lugar em que ele é estudado. */
type CurriculumModule = Curriculum[TrailSlug][number];
type TopicModule =
  | Extract<CurriculumModule, { sections: unknown }>
  | Extract<CurriculumModule, { submodules: unknown }>["submodules"][number];
type CurriculumTopic = TopicModule["sections"][number]["topics"][number];
export type ConceptSlug = Extract<CurriculumTopic, string> | Extract<CurriculumTopic, { article: string }>["article"];

export interface Domain {
  slug: DomainSlug;
  title: string;
  /** Nome curto para o menu, quando o título não cabe. */
  menuLabel?: string;
  /** Como chamar os itens da área, quando não são tecnologias. */
  tracksLabel?: string;
  /** Frase curta usada nos cartões. */
  description: string;
  /** Introdução da página do domínio, um item por parágrafo. */
  intro: string[];
  visual: VisualId;
  aliases: string[];
  keywords: string[];
}

/** Tecnologia estudada dentro de uma área, como JavaScript em Fundamentos. */
export interface Track {
  slug: TrackSlug;
  title: string;
  domain: DomainSlug;
  description: string;
  intro: string;
  /** O que é bom conhecer antes de começar a trilha. */
  prerequisites: (TrackSlug | ConceptSlug)[];
  aliases: string[];
  keywords: string[];
}

export type CodeLanguage =
  | "TypeScript"
  | "Python"
  | "C++"
  | "Java"
  | "TSX"
  | "JavaScript"
  | "SQL"
  | "JSON"
  | "YAML"
  | "Bash"
  | "HTTP"
  | "Dockerfile"
  | "Nginx"
  | "INI"
  | "C"
  | "HCL"
  | "Go"
  | "Rust"
  | "C#"
  | "Kotlin"
  | "PHP"
  | "Blade"
  | "Twig"
  | "Swift"
  | "Dart"
  | "Vue"
  | "TOML"
  | "CSV"
  | "Jinja"
  | "Diff"
  | "PromQL"
  | "LogQL"
  | "Bicep"
  | "XML"
  | "KQL"
  | "CMake"
  | "GLSL"
  | "HLSL"
  | "Razor"
  | "Properties"
  | "HTML"
  | "CSS"
  | "SCSS"
  | "Redis"
  | "Protobuf"
  | "Prisma"
  | "GraphQL"
  | "Lua"
  | "Texto";

export interface CodeSample {
  language: CodeLanguage;
  /** Nome do arquivo. Vários arquivos em sequência viram abas. */
  file?: string;
  code: string;
  /** Depende de framework, módulo ou serviço: os testes não o executam. */
  external?: boolean;
}

/** Ilustração descrita por dados, para verbetes sem desenho próprio. */
export type DataVisual =
  | {
      type: "fluxo";
      steps: { title: string; detail: string }[];
    }
  | {
      type: "comparacao";
      columns: { title: string; items: string[] }[];
    };

interface ConceptBase {
  slug: ConceptSlug;
  title: string;
  domain: DomainSlug;
  /** Tecnologia a que o artigo pertence. Sem ela, é um conceito geral da área. */
  track?: TrackSlug;
  aliases: string[];
  keywords: string[];
  summary: string;
  related: ConceptSlug[];
}

/** Artigo com as seções fixas do CODEX, de “O que é” a “Erro comum”. */
export interface GuidedConcept extends ConceptBase {
  visual: VisualId | DataVisual;
  visualCaption: string;
  whatItIs: string[];
  problem: string[];
  howItWorks: string[];
  whenToUse: string[];
  limitations: string[];
  example: {
    intro: string;
    /** Mais de um item exibe o seletor; todos devem produzir o mesmo resultado. */
    samples: CodeSample[];
    /** Saída esperada, exatamente como impressa. */
    result: string;
    explanation: string;
  };
  commonMistake: {
    title: string;
    description: string;
    sample?: CodeSample;
  };
}

/** Artigo de texto livre, escrito em Markdown em `texts/<slug>.md`. */
export interface AuthoredConcept extends ConceptBase {
  authored: true;
}

/** Textos aceitam `trechos de código` entre crases. */
export type Concept = GuidedConcept | AuthoredConcept;

/** Grupo de artigos exportado por um arquivo de `concepts/`. */
export type ConceptMap = Partial<Record<ConceptSlug, Concept>>;
