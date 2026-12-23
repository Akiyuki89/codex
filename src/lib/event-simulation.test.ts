import { describe, expect, it } from "vitest";
import { initialSimulation, isRunning, simulationReducer, simulationTimeline } from "./event-simulation";

const publish = (state = initialSimulation) => simulationReducer(state, { type: "publicar" });

describe("simulação de eventos", () => {
  it("entrega o evento às duas assinaturas e conclui", () => {
    const actions = simulationTimeline.map((item) => item.action);
    const delivered = actions.slice(0, 2).reduce(simulationReducer, publish());
    expect(delivered.consumers).toEqual({ notificacoes: "recebendo", estoque: "recebendo" });

    const final = actions.reduce(simulationReducer, publish());
    expect(final.consumers).toEqual({ notificacoes: "concluido", estoque: "concluido" });
    expect(isRunning(final)).toBe(false);
  });

  it("ignora nova publicação durante a entrega e permite outra ao final", () => {
    const running = publish();
    expect(publish(running)).toBe(running);
    const final = simulationTimeline.map((item) => item.action).reduce(simulationReducer, running);
    expect(publish(final).orderNumber).toBe(2);
  });

  it("reinicia de qualquer ponto", () => {
    expect(simulationReducer(publish(), { type: "reiniciar" })).toEqual(initialSimulation);
  });
});
