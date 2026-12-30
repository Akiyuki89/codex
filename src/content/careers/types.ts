import type { ConceptSlug, TrackSlug, TrailSlug } from "../types";

/** Um passo da trilha: tecnologia, módulo (como `react-4`) ou artigo. */
export type StepSlug = TrackSlug | ConceptSlug | `${TrailSlug}-${number}` | `${TrailSlug}-${number}-${number}`;

export interface Stage {
  title: string;
  /** O que a pessoa consegue fazer ao terminar a etapa. */
  goal: string;
  steps: StepSlug[];
  /** Passo que é um projeto para pôr em prática. */
  project?: StepSlug;
}

/** Profissão da área de tecnologia, com a trilha para chegar até ela. */
export interface Career {
  slug: string;
  title: string;
  /** Outros nomes que aparecem em vagas. */
  aliases: string[];
  keywords: string[];
  /** O que faz, em uma frase. */
  summary: string;
  /** Para que a função existe. */
  purpose: string;
  /** Tarefas do dia a dia. */
  tasks: string[];
  /** Por onde se costuma entrar. */
  entry: string;
  path: Stage[];
  /** Assuntos importantes que o CODEX não ensina. */
  beyond?: string[];
  similar: { career: string; difference: string }[];
}

export interface CareerFamily {
  slug: string;
  title: string;
  description: string;
  careers: Career[];
}
