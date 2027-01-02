import { Fragment } from "react";
import { Formula } from "./formula";

export interface WorkedStep {
  formula: string;
  reason: string;
}

/** Bloco ```conta: a primeira linha é o título, e cada linha seguinte, `fórmula | motivo`. */
export function parseSteps(source: string): { title: string; steps: WorkedStep[] } {
  const [title, ...lines] = source.split("\n").filter((line) => line.trim());
  const steps = lines.map((line) => {
    const [formula, ...reason] = line.split(" | ");
    if (!reason.length) throw new Error(`Passo sem motivo em um bloco conta: ${line}`);
    return { formula: formula.trim(), reason: reason.join(" | ").trim() };
  });
  if (steps.length < 2) throw new Error(`Bloco conta com menos de dois passos: ${title}`);
  return { title, steps };
}

/** Texto curto com fórmulas entre cifrões e destaques entre asteriscos. */
function Reason({ children }: { children: string }) {
  return children.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.startsWith("$") && part.length > 1) return <Formula key={index}>{part.slice(1, -1)}</Formula>;
    if (part.startsWith("**")) return <strong key={index} className="font-semibold text-texto">{part.slice(2, -2)}</strong>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function WorkedSteps({ source }: { source: string }) {
  const { title, steps } = parseSteps(source);
  return (
    <div className="conta rounded-cartao border border-linha bg-superficie">
      <p className="border-b border-linha px-5 py-3 font-semibold text-texto"><Reason>{title}</Reason></p>
      <ol>
        {steps.map(({ formula, reason }, index) => (
          <li key={index}>
            <span aria-hidden="true" className="conta-numero">{index + 1}</span>
            <Formula block>{formula}</Formula>
            <p className="text-[15px] leading-6 text-texto-2"><Reason>{reason}</Reason></p>
          </li>
        ))}
      </ol>
    </div>
  );
}
