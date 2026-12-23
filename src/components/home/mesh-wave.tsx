const WIDTH = 720;
const HEIGHT = 240;
const COLUMNS = 40;
const ROWS = 15;

/** Altura da superfície em (u, v), ambos de 0 a 1: duas ondas e um vale. */
function elevation(u: number, v: number): number {
  const left = 74 * Math.exp(-(((u - 0.1 - v * 0.06) / 0.15) ** 2));
  const right = 92 * Math.exp(-(((u - 1.02) / 0.24) ** 2));
  const ripple = 7 * Math.sin(u * 13 + v * 4);
  return (left + right + ripple) * (1 - v * 0.55);
}

function point(column: number, row: number): string {
  const u = column / COLUMNS;
  const v = row / ROWS;
  const x = WIDTH * (u + (u - 0.5) * v * 0.25);
  const y = 168 + 72 * v ** 1.3 - elevation(u, v);
  return `${x.toFixed(0)} ${y.toFixed(1)}`;
}

const range = (length: number) => Array.from({ length: length + 1 }, (_, i) => i);
const polyline = (points: string[]) => `M${points.join("L")}`;

/** Malha decorativa calculada no build. */
export function MeshWave({ className = "" }: { className?: string }) {
  const rows = range(ROWS).map((row) => polyline(range(COLUMNS).map((c) => point(c, row)))).join("");
  const columns = range(COLUMNS).map((c) => polyline(range(ROWS).map((row) => point(c, row)))).join("");

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`malha pointer-events-none ${className}`}
    >
      <defs>
        <linearGradient id="malha-cor" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2={HEIGHT}>
          <stop offset="0" stopColor="var(--lilas)" />
          <stop offset="0.55" stopColor="var(--verde)" />
          <stop offset="1" stopColor="var(--verde)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#malha-cor)" strokeWidth={0.7} opacity={0.5}>
        <path d={rows} vectorEffect="non-scaling-stroke" />
        <path className="malha-colunas" d={columns} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
