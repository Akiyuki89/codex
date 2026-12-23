"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  MAX_N,
  MIN_N,
  curvePath,
  growthFunctions,
  nAtPosition,
  xPosition,
  yPosition,
  type PlotArea,
} from "@/lib/growth";

const HEIGHT = 340;
const presets = [2, 16, 128, 1024];
const format = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

/** Desenhar em 1:1 com a largura real mantém os rótulos legíveis no celular. */
function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export function BigODemo() {
  const id = useId();
  const [n, setN] = useState(16);
  const [container, width] = useWidth(720);

  const area: PlotArea = { left: 48, top: 26, width: Math.max(120, width - 48 - 82), height: HEIGHT - 26 - 50 };
  const bottom = area.top + area.height;
  const right = area.left + area.width;
  const cursorX = xPosition(n, area);

  function pickN(event: PointerEvent<SVGSVGElement>) {
    if (event.type === "pointermove" && event.buttons === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setN(nAtPosition(((event.clientX - bounds.left) / bounds.width) * width, area));
  }

  return (
    <div>
      <div ref={container}>
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="img"
          aria-label={`Curvas de crescimento com eixo vertical logarítmico, marcadas em n igual a ${n}. Os valores estão na tabela a seguir.`}
          onPointerDown={pickN}
          onPointerMove={pickN}
          className="diagram cursor-crosshair touch-pan-y select-none"
        >
          <text x={0} y={9} fontSize={13} fill="var(--texto-2)">Operações (escala logarítmica)</text>
          {[0, 1, 2, 3, 4, 5, 6].map((exponent) => {
            const y = yPosition(10 ** exponent, area);
            return (
              <g key={exponent}>
                <line x1={area.left} x2={right} y1={y} y2={y} stroke="var(--grade)" />
                <text x={area.left - 8} y={y} textAnchor="end" dominantBaseline="central" fontSize={13} fill="var(--texto-2)">
                  {exponent === 0 ? "1" : <>10<tspan dy={-5} fontSize={10}>{exponent}</tspan></>}
                </text>
              </g>
            );
          })}
          <line x1={area.left} x2={right} y1={bottom} y2={bottom} stroke="var(--linha-forte)" />
          {[2, 256, 512, 768, 1024].map((tick) => (
            <text key={tick} x={xPosition(tick, area)} y={bottom + 18} textAnchor="middle" fontSize={13} fill="var(--texto-2)">
              {tick}
            </text>
          ))}
          <text x={area.left + area.width / 2} y={bottom + 41} textAnchor="middle" fontSize={13} fill="var(--texto-2)">
            Tamanho da entrada (n)
          </text>
          <line x1={cursorX} x2={cursorX} y1={area.top} y2={bottom} stroke="var(--texto-2)" strokeWidth={1.5} strokeDasharray="6 4" />
          {growthFunctions.map((fn) => (
            <path key={fn.id} d={curvePath(fn, area)} fill="none" stroke={fn.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {growthFunctions.map((fn) => (
            <g key={fn.id}>
              <circle cx={cursorX} cy={yPosition(fn.evaluate(n), area)} r={5} fill={fn.color} stroke="var(--superficie)" strokeWidth={2} />
              <text x={right + 10} y={yPosition(fn.evaluate(MAX_N), area)} dominantBaseline="central" fontSize={13} fontWeight={600} fill="var(--texto)">
                {fn.notation}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label htmlFor={id} className="font-semibold text-texto">
          Tamanho da entrada: n = <output htmlFor={id} className="text-verde">{format(n)}</output>
        </label>
        <div role="group" aria-label="Valores prontos de n" className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button key={preset} type="button" aria-pressed={n === preset} onClick={() => setN(preset)} className="botao aria-pressed:border-verde aria-pressed:text-verde">
              {preset}
            </button>
          ))}
        </div>
      </div>
      <input id={id} type="range" min={MIN_N} max={MAX_N} step={1} value={n} onChange={(event) => setN(Number(event.target.value))} className="mt-2" />

      <table className="mt-3 w-full text-left">
        <caption className="sr-only">{`Valor de cada função para n igual a ${n}`}</caption>
        <thead className="text-[14px]">
          <tr className="border-b border-linha">
            <th scope="col" className="py-2 font-semibold">Função</th>
            <th scope="col" className="py-2 font-semibold">Crescimento</th>
            <th scope="col" className="py-2 text-right font-semibold">Valor</th>
          </tr>
        </thead>
        <tbody>
          {growthFunctions.map((fn) => (
            <tr key={fn.id} className="border-b border-linha last:border-b-0">
              <th scope="row" className="py-2 font-semibold whitespace-nowrap text-texto">
                <span aria-hidden="true" className="mr-2 inline-block h-[3px] w-4 rounded align-middle" style={{ background: fn.color }} />
                {fn.notation}
              </th>
              <td className="py-2">{fn.name}</td>
              <td data-growth={fn.id} className="py-2 text-right text-texto tabular-nums">{format(fn.evaluate(n))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
