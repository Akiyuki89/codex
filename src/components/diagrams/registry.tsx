import type { ComponentType } from "react";
import { ConwayMirror, FiveVariables, ServantPyramids, TechnologyTriad } from "./leadership-diagrams";
import {
  BigODemo,
  BinarySearchDemo,
  BubbleSortDemo,
  EventDemo,
  InsertionSortDemo,
  MergeSortDemo,
  QuickSortDemo,
  RequestCycleDemo,
  SelectionSortDemo,
  ShellSortDemo,
  StageAdvisor,
} from "@/components/demos";
import {
  AddOns,
  ComponentScreen,
  Defense,
  Leadership,
  Deployment,
  Monitoring,
  Pipeline,
  RelatedTables,
  SearchComparison,
  ServerFlow,
  MobilePaths,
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
import { MicroservicesTopology } from "./microservices-diagrams";
import { IsolationBridge, IsolationPool, IsolationSilo, Planes, TenantLifecycle } from "./tenant-diagrams";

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
  "bubble-sort": { Component: BubbleSortDemo, interactive: true },
  "selection-sort": { Component: SelectionSortDemo, interactive: true },
  "insertion-sort": { Component: InsertionSortDemo, interactive: true },
  "shell-sort": { Component: ShellSortDemo, interactive: true },
  "merge-sort": { Component: MergeSortDemo, interactive: true },
  "quick-sort": { Component: QuickSortDemo, interactive: true },
  "big-o": { Component: BigODemo, interactive: true },
  paradigmas: { Component: Paradigms, compact: true },
  objetos: { Component: Objects },
  "pipeline-funcional": { Component: FunctionalPipeline },
  eventos: { Component: EventDemo, interactive: true },
  "ciclo-da-requisicao": { Component: RequestCycleDemo, interactive: true },
  gateway: { Component: Gateway, compact: true },
  idempotencia: { Component: IdempotencyDiagram },
  rede: { Component: Network, compact: true },
  http: { Component: HttpExchange },
  conteineres: { Component: Containers },
  indice: { Component: IndexLookup },
  componentes: { Component: ComponentScreen, compact: true },
  servidor: { Component: ServerFlow, compact: true },
  celular: { Component: MobilePaths, compact: true },
  variantes: { Component: Variants, compact: true },
  defesa: { Component: Defense, compact: true },
  lideranca: { Component: Leadership, compact: true },
  "cinco-variaveis": { Component: FiveVariables },
  "triade-tecnologica": { Component: TechnologyTriad },
  "lideranca-servidora": { Component: ServantPyramids },
  "lei-de-conway": { Component: ConwayMirror },
  "estagio-da-empresa": { Component: StageAdvisor, interactive: true },
  complementos: { Component: AddOns, compact: true },
  tabelas: { Component: RelatedTables, compact: true },
  pipeline: { Component: Pipeline, compact: true },
  monitoramento: { Component: Monitoring, compact: true },
  publicacao: { Component: Deployment, compact: true },
  "comparacao-de-buscas": { Component: SearchComparison, compact: true },
  "isolamento-silo": { Component: IsolationSilo },
  "isolamento-bridge": { Component: IsolationBridge },
  "isolamento-pool": { Component: IsolationPool },
  "control-plane-e-data-plane": { Component: Planes },
  "ciclo-do-tenant": { Component: TenantLifecycle },
  "topologia-de-microsservicos": { Component: MicroservicesTopology },
};
