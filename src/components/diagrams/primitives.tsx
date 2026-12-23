import type { ReactNode } from "react";

export type Tone = "verde" | "lilas" | "neutro";

const strokes: Record<Tone, string> = {
  verde: "var(--verde)",
  lilas: "var(--lilas)",
  neutro: "var(--linha-forte)",
};

const fills: Record<Tone, string> = {
  verde: "var(--verde-fundo)",
  lilas: "var(--lilas-fundo)",
  neutro: "var(--superficie-2)",
};

export const strokeOf = (tone: Tone) => strokes[tone];
export const fillOf = (tone: Tone) => fills[tone];

interface DiagramProps {
  width: number;
  height: number;
  /** Alternativa textual lida por leitores de tela. */
  label: string;
  children: ReactNode;
}

/** SVG responsivo. `width` e `height` definem o viewBox e a proporção. */
export function Diagram({ width, height, label, children }: DiagramProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="diagram"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {children}
    </svg>
  );
}

interface LabelProps {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
  mono?: boolean;
  weight?: number;
}

export function Label({
  x,
  y,
  children,
  size = 11,
  anchor = "middle",
  muted = false,
  mono = false,
  weight = 500,
}: LabelProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      textAnchor={anchor}
      dominantBaseline="central"
      fill={muted ? "var(--texto-2)" : "var(--texto)"}
      fontFamily={mono ? "var(--font-mono)" : undefined}
    >
      {children}
    </text>
  );
}

interface NodeProps {
  /** Centro do nó. */
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  radius?: number;
  size?: number;
  mono?: boolean;
  dashed?: boolean;
  /** Uma linha por item. */
  lines?: string[];
}

export function Node({
  x,
  y,
  w,
  h,
  tone = "verde",
  radius = 5,
  size = 11,
  mono,
  dashed,
  lines = [],
}: NodeProps) {
  const lineHeight = size * 1.25;
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={radius}
        fill={fills[tone]}
        stroke={strokes[tone]}
        strokeWidth={1.4}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      {lines.map((line, i) => (
        <Label
          key={line}
          x={x}
          y={y + (i - (lines.length - 1) / 2) * lineHeight}
          size={size}
          mono={mono}
        >
          {line}
        </Label>
      ))}
    </g>
  );
}

type Point = readonly [number, number];

interface ArrowProps {
  points: readonly Point[];
  color?: string;
  dashed?: boolean;
  head?: boolean;
  width?: number;
}

/** Linha com ponta calculada a partir do último segmento, sem ids de marcador. */
export function Arrow({
  points,
  color = "var(--texto)",
  dashed = false,
  head = true,
  width = 1.3,
}: ArrowProps) {
  const [endX, endY] = points[points.length - 1];
  const [prevX, prevY] = points[points.length - 2];
  const angle = (Math.atan2(endY - prevY, endX - prevX) * 180) / Math.PI;
  return (
    <g>
      <polyline
        points={points.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinejoin="round"
        strokeDasharray={dashed ? "3 3" : undefined}
      />
      {head && (
        <path
          d="M0 0L-6 -3.2L-6 3.2Z"
          fill={color}
          transform={`translate(${endX} ${endY}) rotate(${Math.round(angle)})`}
        />
      )}
    </g>
  );
}

/** Cubo linear usado nos serviços, centrado em (x, y). */
export function CubeGlyph({
  x,
  y,
  size = 12,
  color = "var(--verde)",
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  const s = size / 2;
  const h = s * 0.5;
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 ${-s}L${s} ${-h}L${s} ${h}L0 ${s}L${-s} ${h}L${-s} ${-h}ZM${-s} ${-h}L0 0L${s} ${-h}M0 0L0 ${s}`}
      fill="none"
      stroke={color}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  );
}

/** Cilindro de banco de dados, centrado em (x, y). */
export function Cylinder({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const rx = w / 2;
  const top = y - h / 2;
  const bottom = y + h / 2;
  return (
    <g stroke={strokeOf("lilas")} strokeWidth={1.4}>
      <path
        d={`M${x - rx} ${top}V${bottom}A${rx} 6 0 0 0 ${x + rx} ${bottom}V${top}`}
        fill={fillOf("lilas")}
      />
      <ellipse cx={x} cy={top} rx={rx} ry={6} fill="var(--superficie-2)" />
    </g>
  );
}
