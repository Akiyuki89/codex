"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import type { CodeSample } from "@/content/types";

/** `html` é o código já colorido, vindo de `highlight.ts`. */
type RenderedSample = Pick<CodeSample, "file" | "language"> & { html: string };

type CopyStatus = "parado" | "copiado" | "falhou";

const copyLabels: Record<CopyStatus, string> = {
  parado: "Copiar",
  copiado: "Copiado",
  falhou: "Falha ao copiar",
};

function CopyButton({ source }: { source: RefObject<HTMLElement | null> }) {
  const [status, setStatus] = useState<CopyStatus>("parado");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      // `navigator.clipboard` não existe fora de contextos seguros (HTTPS ou localhost).
      await navigator.clipboard.writeText(source.current?.textContent ?? "");
      setStatus("copiado");
    } catch {
      setStatus("falhou");
    }
    timer.current = setTimeout(() => setStatus("parado"), 2500);
  }

  const Icon = status === "copiado" ? Check : status === "falhou" ? TriangleAlert : Copy;
  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={status === "parado" ? "Copiar código" : copyLabels[status]}
        className={`flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-[14px] font-semibold hover:bg-superficie-2 ${
          status === "copiado" ? "text-verde" : status === "falhou" ? "text-erro" : "text-texto-2"
        }`}
      >
        <Icon size={16} aria-hidden="true" />
        {copyLabels[status]}
      </button>
      <span role="status" className="sr-only">
        {status === "copiado" && "Código copiado."}
        {status === "falhou" && "Não foi possível copiar. Selecione o código e copie manualmente."}
      </span>
    </>
  );
}

const labelOf = ({ file, language }: RenderedSample) => file ?? language;

/** Com um exemplo, mostra só o nome. Com vários, exibe uma aba por linguagem ou por arquivo. */
export function CodeTabs({ samples, children }: { samples: RenderedSample[]; children?: ReactNode }) {
  const id = useId();
  const code = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = samples[selected];
  const hasTabs = samples.length > 1;
  const hasFiles = hasTabs && Boolean(sample.file);

  function moveTab(event: KeyboardEvent) {
    const last = samples.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setSelected(target);
    tabs.current[target]?.focus();
  }

  return (
    <div className="overflow-hidden rounded-cartao border border-linha bg-superficie">
      <div
        className={`border-b border-linha px-2 ${
          hasFiles ? "pt-2" : "flex min-h-[46px] items-center justify-between gap-2"
        }`}
      >
        {hasTabs ? (
          <div
            role="tablist"
            aria-label={hasFiles ? "Arquivos do exemplo" : "Linguagem do exemplo"}
            onKeyDown={moveTab}
            className="flex flex-wrap gap-1"
          >
            {samples.map((item, index) => (
              <button
                key={labelOf(item)}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-aba-${index}`}
                aria-selected={index === selected}
                aria-controls={`${id}-painel`}
                tabIndex={index === selected ? 0 : -1}
                onClick={() => setSelected(index)}
                className={`h-9 rounded-lg px-3 text-[14px] text-texto-2 hover:text-texto aria-selected:bg-verde-fundo aria-selected:text-verde ${
                  hasFiles ? "font-mono" : "font-semibold"
                }`}
              >
                {labelOf(item)}
              </button>
            ))}
          </div>
        ) : (
          <span className="min-w-0 px-3 text-[14px] font-semibold text-texto-2 [overflow-wrap:anywhere]">{labelOf(sample)}</span>
        )}
        {hasFiles ? (
          <div className="mt-2 flex min-h-[42px] items-center justify-between border-t border-linha">
            <span className="px-3 text-[14px] font-semibold text-texto-2">{sample.language}</span>
            <CopyButton key={labelOf(sample)} source={code} />
          </div>
        ) : (
          <CopyButton key={labelOf(sample)} source={code} />
        )}
      </div>
      <pre
        id={`${id}-painel`}
        role={hasTabs ? "tabpanel" : "region"}
        aria-label={hasTabs ? undefined : `Código: ${labelOf(sample)}`}
        aria-labelledby={hasTabs ? `${id}-aba-${selected}` : undefined}
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-[14px] leading-[1.65] text-texto focus-visible:-outline-offset-2"
      >
        <code ref={code} dangerouslySetInnerHTML={{ __html: sample.html }} />
      </pre>
      {children}
    </div>
  );
}
