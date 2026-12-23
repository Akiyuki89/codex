import { describe, expect, it } from "vitest";
import { cycleScenarios, cycleStages, stageStates } from "./request-cycle";

const order = cycleStages.map(({ id }) => id);

describe("ciclo da requisição no NestJS", () => {
  it.each(cycleScenarios.map((scenario) => [scenario.name, scenario.frames] as const))("%s segue a ordem das etapas e termina na resposta", (_, frames) => {
    const positions = frames.map(({ stage }) => order.indexOf(stage));
    expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b));
    expect(frames.at(-1)!.stage).toBe("response");
  });

  it("chama o filter só quando há falha, logo depois dela", () => {
    cycleScenarios.forEach(({ frames }) => {
      const failure = frames.findIndex(({ failed }) => failed);
      const filter = frames.findIndex(({ stage }) => stage === "filter");
      expect(filter).toBe(failure < 0 ? -1 : failure + 1);
    });
  });

  it("marca as etapas puladas depois de uma recusa do guard", () => {
    const { frames } = cycleScenarios[1];
    expect(stageStates(frames, 1)).toMatchObject({ middleware: "passou", guard: "falhou", pipe: "espera" });
    expect(stageStates(frames, frames.length - 1)).toEqual({
      middleware: "passou",
      guard: "falhou",
      antes: "pulada",
      pipe: "pulada",
      controller: "pulada",
      service: "pulada",
      depois: "pulada",
      filter: "passou",
      response: "atual",
    });
  });

  it("pula o filter quando tudo dá certo", () => {
    const { frames } = cycleScenarios[0];
    expect(stageStates(frames, frames.length - 1).filter).toBe("pulada");
  });
});
