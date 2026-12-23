/** Simulação local de publicação e assinatura. Nenhuma mensagem sai do navegador. */

export type ConsumerId = "notificacoes" | "estoque";
export type ConsumerStatus = "aguardando" | "recebendo" | "processando" | "concluido";
export type EventPosition = "nenhum" | "publicando" | "no-broker" | "entregue";

export interface SimulationState {
  orderNumber: number;
  event: EventPosition;
  consumers: Record<ConsumerId, ConsumerStatus>;
}

export type SimulationAction =
  | { type: "publicar" }
  | { type: "chegou-ao-broker" }
  | { type: "entregar" }
  | { type: "consumidor"; id: ConsumerId; status: ConsumerStatus }
  | { type: "reiniciar" };

export const initialSimulation: SimulationState = {
  orderNumber: 0,
  event: "nenhum",
  consumers: { notificacoes: "aguardando", estoque: "aguardando" },
};

/** Cada consumidor segue o próprio ritmo: um não espera pelo outro. */
export const simulationTimeline: readonly {
  at: number;
  action: SimulationAction;
}[] = [
  { at: 1000, action: { type: "chegou-ao-broker" } },
  { at: 1700, action: { type: "entregar" } },
  { at: 2700, action: { type: "consumidor", id: "notificacoes", status: "processando" } },
  { at: 2700, action: { type: "consumidor", id: "estoque", status: "processando" } },
  { at: 3700, action: { type: "consumidor", id: "notificacoes", status: "concluido" } },
  { at: 5200, action: { type: "consumidor", id: "estoque", status: "concluido" } },
];

export function isRunning(state: SimulationState): boolean {
  return (
    state.event !== "nenhum" &&
    Object.values(state.consumers).some((status) => status !== "concluido")
  );
}

export function simulationReducer(
  state: SimulationState,
  action: SimulationAction,
): SimulationState {
  switch (action.type) {
    case "publicar":
      if (isRunning(state)) return state;
      return {
        ...initialSimulation,
        orderNumber: state.orderNumber + 1,
        event: "publicando",
      };
    case "chegou-ao-broker":
      return { ...state, event: "no-broker" };
    case "entregar":
      return {
        ...state,
        event: "entregue",
        consumers: { notificacoes: "recebendo", estoque: "recebendo" },
      };
    case "consumidor":
      return {
        ...state,
        consumers: { ...state.consumers, [action.id]: action.status },
      };
    case "reiniciar":
      return initialSimulation;
  }
}
