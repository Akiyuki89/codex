import { Box, Database, Layers, Network, type LucideIcon } from "lucide-react";

interface HeroNode {
  title: string;
  detail: string;
  icon: LucideIcon;
  x: number;
  y: number;
  color: string;
  /** Ponto de conexão no nó e no bloco central. */
  from: [number, number];
  to: [number, number];
}

const W = 100;
const H = 84;

const nodes: HeroNode[] = [
  { title: "Código", detail: "(Lógica)", icon: Layers, x: 1, y: 1, color: "var(--verde)", from: [101, 38], to: [152, 74] },
  { title: "Dados", detail: "(Estruturas)", icon: Database, x: 293, y: 1, color: "var(--lilas)", from: [293, 38], to: [242, 74] },
  { title: "Arquitetura", detail: "(Sistemas)", icon: Network, x: 1, y: 123, color: "var(--lilas)", from: [101, 164], to: [152, 134] },
  { title: "Aplicação", detail: "(Serviços)", icon: Box, x: 293, y: 123, color: "var(--verde)", from: [293, 164], to: [242, 134] },
];

export function HeroDiagram({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 394 208"
      role="img"
      aria-label="Bloco de código no centro, ligado a quatro áreas: código, dados, arquitetura e aplicação."
      className={`h-auto w-full overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id="centro-cor" x1="0" x2="1">
          <stop offset="0" stopColor="var(--verde)" />
          <stop offset="1" stopColor="var(--lilas)" />
        </linearGradient>
        <filter id="centro-brilho" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      {nodes.map(({ title, detail, icon: Icon, x, y, color, from, to }) => {
        const bend = from[0] < to[0] ? 18 : -18;
        return (
          <g key={title}>
            <path
              d={`M${from.join(" ")}h${bend}L${to.join(" ")}`}
              fill="none"
              stroke={color}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <rect x={x} y={y} width={W} height={H} rx={13} fill="var(--superficie)" stroke={color} strokeWidth={1.3} />
            <rect x={x} y={y} width={W} height={H} rx={13} fill={color} fillOpacity={0.05} />
            <Icon x={x + W / 2 - 16} y={y + 8} width={32} height={32} strokeWidth={1.4} color={color} aria-hidden="true" />
            <g fill="var(--texto)" fontSize={13} textAnchor="middle">
              <text x={x + W / 2} y={y + 55} fontWeight={600}>{title}</text>
              <text x={x + W / 2} y={y + 71} fill="var(--texto-2)">{detail}</text>
            </g>
            <circle cx={from[0]} cy={from[1]} r={8} fill={color} opacity={0.2} />
            <circle cx={from[0]} cy={from[1]} r={4} fill={color} />
          </g>
        );
      })}

      <rect x={150} y={66} width={94} height={80} rx={15} fill="none" stroke="url(#centro-cor)" strokeWidth={7} opacity={0.5} filter="url(#centro-brilho)" />
      <rect x={150} y={66} width={94} height={80} rx={15} fill="var(--superficie)" stroke="url(#centro-cor)" strokeWidth={1.8} />
      <g fill="none" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M183 95L169 106L183 117" stroke="var(--verde)" />
        <path d="M201 90L193 122" stroke="#97bfe2" />
        <path d="M211 95L225 106L211 117" stroke="var(--lilas)" />
      </g>
    </svg>
  );
}
