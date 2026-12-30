"use client";

import { useId, useState } from "react";
import {
  axisMarks,
  drawShape,
  figureMargin,
  figureWidth,
  fillText,
  formatNumber,
  projection,
  type Drawing,
  type Figure,
  type FigureTone,
  type Scope,
} from "@/lib/figure";
import { StepList } from "./step-list";
import { usePlayback } from "./use-playback";

const stepDuration = 5200;

const colors: Record<FigureTone, string> = {
  neutro: "var(--texto-2)",
  verde: "var(--verde)",
  lilas: "var(--lilas)",
  ambar: "var(--ambar)",
  erro: "var(--erro)",
};

const strokes: Partial<Record<Drawing["kind"], number>> = {
  curva: 2.4,
  parametrica: 2.4,
  curva3: 2.4,
  nivel: 1.6,
  campo: 1.3,
  direcoes: 1.5,
  superficie: 0.6,
  superficie3: 0.6,
};

const filled: Drawing["kind"][] = ["area", "poligono", "retangulo", "disco", "entre", "retangulos", "trapezios", "pontos", "superficie", "superficie3", "poligono3"];

function Axes({ figure }: { figure: Figure }) {
  const { x, y, axes, marks, inPi, height } = figure;
  const { toX, toY } = projection(figure);
  if (axes === "nenhum") return null;
  const [left, right] = [figureMargin, figureWidth - figureMargin];
  const [top, bottom] = [figureMargin, height - figureMargin];
  // Sem o zero no plano, o eixo encosta na borda.
  const zeroX = toX(Math.min(x[1], Math.max(x[0], 0)));
  const zeroY = toY(Math.min(y[1], Math.max(y[0], 0)));
  const both = axes === "xy";
  const below = zeroY + 14 <= height ? zeroY + 14 : zeroY - 6;
  const horizontal = axisMarks(x, marks[0], inPi);
  const vertical = both ? axisMarks(y, marks[1]) : [];
  return (
    <g fontSize={11} fill="var(--texto-2)">
      {both && (
        <g stroke="var(--grade)">
          {horizontal.map(({ value }) => <line key={value} x1={toX(value)} x2={toX(value)} y1={top} y2={bottom} />)}
          {vertical.map(({ value }) => <line key={value} x1={left} x2={right} y1={toY(value)} y2={toY(value)} />)}
        </g>
      )}
      <g stroke="var(--linha-forte)" strokeWidth={1.4}>
        <line x1={left} x2={right} y1={zeroY} y2={zeroY} />
        {both && <line x1={zeroX} x2={zeroX} y1={top} y2={bottom} />}
        {!both && horizontal.map(({ value }) => <line key={value} x1={toX(value)} x2={toX(value)} y1={zeroY - 5} y2={zeroY + 5} />)}
        {!both && x[0] <= 0 && x[1] >= 0 && <line x1={zeroX} x2={zeroX} y1={zeroY - 7} y2={zeroY + 7} />}
      </g>
      {horizontal.map(({ value, text }) => <text key={value} x={toX(value)} y={both ? below : zeroY + 20} textAnchor="middle">{text}</text>)}
      {!both && x[0] <= 0 && x[1] >= 0 && <text x={zeroX} y={zeroY + 20} textAnchor="middle">0</text>}
      {vertical.map(({ value, text }) => (
        <text key={value} x={zeroX < left + 24 ? zeroX + 5 : zeroX - 5} y={toY(value) + 4} textAnchor={zeroX < left + 24 ? "start" : "end"}>{text}</text>
      ))}
    </g>
  );
}

function Shape({ kind, tone, path, at, arrow }: Drawing) {
  const color = colors[tone];
  if (at) {
    return (
      <circle
        className="tracado"
        r={kind === "aberto" ? 4.5 : 5}
        fill={kind === "aberto" ? "var(--fundo)" : color}
        stroke={color}
        strokeWidth={1.8}
        style={{ transform: `translate(${at[0]}px, ${at[1]}px)` }}
      />
    );
  }
  if (!path) return null;
  const isFilled = filled.includes(kind);
  return (
    <>
      <path
        className="tracado"
        d={path}
        fill={isFilled ? color : "none"}
        fillOpacity={kind === "pontos" ? 1 : 0.16}
        stroke={color}
        strokeWidth={strokes[kind] ?? (isFilled ? 1.4 : 1.8)}
        strokeDasharray={kind === "tracejado" || kind === "tracejado3" ? "5 5" : undefined}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {arrow && (
        <path
          className="tracado"
          d="M-9 -5L0 0L-9 5"
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          style={{ transform: `translate(${arrow.at[0]}px, ${arrow.at[1]}px) rotate(${arrow.angle}deg)` }}
        />
      )}
    </>
  );
}

