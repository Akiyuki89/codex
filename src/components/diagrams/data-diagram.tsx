import { ArrowRight } from "lucide-react";
import type { DataVisual } from "@/content/types";
import { RichText } from "../article/rich-text";

/** Diagramas descritos no próprio verbete: sequência de etapas ou comparação. */
export function DataDiagram({ visual }: { visual: DataVisual }) {
  if (visual.type === "fluxo") {
    return (
      <ol className="flex flex-col gap-8 md:flex-row md:gap-9">
        {visual.steps.map((step, index) => (
          <li
            key={step.title}
            className={`relative flex-1 rounded-lg border px-4 py-3 ${
              index % 2 === 0 ? "border-verde bg-verde-fundo" : "border-lilas bg-lilas-fundo"
            }`}
          >
            <p className="text-base leading-6 font-bold text-texto">{step.title}</p>
            <p className="mt-1 text-[14.5px] leading-5"><RichText>{step.detail}</RichText></p>
            {index < visual.steps.length - 1 && (
              <ArrowRight
                size={20}
                aria-hidden="true"
                className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 rotate-90 text-texto md:top-1/2 md:left-full md:mt-0 md:ml-2 md:translate-x-0 md:-translate-y-1/2 md:rotate-0"
              />
            )}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-flow-col sm:auto-cols-fr">
      {visual.columns.map((column, index) => (
        <div
          key={column.title}
          className={`rounded-lg border px-4 py-3 ${
            index % 2 === 0 ? "border-verde bg-verde-fundo" : "border-lilas bg-lilas-fundo"
          }`}
        >
          <p className="text-base leading-6 font-bold text-texto">{column.title}</p>
          <ul className="mt-2 space-y-1.5 text-[14.5px] leading-5">
            {column.items.map((item) => <li key={item}><RichText>{item}</RichText></li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}
