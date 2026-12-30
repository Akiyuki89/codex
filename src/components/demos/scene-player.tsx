"use client";

import { Check, X } from "lucide-react";
import type { CSSProperties } from "react";
import { pieceHeight, stage, type Frame, type Piece, type Scene, type SceneLink, type SceneTone } from "./scene";
import { StepList } from "./step-list";
import { usePlayback } from "./use-playback";

const stepDuration = 3800;

const colors: Record<SceneTone, { stroke: string; fill: string }> = {
  neutro: { stroke: "var(--linha-forte)", fill: "var(--superficie-2)" },
  verde: { stroke: "var(--verde)", fill: "#143029" },
  lilas: { stroke: "var(--lilas)", fill: "#271d38" },
  erro: { stroke: "var(--erro)", fill: "#351e23" },
};

/** Uma peça escondida espera onde vai aparecer ou onde apareceu por último. */
function placeOf(frames: Frame[], index: number, id: string) {
  const nearest = [...frames.slice(index), ...frames.slice(0, index).reverse()].find(({ places }) => places[id])!;
  const [x, y, tone = "neutro"] = nearest.places[id];
  return { x, y, tone, visible: id in frames[index].places };
}

function PieceShape({ piece, x, y, tone, visible }: { piece: Piece } & ReturnType<typeof placeOf>) {
  const height = pieceHeight(piece);
  return (
    <g className="peca" style={{ transform: `translate(${x}px, ${y}px)`, opacity: visible ? 1 : 0 }}>
      <rect
        x={-piece.width / 2}
        y={-height / 2}
        width={piece.width}
        height={height}
        rx={piece.group ? 12 : 8}
        strokeWidth={1.4}
        style={{ stroke: colors[tone].stroke, fill: piece.group ? "var(--fundo)" : colors[tone].fill }}
      />
      <text y={piece.group ? 20 - height / 2 : 4.5} textAnchor="middle" fontSize={13} fontWeight={piece.group ? 700 : 600} fill="var(--texto)">
        {piece.label}
      </text>
    </g>
  );
}

/** Servidor e navegador divergem na última casa de hypot e atan2; arredondar evita o aviso de hidratação. */
const round = (value: number) => Math.round(value * 100) / 100;

/** Liga a borda de uma peça à borda da outra. */
function LinkShape({ link, scene, frame }: { link: SceneLink; scene: Scene; frame: Frame }) {
  const [[x1, y1], [x2, y2]] = [link.from, link.to].map((id) => frame.places[id]);
  const [dx, dy] = [x2 - x1, y2 - y1];
  const length = Math.hypot(dx, dy);
  const border = (id: string) => {
    const piece = scene.pieces[id];
    return Math.min(piece.width / 2 / Math.abs(dx), pieceHeight(piece) / 2 / Math.abs(dy)) + 4 / length;
  };
  const [start, end] = [border(link.from), 1 - border(link.to)];
  const from = { x: round(x1 + dx * start), y: round(y1 + dy * start) };
  const to = { x: round(x1 + dx * end), y: round(y1 + dy * end) };
  const color = link.tone === "neutro" ? "var(--texto-2)" : colors[link.tone].stroke;
  const vertical = Math.abs(dy) > Math.abs(dx);
  return (
    <g className="ligacao">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={1.6} />
      <path
        d="M-7 -4.5L0 0L-7 4.5"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        transform={`translate(${to.x} ${to.y}) rotate(${round((Math.atan2(dy, dx) * 180) / Math.PI)})`}
      />
      {link.label && (
        <text
          x={(from.x + to.x) / 2 + (vertical ? 10 : 0)}
          y={(from.y + to.y) / 2 + (vertical ? 4 : -9)}
          textAnchor={vertical ? "start" : "middle"}
          fontSize={12.5}
          fontFamily="var(--fonte-mono)"
          fill={color}
        >
          {link.label}
        </text>
      )}
      {link.tone !== "neutro" && (
        <circle
          className="pulso"
          r={4.5}
          fill={color}
          style={{ "--x1": `${from.x}px`, "--y1": `${from.y}px`, "--x2": `${to.x}px`, "--y2": `${to.y}px` } as CSSProperties}
        />
      )}
    </g>
  );
}

/**
 * Animação por passos: toca uma vez ao aparecer na tela e pode ser controlada.
 * Recebe a cena pronta, para a página não baixar as de todos os artigos.
 */
export function ScenePlayer({ scene }: { scene: Scene }) {
  const { frames } = scene;
  const { index, last, playing, stageRef, goTo } = usePlayback(frames.length, stepDuration);
  const frame = frames[index];

  const ordered = Object.entries(scene.pieces).sort(([, a], [, b]) => Number(b.group ?? false) - Number(a.group ?? false));

  return (
    <div role="group" aria-label={`Animação: ${scene.title}`} className="overflow-hidden rounded-cartao border border-linha bg-superficie sm:grid sm:grid-cols-[1.25fr_1fr]">
      <div ref={stageRef} className="palco relative flex items-center border-b border-linha px-2 pt-12 pb-3 sm:border-r sm:border-b-0">
        {!scene.neutral && (
          <p
            className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-full border px-2.5 text-[13px] leading-6 font-bold ${
              frame.good ? "border-verde/60 bg-verde-fundo text-verde" : "border-erro/60 bg-erro/8 text-erro"
            }`}
          >
            {frame.good ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
            {frame.good ? "Melhor" : "Ruim"}
          </p>
        )}
        <svg viewBox={`0 0 ${stage.width} ${stage.height}`} aria-hidden="true" className="diagram">
          {ordered.map(([pieceId, piece]) => (
            <PieceShape key={pieceId} piece={piece} {...placeOf(frames, index, pieceId)} />
          ))}
          <g key={index}>
            {frame.links?.map((link) => (
              <LinkShape key={`${link.from}-${link.to}`} link={link} scene={scene} frame={frame} />
            ))}
          </g>
        </svg>
      </div>
      <StepList
        steps={frames.map(({ caption, good }) => ({ caption, mark: scene.neutral ? "neutro" : good ? "sim" : "nao" }))}
        duration={stepDuration}
        {...{ index, last, playing, goTo }}
      />
    </div>
  );
}
