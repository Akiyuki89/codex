"use client";

import { useState } from "react";
import { practices, stages, type Advice } from "@/content/stages";

const groups: { advice: Advice; title: string; className: string }[] = [
  { advice: "prioridade", title: "Prioridade agora", className: "border-verde/45 bg-verde-fundo" },
  { advice: "avalie", title: "Avalie", className: "border-lilas/45 bg-lilas-fundo" },
  { advice: "espere", title: "Espere", className: "border-linha-forte" },
];

export function StageAdvisor() {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <div role="group" aria-label="Estágio da empresa" className="flex flex-wrap gap-3">
        {stages.map(({ name }, index) => (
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

      <div role="status">
        <p className="mt-5 text-[17px] leading-7 text-texto">{stages[selected].description}</p>
        <div className="mt-5 space-y-4">
          {groups.map(({ advice, title, className }) => {
            const names = practices.filter((practice) => practice.advice[selected] === advice).map(({ name }) => name);
            return names.length > 0 && (
              <section key={advice} className={`rounded-cartao border p-4 ${className}`}>
                <h3 className="font-bold text-texto">{title}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {names.map((name) => (
                    <li key={name} className="rounded-lg border border-linha-forte bg-superficie px-3 py-1 text-[15px] text-texto">{name}</li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
