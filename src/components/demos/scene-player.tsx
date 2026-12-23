"use client";

import { Check, Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { pieceHeight, scenes, stage, type Frame, type Piece, type Scene, type SceneId, type SceneLink, type SceneTone } from "./scenes";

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
  const from = { x: x1 + dx * start, y: y1 + dy * start };
  const to = { x: x1 + dx * end, y: y1 + dy * end };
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
        transform={`translate(${to.x} ${to.y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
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

/** Animação por passos: toca uma vez ao aparecer na tela e pode ser controlada. */
export function ScenePlayer({ id }: { id: SceneId }) {
  const scene = scenes[id];
  const { frames } = scene;
  const last = frames.length - 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const frame = frames[index];

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!touched.current) setPlaying(true);
      },
      { threshold: 0.7 },
    );
    observer.observe(stageRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, stepDuration);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  const goTo = (step: number, play: boolean) => {
    touched.current = true;
    setIndex(step);
    setPlaying(play);
  };

  const finished = index === last;
  const [Icon, action] = playing ? [Pause, "Pausar"] : finished ? [RotateCcw, "Repetir"] : [Play, "Reproduzir"];
  const ordered = Object.entries(scene.pieces).sort(([, a], [, b]) => Number(b.group ?? false) - Number(a.group ?? false));

  return (
    <div role="group" aria-label={`Animação: ${scene.title}`} className="overflow-hidden rounded-cartao border border-linha bg-superficie sm:grid sm:grid-cols-[1.25fr_1fr]">
      <div ref={stageRef} className="palco relative flex items-center border-b border-linha px-2 pt-12 pb-3 sm:border-r sm:border-b-0">
        <p
          className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-full border px-2.5 text-[13px] leading-6 font-bold ${
            frame.good ? "border-verde/60 bg-verde-fundo text-verde" : "border-erro/60 bg-erro/8 text-erro"
          }`}
        >
          {frame.good ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
          {frame.good ? "Melhor" : "Ruim"}
        </p>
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
      <div className="flex flex-col p-3">
        <ol className="mb-3 space-y-1">
          {frames.map(({ caption, good }, step) => (
            <li key={caption}>
              <button
                type="button"
                aria-current={step === index ? "step" : undefined}
                onClick={() => goTo(step, false)}
                className="relative flex w-full gap-3 overflow-hidden rounded-lg p-2.5 text-left text-[15px] leading-[22px] text-texto-2 hover:bg-superficie-2 aria-[current]:bg-superficie-2 aria-[current]:text-texto"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-[22px] shrink-0 place-items-center rounded-full border text-[12px] font-bold ${
                    good ? "border-verde text-verde" : "border-erro text-erro"
                  }`}
                >
                  {step + 1}
                </span>
                {caption}
                {playing && step === index && (
                  <span aria-hidden="true" className="progresso" style={{ animationDuration: `${stepDuration}ms` }} />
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
    </div>
  );
}
