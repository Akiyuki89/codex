"use client";

import { Pause, Play, RotateCcw, StepBack, StepForward } from "lucide-react";
import {
  sampleList,
  shellSortList,
  traceBubbleSort,
  traceInsertionSort,
  traceMergeSort,
  traceQuickSort,
  traceSelectionSort,
  traceShellSort,
  valuesOf,
  type SortFrame,
  type Tone,
} from "@/lib/sorting";
import { usePlayback } from "./use-playback";

const stepDuration = 1300;
const rowHeight = 60;

const toneStyles: Record<Tone, string> = {
  neutro: "border-linha-forte bg-superficie-2 text-texto",
  apagado: "border-dashed border-linha-forte bg-transparent text-texto-2 opacity-70",
  foco: "border-lilas bg-lilas text-fundo",
  exame: "border-lilas bg-superficie-2 text-lilas",
  movimento: "border-erro bg-erro text-fundo",
  pronto: "border-verde bg-verde-fundo text-verde",
};

const pieceStyle = "w-full rounded-lg border text-lg font-bold transition-colors duration-300";

interface SortDemoProps {
  title: string;
  frames: SortFrame[];
  legend: [Tone, string][];
}

/** Algoritmos que ordenam no próprio array: barras que trocam de lugar. */
function Bars({ frame }: { frame: SortFrame }) {
  const highest = Math.max(...frame.items.map(({ value }) => value));
  return frame.items.map(({ id, value, column, raised, tone }) => (
    <div
      key={id}
      className="barra absolute bottom-0 left-0 flex h-full items-end px-1 sm:px-1.5"
      style={{ width: `${100 / frame.items.length}%`, transform: `translate(${column * 100}%, ${raised ? -9 : 0}%)` }}
    >
      <span className={`grid place-items-start justify-center pt-2 ${pieceStyle} ${toneStyles[tone]}`} style={{ height: `${20 + (value / highest) * 70}%` }}>
        {value}
      </span>
    </div>
  ));
}

/** Algoritmos recursivos: cada linha é um nível, e cada contorno é uma sublista. */
function Levels({ frame }: { frame: SortFrame }) {
  const width = 100 / frame.items.length;
  return (
    <>
      {frame.groups.map(({ row, from, to }) => (
        <div
          key={`${row}-${from}`}
          className="absolute px-0.5"
          style={{ left: `${from * width}%`, width: `${(to - from + 1) * width}%`, top: row * rowHeight, height: rowHeight - 6 }}
        >
          <div className="h-full rounded-xl border border-dashed border-linha-forte" />
        </div>
      ))}
      {frame.items.map(({ id, value, column, row, tone }) => (
        <div
          key={id}
          className="barra absolute left-0 top-0 px-1.5"
          style={{ width: `${width}%`, transform: `translate(${column * 100}%, ${row * rowHeight + 6}px)` }}
        >
          <span className={`grid h-[42px] place-items-center ${pieceStyle} ${toneStyles[tone]}`}>{value}</span>
        </div>
      ))}
    </>
  );
}

function SortDemo({ title, frames, legend }: SortDemoProps) {
  const { index, last, playing, stageRef, goTo } = usePlayback(frames.length, stepDuration);
  const frame = frames[index];
  const levels = Math.max(...frames.at(-1)!.groups.map(({ row }) => row + 1), 0);
  const finished = index === last;
  const [Icon, action] = playing ? [Pause, "Pausar"] : finished ? [RotateCcw, "Repetir"] : [Play, "Reproduzir"];

  return (
    <div role="group" aria-label={`Animação: ${title}`}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 text-[15px]">
        <p className="font-bold text-texto">{frame.heading}</p>
        {frame.variable && <p className="font-mono text-[14px] text-texto">{frame.variable}</p>}
      </div>

      <div ref={stageRef} aria-hidden="true" className="relative mx-auto mt-4 max-w-md" style={{ height: levels ? levels * rowHeight : 208 }}>
        {levels ? <Levels frame={frame} /> : <Bars frame={frame} />}
      </div>

      <p aria-live={playing ? "off" : "polite"} className="mt-5 flex min-h-[84px] items-center justify-center text-center text-[17px] text-texto sm:min-h-[56px]">
        <span>
          {frame.message}
          {!levels && <span className="sr-only">{` Lista: ${valuesOf(frame).join(", ")}.`}</span>}
        </span>
      </p>

      <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-superficie-2">
        <div className="h-full bg-verde transition-[width] duration-300" style={{ width: `${(index / last) * 100}%` }} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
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
        <ul aria-label="Legenda" className="flex w-full flex-wrap gap-x-5 gap-y-1 text-[14px]">
          {legend.map(([tone, label]) => (
            <li key={tone} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-3.5 rounded-sm border ${toneStyles[tone]}`} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const bubbleSort: SortDemoProps = {
  title: "Bubble Sort, comparando e trocando vizinhos",
  frames: traceBubbleSort(sampleList),
  legend: [["foco", "Comparando"], ["movimento", "Trocando"], ["pronto", "No lugar certo"]],
};

const selectionSort: SortDemoProps = {
  title: "Selection Sort, procurando o menor valor",
  frames: traceSelectionSort(sampleList),
  legend: [["foco", "Menor até agora"], ["exame", "Comparando"], ["movimento", "Trocando"], ["pronto", "No lugar certo"]],
};

const insertionSort: SortDemoProps = {
  title: "Insertion Sort, inserindo cada valor na parte ordenada",
  frames: traceInsertionSort(sampleList),
  legend: [["foco", "Valor da vez (key)"], ["movimento", "Andou para a direita"], ["pronto", "Parte ordenada"]],
};

const shellSort: SortDemoProps = {
  title: "Shell Sort, do incremento 4 ao incremento 1",
  frames: traceShellSort(shellSortList),
  legend: [["foco", "Valor da vez (key)"], ["movimento", "Andou para a direita"], ["pronto", "Em ordem no grupo"], ["apagado", "Fora do grupo"]],
};

const mergeSort: SortDemoProps = {
  title: "Merge Sort, dividindo e juntando",
  frames: traceMergeSort(sampleList),
  legend: [["foco", "Subindo agora"], ["pronto", "Sublista ordenada"]],
};

const quickSort: SortDemoProps = {
  title: "Quick Sort, separando em volta do pivot",
  frames: traceQuickSort(sampleList),
  legend: [["foco", "Pivot"], ["exame", "Descendo agora"], ["pronto", "No lugar certo"]],
};

export const BubbleSortDemo = () => <SortDemo {...bubbleSort} />;
export const SelectionSortDemo = () => <SortDemo {...selectionSort} />;
export const InsertionSortDemo = () => <SortDemo {...insertionSort} />;
export const ShellSortDemo = () => <SortDemo {...shellSort} />;
export const MergeSortDemo = () => <SortDemo {...mergeSort} />;
export const QuickSortDemo = () => <SortDemo {...quickSort} />;
