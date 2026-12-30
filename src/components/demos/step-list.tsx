import { Pause, Play, RotateCcw } from "lucide-react";
import type { usePlayback } from "./use-playback";

type Mark = "neutro" | "sim" | "nao";

const markColors: Record<Mark, string> = {
  neutro: "border-lilas text-lilas",
  sim: "border-verde text-verde",
  nao: "border-erro text-erro",
};

/** Legendas de uma animação por passos: clicar em uma mostra o passo, e o botão toca, pausa ou repete. */
export function StepList({
  steps,
  duration,
  index,
  last,
  playing,
  goTo,
}: {
  steps: { caption: string; mark: Mark }[];
  duration: number;
} & Pick<ReturnType<typeof usePlayback>, "index" | "last" | "playing" | "goTo">) {
  const finished = index === last;
  const [Icon, action] = playing ? [Pause, "Pausar"] : finished ? [RotateCcw, "Repetir"] : [Play, "Reproduzir"];
  return (
    <div className="flex flex-col p-3">
      <ol className="mb-3 space-y-1">
        {steps.map(({ caption, mark }, step) => (
          <li key={caption}>
            <button
              type="button"
              aria-current={step === index ? "step" : undefined}
              onClick={() => goTo(step, false)}
              className="relative flex w-full gap-3 overflow-hidden rounded-lg p-2.5 text-left text-[15px] leading-[22px] text-texto-2 hover:bg-superficie-2 aria-[current]:bg-superficie-2 aria-[current]:text-texto"
            >
              <span
                aria-hidden="true"
                className={`grid size-[22px] shrink-0 place-items-center rounded-full border text-[12px] font-bold ${markColors[mark]}`}
              >
                {step + 1}
              </span>
              {caption}
              {playing && step === index && (
                <span aria-hidden="true" className="progresso" style={{ animationDuration: `${duration}ms` }} />
              )}
            </button>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => goTo(finished ? 0 : index, !playing)}
        className="mt-auto flex min-h-10 items-center justify-center gap-2 rounded-lg border border-linha-forte px-4 text-[15px] font-semibold text-texto hover:border-verde hover:text-verde"
      >
        <Icon size={17} aria-hidden="true" />
        {action}
      </button>
    </div>
  );
}
