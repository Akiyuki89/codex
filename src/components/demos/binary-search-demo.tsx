"use client";

import { RotateCcw, StepForward } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { demoList, traceBinarySearch, type SearchStep } from "@/lib/binary-search";

type CellState = "intervalo" | "descarte" | "meio" | "encontrado" | "fora";

const cellStyles: Record<CellState, string> = {
  intervalo: "border-verde/60 bg-verde-fundo text-texto",
  descarte: "border-dashed border-erro/70 text-texto-2",
  meio: "border-lilas bg-lilas text-fundo font-bold",
  encontrado: "border-verde bg-verde text-fundo font-bold",
  fora: "border-linha text-texto-2/75",
};

const legend: [CellState, string][] = [
  ["intervalo", "Intervalo atual"],
  ["meio", "Elemento central"],
  ["descarte", "Descartado neste passo"],
  ["fora", "Já descartado"],
];

const presets = [
  { value: 38, label: "38 (presente)" },
  { value: 40, label: "40 (ausente)" },
];

/** Índices eliminados pela comparação, incluindo o próprio meio. */
function discardedRange(step: SearchStep): [number, number] | null {
  if (step.comparison === "discard-left") return [step.left, step.middle];
  if (step.comparison === "discard-right") return [step.middle, step.right];
  return null;
}

function rangeText([start, end]: [number, number]): string {
  return start === end ? `o índice ${start} é descartado` : `os índices ${start} a ${end} são descartados`;
}

function explain(step: SearchStep, target: number): string {
  const position =
    step.left === step.right
      ? `Só resta o índice ${step.middle}, com valor ${step.value}.`
      : `O meio entre ${step.left} e ${step.right} é o índice ${step.middle}, com valor ${step.value}.`;
  const discarded = discardedRange(step);
  if (!discarded) return `${position} É o alvo: a busca termina.`;

  const isSmaller = step.comparison === "discard-left";
  const reason = isSmaller
    ? `Como ${step.value} é menor que ${target} e a lista está em ordem crescente, o alvo não pode estar no meio nem à esquerda dele`
    : `Como ${step.value} é maior que ${target} e a lista está em ordem crescente, o alvo não pode estar no meio nem à direita dele`;
  return `${position} ${reason}. Por isso, ${rangeText(discarded)}.`;
}

function cellState(index: number, step: SearchStep | undefined, exhausted: boolean): CellState {
  if (exhausted) return "fora";
  if (!step) return "intervalo";
  if (index === step.middle) return step.comparison === "found" ? "encontrado" : "meio";
  if (index < step.left || index > step.right) return "fora";
  const discarded = discardedRange(step);
  return discarded && index >= discarded[0] && index <= discarded[1] ? "descarte" : "intervalo";
}

const cellDescriptions: Record<CellState, string> = {
  intervalo: "no intervalo atual",
  descarte: "descartado neste passo",
  meio: "elemento central",
  encontrado: "alvo encontrado",
  fora: "já descartado",
};

export function BinarySearchDemo() {
  const id = useId();
  const [input, setInput] = useState("38");
  const [position, setPosition] = useState(0);

  const target = Number(input);
  const isValid = input.trim() !== "" && Number.isInteger(target);
  const trace = useMemo(() => traceBinarySearch(demoList, target), [target]);

  // Um alvo ausente ganha um quadro final, com o intervalo vazio.
  const lastPosition = trace.steps.length + (trace.result === -1 ? 1 : 0);
  const step = position > 0 ? trace.steps[position - 1] : undefined;
  const exhausted = position > trace.steps.length;
  const finished = position === lastPosition;
  const canAdvance = isValid && !finished;

  function chooseTarget(value: string) {
    setInput(value);
    setPosition(0);
  }

  let message = `O intervalo inicial vai do índice 0 ao ${demoList.length - 1}. Avance para comparar o elemento central com ${target}.`;
  if (!isValid) message = "Digite um número inteiro para iniciar a busca.";
  else if (exhausted) message = `O intervalo ficou vazio. ${target} não está na lista, e a função devolve -1.`;
  else if (step) message = explain(step, target);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={id} className="mb-1 block text-[15px] font-semibold text-texto">
            Alvo da busca
          </label>
          <input
            id={id}
            type="number"
            step={1}
            value={input}
            onChange={(event) => chooseTarget(event.target.value)}
            aria-invalid={!isValid}
            aria-describedby={`${id}-mensagem`}
            className="h-10 w-28 rounded-lg border border-linha-forte bg-superficie px-3 text-base text-texto aria-invalid:border-erro"
          />
        </div>
        {presets.map((preset) => (
          <button key={preset.value} type="button" onClick={() => chooseTarget(String(preset.value))} className="botao">
            {preset.label}
          </button>
        ))}
      </div>

      <ol
        aria-label="Lista ordenada"
        className="mt-6 grid gap-[3px] sm:gap-2"
        style={{ gridTemplateColumns: `repeat(${demoList.length}, minmax(0, 1fr))` }}
      >
        {demoList.map((value, index) => {
          const state = isValid ? cellState(index, step, exhausted) : "intervalo";
          return (
            <li key={value} data-state={state} className="text-center">
              <span className="sr-only">{`Índice ${index}, valor ${value}, ${cellDescriptions[state]}`}</span>
              <span
                aria-hidden="true"
                className={`grid h-11 place-items-center rounded-md border text-[14px] transition-colors duration-200 sm:text-base ${cellStyles[state]}`}
              >
                {value}
              </span>
              <span aria-hidden="true" className="text-[13px]">{index}</span>
            </li>
          );
        })}
      </ol>

      <ul aria-label="Legenda" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
        {legend.map(([state, label]) => (
          <li key={state} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-3.5 rounded-sm border ${cellStyles[state]}`} />
            {label}
          </li>
        ))}
      </ul>

      <p id={`${id}-mensagem`} role="status" className="mt-4 min-h-[84px] text-texto sm:min-h-[56px]">
        {isValid && step && <strong>{`Passo ${position}. `}</strong>}
        {message}
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          aria-disabled={!canAdvance}
          onClick={() => canAdvance && setPosition(position + 1)}
          className="botao botao-principal"
        >
          <StepForward size={17} aria-hidden="true" />
          Avançar um passo
        </button>
        <button type="button" onClick={() => setPosition(0)} className="botao">
          <RotateCcw size={16} aria-hidden="true" />
          Reiniciar
        </button>
      </div>
    </div>
  );
}
