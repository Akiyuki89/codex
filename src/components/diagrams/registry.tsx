import type { ComponentType } from "react";
import { BigODemo } from "@/components/demos/big-o-demo";
import { BinarySearchDemo } from "@/components/demos/binary-search-demo";
import { EventDemo } from "@/components/demos/event-demo";
import {
  AddOns,
  ComponentScreen,
  Deployment,
  Monitoring,
  Pipeline,
  RelatedTables,
  SearchComparison,
  ServerFlow,
  Variants,
} from "./area-diagrams";
import {
  BinaryTreeSearch,
  Containers,
  FunctionalPipeline,
  HttpExchange,
  IdempotencyDiagram,
  IndexLookup,
  LinkedListInsert,
  LoopFlow,
  Objects,
} from "./concept-diagrams";
import { ConditionalFlow, Gateway, Network, Paradigms, Sorting, Structures } from "./domain-diagrams";
import type { VisualId } from "./ids";

export interface Visual {
  Component: ComponentType;
  /** Demonstrações ocupam a largura toda e trazem os próprios controles. */
  interactive?: boolean;
  /** Desenhos pequenos, criados para os cartões, crescem menos no artigo. */
  compact?: boolean;
}

export const visuals: Record<VisualId, Visual> = {
  "fluxo-condicional": { Component: ConditionalFlow, compact: true },
  "fluxo-laco": { Component: LoopFlow },
  estruturas: { Component: Structures, compact: true },
  "lista-encadeada": { Component: LinkedListInsert },
  "arvore-binaria": { Component: BinaryTreeSearch },
  ordenacao: { Component: Sorting, compact: true },
  "busca-binaria": { Component: BinarySearchDemo, interactive: true },
  "big-o": { Component: BigODemo, interactive: true },
  paradigmas: { Component: Paradigms, compact: true },
  objetos: { Component: Objects },
  "pipeline-funcional": { Component: FunctionalPipeline },
  eventos: { Component: EventDemo, interactive: true },
  gateway: { Component: Gateway, compact: true },
  idempotencia: { Component: IdempotencyDiagram },
  rede: { Component: Network, compact: true },
  http: { Component: HttpExchange },
  conteineres: { Component: Containers },
  indice: { Component: IndexLookup },
  componentes: { Component: ComponentScreen, compact: true },
  servidor: { Component: ServerFlow, compact: true },
  variantes: { Component: Variants, compact: true },
  complementos: { Component: AddOns, compact: true },
  tabelas: { Component: RelatedTables, compact: true },
  pipeline: { Component: Pipeline, compact: true },
  monitoramento: { Component: Monitoring, compact: true },
  publicacao: { Component: Deployment, compact: true },
  "comparacao-de-buscas": { Component: SearchComparison, compact: true },
};