function Drawings({ figure, frame, scope }: { figure: Figure; frame: number; scope: Scope }) {
  const id = useId();
  // A primeira curva de um passo vira a primeira curva do próximo: a mudança de uma para a outra é animada.
  const counts: Record<string, number> = {};
  const drawings = figure.frames[frame].shapes.map((shape) => {
    counts[shape.kind] = (counts[shape.kind] ?? 0) + 1;
    return { key: `${shape.kind}-${counts[shape.kind]}`, drawing: drawShape(figure, shape, scope) };
  });
  // Pontos por cima das linhas.
  const ordered = [...drawings.filter(({ drawing }) => !drawing.at), ...drawings.filter(({ drawing }) => drawing.at)];
  return (
    <svg viewBox={`0 0 ${figureWidth} ${figure.height}`} role="img" aria-label={figure.title} className="diagram">
      <clipPath id={id}>
        <rect x={figureMargin - 6} y={figureMargin - 6} width={figureWidth - 2 * figureMargin + 12} height={figure.height - 2 * figureMargin + 12} />
      </clipPath>
      <Axes figure={figure} />
      <g clipPath={`url(#${id})`}>
        {ordered.map(({ key, drawing }) => <g key={key} className="surgir"><Shape {...drawing} /></g>)}
      </g>
      {drawings.map(({ key, drawing: { label, tone } }) => label && (
        <g key={key} className="surgir">
          <text
            className="tracado rotulo"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={13}
            fontWeight={600}
            fill={tone === "neutro" ? "var(--texto)" : colors[tone]}
            style={{ transform: `translate(${label.at[0]}px, ${label.at[1]}px)` }}
          >
            {label.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Title({ children }: { children: string }) {
  return <p className="px-4 pt-3 text-[15px] leading-6 font-semibold text-texto">{children}</p>;
}

/** Passos que tocam sozinhos quando a figura aparece na tela. */
function Steps({ figure }: { figure: Figure }) {
  const { index, last, playing, stageRef, goTo } = usePlayback(figure.frames.length, stepDuration);
  return (
    <div role="group" aria-label={`Animação: ${figure.title}`} className="overflow-hidden rounded-cartao border border-linha bg-superficie">
      <div className="sm:grid sm:grid-cols-[1.25fr_1fr]">
        <div ref={stageRef} className="flex items-center border-b border-linha bg-fundo px-2 py-3 sm:border-r sm:border-b-0">
          <Drawings figure={figure} frame={index} scope={{}} />
        </div>
        <div className="flex flex-col">
          <Title>{figure.title}</Title>
          <StepList steps={figure.frames.map(({ caption }) => ({ caption, mark: "neutro" }))} duration={stepDuration} {...{ index, last, playing, goTo }} />
        </div>
      </div>
    </div>
  );
}

/** A pessoa escolhe os números, e a figura e a fórmula acompanham. */
function Controls({ figure }: { figure: Figure }) {
  const id = useId();
  const [values, setValues] = useState<Scope>(() => Object.fromEntries(figure.controls.map(({ name, start }) => [name, start])));
  return (
    <div role="group" aria-label={`Para mexer: ${figure.title}`} className="overflow-hidden rounded-cartao border border-verde/45 bg-superficie">
      <Title>{figure.title}</Title>
      <div className="mx-auto max-w-[520px] px-2 py-3"><Drawings figure={figure} frame={0} scope={values} /></div>
      <div className="space-y-2 border-t border-linha p-4">
        {figure.readout && <output className="block text-center text-[17px] leading-7 font-semibold text-verde">{fillText(figure.readout, values)}</output>}
        {figure.controls.map(({ name, min, max, step }) => (
          <div key={name} className="flex min-h-10 items-center gap-4">
            <label htmlFor={`${id}-${name}`} className="w-28 shrink-0 font-semibold whitespace-nowrap text-texto">{name} = {formatNumber(values[name])}</label>
            <input
              id={`${id}-${name}`}
              type="range"
              min={min}
              max={max}
              step={step}
              value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: Number(event.target.value) })}
              className="min-w-0 flex-1"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FigurePlayer({ figure }: { figure: Figure }) {
  if (figure.controls.length) return <Controls figure={figure} />;
  if (figure.frames.length > 1) return <Steps figure={figure} />;
  return (
    <figure className="overflow-hidden rounded-cartao border border-linha bg-superficie">
      <div className="bg-fundo px-2 py-3"><div className="mx-auto max-w-[520px]"><Drawings figure={figure} frame={0} scope={{}} /></div></div>
      <figcaption className="border-t border-linha px-4 py-3 text-[15px] leading-6">{figure.title}</figcaption>
    </figure>
  );
}
