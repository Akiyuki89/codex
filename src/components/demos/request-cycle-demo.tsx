"use client";

import { useState } from "react";
import { Check, Minus, Pause, Play, RotateCcw, StepBack, StepForward, X } from "lucide-react";
import { cycleScenarios, cycleStages, stageStates, type CycleFrame, type StageState } from "@/lib/request-cycle";
import { usePlayback } from "./use-playback";

const stepDuration = 1900;

const stateStyles: Record<StageState, string> = {
  espera: "border-linha-forte bg-superficie-2 text-texto-2",
  atual: "border-lilas bg-lilas-fundo text-texto",
  passou: "border-verde/60 bg-verde-fundo text-texto",
  falhou: "border-erro bg-erro/10 text-texto",
  pulada: "border-dashed border-linha-forte text-texto-2",
};

const stateLabels: Record<StageState, string> = {
  espera: "ainda não chegou",
  atual: "agora",
  passou: "passou",
  falhou: "erro aqui",
  pulada: "não rodou",
};

function StateIcon({ state }: { state: StageState }) {
  if (state === "passou") return <Check size={16} className="text-verde" />;
  if (state === "falhou") return <X size={16} className="text-erro" />;
  if (state === "pulada") return <Minus size={16} />;
  return <span className={`size-2 rounded-full ${state === "atual" ? "bg-lilas" : "bg-linha-forte"}`} />;
}

function Cycle({ frames }: { frames: CycleFrame[] }) {
  const { index, last, playing, stageRef, goTo } = usePlayback(frames.length, stepDuration);
  const states = stageStates(frames, index);
  const finished = index === last;
  const [Icon, action] = playing ? [Pause, "Pausar"] : finished ? [RotateCcw, "Repetir"] : [Play, "Reproduzir"];

  return (
    <>
      <div ref={stageRef} className="mt-5">
        <ol className="grid gap-2 sm:grid-cols-3">
          {cycleStages.map(({ id, name, role }) => {
            const state = states[id];
            return (
              <li
                key={id}
                data-stage={id}
                data-state={state}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors duration-300 ${stateStyles[state]}`}
              >
                <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                  <StateIcon state={state} />
                </span>
                <span className="min-w-0 leading-5">
                  <span className="block font-bold">{name}</span>
                  <span className="block text-[14px] text-texto-2">{role}</span>
                </span>
                <span className="sr-only">{stateLabels[state]}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <p aria-live={playing ? "off" : "polite"} className="mt-4 flex min-h-[84px] items-center justify-center text-center text-[17px] text-texto sm:min-h-[56px]">
        {frames[index].message}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => goTo(finished ? 0 : index, !playing)} className="botao botao-principal">
          <Icon size={17} aria-hidden="true" />
          {action}
        </button>
        <button type="button" aria-disabled={index === 0} onClick={() => index > 0 && goTo(index - 1, false)} className="botao">
          <StepBack size={17} aria-hidden="true" />
          Voltar
        </button>
        <button type="button" aria-disabled={finished} onClick={() => !finished && goTo(index + 1, false)} className="botao">
          <StepForward size={17} aria-hidden="true" />
          Avançar
        </button>
      </div>
    </>
  );
}

/** Caminho de uma requisição pelo NestJS, com três jeitos de dar errado. */
export function RequestCycleDemo() {
  const [selected, setSelected] = useState(0);

  return (
    <div role="group" aria-label="Animação: o caminho de uma requisição no NestJS">
      <div role="group" aria-label="O que acontece com a requisição" className="flex flex-wrap gap-3">
        {cycleScenarios.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className="botao aria-pressed:border-verde aria-pressed:text-verde"
          >
            {name}
          </button>
        ))}
      </div>
      <Cycle key={selected} frames={cycleScenarios[selected].frames} />
    </div>
  );
}
