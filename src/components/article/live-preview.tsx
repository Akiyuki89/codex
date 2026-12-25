"use client";

import { Monitor, RectangleHorizontal, Smartphone, Tablet } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const widths = [
  { label: "Celular", value: "320px", Icon: Smartphone },
  { label: "Tablet", value: "560px", Icon: Tablet },
  { label: "Inteiro", value: "100%", Icon: Monitor },
];

const base = `body{margin:16px;font:16px/1.5 system-ui,sans-serif;color:#1b2430;background:#fff}`;

/**
 * Mostra um exemplo de HTML e CSS funcionando, como em um navegador à parte.
 * O `sandbox` não tem `allow-scripts`: nada do exemplo executa código.
 */
export function LivePreview({ html, css, height, resizable }: { html: string; css: string; height?: number; resizable: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver>(undefined);
  const [measured, setMeasured] = useState(96);
  const [width, setWidth] = useState("100%");

  const connect = useCallback(() => {
    const page = frame.current?.contentDocument;
    if (!page?.body?.childElementCount) return;
    // Um link levaria o quadro para outra página. Os que apontam para um `id` rolam até ele.
    page.onclick = (event) => {
      const link = (event.target as Element).closest?.("a[href], area[href]");
      if (!link) return;
      event.preventDefault();
      const id = link.getAttribute("href")!.match(/^#(.+)/)?.[1];
      if (id) page.getElementById(id)?.scrollIntoView({ block: "nearest" });
    };
    if (height) return;
    observer.current?.disconnect();
    // A borda do quadro conta na altura dele: 1 px em cima e 1 px embaixo.
    observer.current = new ResizeObserver(() => setMeasured(Math.ceil(page.documentElement.getBoundingClientRect().height) + 2));
    observer.current.observe(page.documentElement);
  }, [height]);

  useEffect(() => {
    // O quadro pode ter carregado antes de o React assumir a página.
    connect();
    return () => observer.current?.disconnect();
  }, [connect]);

  return (
    <div className="border-t border-linha">
      <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-2 px-5">
        <span className="flex items-center gap-2 text-[14px] font-semibold text-verde">
          <RectangleHorizontal size={16} aria-hidden="true" />
          Resultado
        </span>
        {resizable && (
          <div role="group" aria-label="Largura do resultado" className="flex gap-1 max-sm:hidden">
            {widths.map(({ label, value, Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={width === value}
                onClick={() => setWidth(value)}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-semibold text-texto-2 hover:text-texto aria-pressed:bg-verde-fundo aria-pressed:text-verde"
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="px-4 pb-4">
        <iframe
          ref={frame}
          title="Resultado do exemplo"
          sandbox="allow-same-origin"
          loading="lazy"
          onLoad={connect}
          srcDoc={`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${base}</style><style>${css}</style><body>${html}</body></html>`}
          className="mx-auto block max-w-full rounded-lg border border-linha bg-white transition-[width] duration-(--duracao) motion-reduce:transition-none"
          style={{ width, height: height ?? measured, colorScheme: "light" }}
        />
      </div>
    </div>
  );
}
