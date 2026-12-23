import { Arrow, Diagram, Label, Node } from "./primitives";

const variables = [
  { x: 210, y: 28, lines: ["Performance", "e otimização"] },
  { x: 346, y: 104, lines: ["Escalabilidade"] },
  { x: 296, y: 212, lines: ["Tempo de", "desenvolvimento"] },
  { x: 124, y: 212, lines: ["Custo"] },
  { x: 74, y: 104, lines: ["Complexidade"] },
];

/** Cada par de variáveis é ligado uma vez: mexer em uma puxa as outras quatro. */
const pairs = variables.flatMap((from, index) => variables.slice(index + 1).map((to) => [from, to] as const));

export function FiveVariables() {
  return (
    <Diagram
      width={420}
      height={240}
      label="Performance e otimização, escalabilidade, tempo de desenvolvimento, custo e complexidade. Cada variável está ligada às outras quatro."
    >
      {pairs.map(([from, to]) => (
        <path key={`${from.x}-${to.x}-${to.y}`} d={`M${from.x} ${from.y}L${to.x} ${to.y}`} stroke="var(--linha-forte)" strokeWidth={1.3} />
      ))}
      {variables.map(({ x, y, lines }, index) => (
        <g key={lines[0]}>
          <rect x={x - 61} y={y - 21} width={122} height={42} rx={8} fill="var(--superficie)" />
          <Node x={x} y={y} w={122} h={42} radius={8} size={13} tone={index % 2 === 0 ? "verde" : "lilas"} lines={lines} />
        </g>
      ))}
    </Diagram>
  );
}

export function TechnologyTriad() {
  return (
    <Diagram width={420} height={210} label="Pessoas, processos e tecnologia ligados entre si, com o resultado no centro.">
      <path d="M210 32L346 176H74Z" fill="none" stroke="var(--linha-forte)" strokeWidth={1.3} />
      <Label x={210} y={122} size={15} weight={700}>Resultado</Label>
      {([["Pessoas", 210, 32, "verde"], ["Processos", 74, 176, "lilas"], ["Tecnologia", 346, 176, "lilas"]] as const).map(([name, x, y, tone]) => (
        <g key={name}>
          <rect x={x - 58} y={y - 20} width={116} height={40} rx={8} fill="var(--superficie)" />
          <Node x={x} y={y} w={116} h={40} radius={8} size={14} tone={tone} lines={[name]} />
        </g>
      ))}
    </Diagram>
  );
}

export function ServantPyramids() {
  return (
    <Diagram
      width={420}
      height={196}
      label="Na liderança tradicional, o líder fica no topo e o time embaixo. Na liderança servidora, o time fica no topo e o líder sustenta por baixo."
    >
      <Label x={104} y={14} size={14} weight={700}>Tradicional</Label>
      <path d="M104 34L196 186H12Z" fill="var(--superficie-2)" stroke="var(--linha-forte)" strokeWidth={1.4} />
      <path d="M58 110H150" stroke="var(--linha-forte)" strokeWidth={1.2} />
      <Label x={104} y={88} size={14}>Líder</Label>
      <Label x={104} y={150} size={14}>Time</Label>
      <Label x={316} y={14} size={14} weight={700}>Servidora</Label>
      <path d="M224 34H408L316 186Z" fill="var(--verde-fundo)" stroke="var(--verde)" strokeWidth={1.4} />
      <path d="M270 110H362" stroke="var(--verde)" strokeWidth={1.2} />
      <Label x={316} y={72} size={14}>Time</Label>
      <Label x={316} y={132} size={14}>Líder</Label>
    </Diagram>
  );
}

const conwayTeams = ["Catálogo", "Pedidos", "Pagamentos"];

export function ConwayMirror() {
  const columns = [74, 210, 346];
  return (
    <Diagram
      width={420}
      height={196}
      label="Três times que conversam em sequência, catálogo, pedidos e pagamentos, produzem três partes do sistema ligadas na mesma sequência."
    >
      {([["Como os times conversam", 14, 48, "lilas"], ["Como o sistema fica", 116, 170, "verde"]] as const).map(([title, titleY, y, tone]) => (
        <g key={title}>
          <Label x={210} y={titleY} size={14} weight={700}>{title}</Label>
          {columns.slice(1).map((x) => (
            <path key={x} d={`M${x - 80} ${y}H${x - 56}`} stroke="var(--texto)" strokeWidth={1.4} />
          ))}
          {conwayTeams.map((name, index) => (
            <Node key={name} x={columns[index]} y={y} w={112} h={38} radius={8} size={13.5} tone={tone} lines={[name]} />
          ))}
        </g>
      ))}
      {[columns[0], columns[2]].map((x) => <Arrow key={x} points={[[x, 72], [x, 146]]} dashed color="var(--texto-2)" />)}
    </Diagram>
  );
}
