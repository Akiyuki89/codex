import { Arrow, CubeGlyph, Diagram, Label, Node, strokeOf, fillOf, type Tone } from "./primitives";

export function ConditionalFlow() {
  return (
    <Diagram
      width={204}
      height={150}
      label="Fluxograma: início leva à condição x maior que 0. Se não, x recebe 0. Se sim, x recebe x mais 1. Os dois caminhos chegam ao mesmo fim."
    >
      <Node x={102} y={14} w={62} h={24} radius={12} lines={["Início"]} />
      <Arrow points={[[102, 26], [102, 44]]} />
      <path
        d="M102 45L138 64L102 83L66 64Z"
        fill={fillOf("lilas")}
        stroke={strokeOf("lilas")}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Label x={102} y={64} mono size={10.5}>x &gt; 0?</Label>
      <Label x={46} y={56}>Não</Label>
      <Label x={157} y={56}>Sim</Label>
      <Arrow points={[[66, 64], [33, 64], [33, 91]]} />
      <Arrow points={[[138, 64], [171, 64], [171, 91]]} />
      <Node x={33} y={104} w={60} h={24} tone="lilas" radius={3} mono size={10.5} lines={["x = 0"]} />
      <Node x={171} y={104} w={66} h={24} tone="lilas" radius={3} mono size={10} lines={["x = x + 1"]} />
      <Arrow points={[[33, 116], [33, 136], [70, 136]]} />
      <Arrow points={[[171, 116], [171, 136], [134, 136]]} />
      <Node x={102} y={136} w={62} h={24} radius={12} lines={["Fim"]} />
    </Diagram>
  );
}

const tree: { value: number; x: number; y: number; tone: Tone; parent?: number }[] = [
  { value: 8, x: 100, y: 72, tone: "verde" },
  { value: 3, x: 58, y: 103, tone: "lilas", parent: 8 },
  { value: 12, x: 146, y: 103, tone: "lilas", parent: 8 },
  { value: 1, x: 35, y: 135, tone: "verde", parent: 3 },
  { value: 6, x: 80, y: 135, tone: "verde", parent: 3 },
  { value: 10, x: 124, y: 135, tone: "verde", parent: 12 },
  { value: 14, x: 169, y: 135, tone: "verde", parent: 12 },
];

export function Structures() {
  return (
    <Diagram
      width={208}
      height={150}
      label="Lista encadeada 10, 20, 30 e null. Abaixo, árvore binária de busca com raiz 8, filhos 3 e 12 e folhas 1, 6, 10 e 14."
    >
      <Label x={6} y={8} anchor="start" muted size={10.5}>Lista encadeada</Label>
      {[10, 20, 30].map((value, i) => (
        <g key={value}>
          <Node x={22 + i * 57} y={34} w={42} h={22} tone="lilas" radius={3} lines={[String(value)]} />
          <Arrow points={[[43 + i * 57, 34], [(i === 2 ? 58 : 57) + i * 57, 34]]} />
        </g>
      ))}
      <Label x={190} y={34} mono size={10.5}>null</Label>
      {tree.map((node) => {
        const parent = tree.find((other) => other.value === node.parent);
        return parent ? (
          <line key={node.value} x1={parent.x} y1={parent.y} x2={node.x} y2={node.y} stroke="var(--texto)" strokeWidth={1.2} />
        ) : null;
      })}
      {tree.map((node) => (
        <g key={node.value}>
          <circle cx={node.x} cy={node.y} r={12.5} fill="var(--superficie)" />
          <circle cx={node.x} cy={node.y} r={12.5} fill={fillOf(node.tone)} stroke={strokeOf(node.tone)} strokeWidth={1.5} />
          <Label x={node.x} y={node.y}>{node.value}</Label>
        </g>
      ))}
    </Diagram>
  );
}

const bars = [28, 42, 30, 52, 60, 78];

function Bars({ x, values, tone }: { x: number; values: number[]; tone: Tone }) {
  return (
    <g>
      {values.map((value, i) => (
        <rect
          key={value}
          x={x + i * 16}
          y={122 - value}
          width={11}
          height={value}
          fill={strokeOf(tone)}
          fillOpacity={0.32}
          stroke={strokeOf(tone)}
          strokeWidth={1.2}
        />
      ))}
      <line x1={x - 4} x2={x + 95} y1={122} y2={122} stroke="var(--texto-2)" strokeWidth={1.2} />
    </g>
  );
}

export function Sorting() {
  return (
    <Diagram
      width={222}
      height={146}
      label="Seis barras fora de ordem à esquerda e as mesmas seis barras em ordem crescente à direita."
    >
      <Label x={51} y={18} muted>Antes</Label>
      <Label x={171} y={18} muted>Depois</Label>
      <Bars x={5} values={bars} tone="lilas" />
      <Arrow points={[[105, 86], [118, 86]]} />
      <Bars x={127} values={[...bars].sort((a, b) => a - b)} tone="verde" />
    </Diagram>
  );
}

function Slab({ y, tone, strong }: { y: number; tone: Tone; strong?: boolean }) {
  const stroke = strokeOf(tone);
  return (
    <g stroke={stroke} strokeWidth={1.3} strokeLinejoin="round">
      <path d={`M2 ${y}L58 ${y + 27}L114 ${y}V${y + 8}L58 ${y + 35}L2 ${y + 8}Z`} fill="var(--superficie)" />
      <path d={`M2 ${y}L58 ${y + 27}L114 ${y}V${y + 8}L58 ${y + 35}L2 ${y + 8}Z`} fill={stroke} fillOpacity={0.3} />
      <path d={`M58 ${y - 27}L114 ${y}L58 ${y + 27}L2 ${y}Z`} fill="var(--superficie)" fillOpacity={0.85} />
      <path d={`M58 ${y - 27}L114 ${y}L58 ${y + 27}L2 ${y}Z`} fill={stroke} fillOpacity={strong ? 0.38 : 0.24} />
      <path d={`M58 ${y + 27}V${y + 35}`} />
    </g>
  );
}

export function Paradigms() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Três camadas empilhadas: imperativo, funcional e orientado a objetos."
    >
      <Slab y={110} tone="lilas" />
      <CubeGlyph x={58} y={113} size={19} color="var(--texto)" />
      <Slab y={70} tone="lilas" strong />
      <Label x={58} y={73} size={18}>λ</Label>
      <Slab y={30} tone="verde" strong />
      <Label x={58} y={30} size={14} mono weight={700}>&lt;/&gt;</Label>
      {[30, 70, 110].map((y) => (
        <Arrow key={y} points={[[120, y], [139, y]]} dashed />
      ))}
      <Label x={144} y={30} anchor="start">Imperativo</Label>
      <Label x={144} y={70} anchor="start">Funcional</Label>
      <Label x={144} y={104} anchor="start">Orientado</Label>
      <Label x={144} y={117} anchor="start">a objetos</Label>
    </Diagram>
  );
}

export function Gateway() {
  return (
    <Diagram
      width={212}
      height={150}
      label="Um cliente envia requisições a um API Gateway, que as encaminha aos serviços A, B e C."
    >
      <Node x={106} y={16} w={94} h={28} />
      <g fill="none" stroke="var(--texto)" strokeWidth={1.3} strokeLinecap="round">
        <rect x={74} y={9} width={15} height={10} rx={1} />
        <path d="M81.5 19V23M78 23.5H85" />
      </g>
      <Label x={117} y={16}>Cliente</Label>
      <Arrow points={[[106, 30], [106, 48]]} />
      <Node x={106} y={62} w={102} h={26} tone="lilas" lines={["API Gateway"]} />
      <Arrow points={[[106, 75], [106, 100]]} />
      <Arrow points={[[106, 86], [32, 86], [32, 100]]} />
      <Arrow points={[[106, 86], [180, 86], [180, 100]]} />
      {["A", "B", "C"].map((name, i) => (
        <g key={name}>
          <Node x={32 + i * 74} y={123} w={62} h={44} />
          <CubeGlyph x={32 + i * 74} y={114} size={14} />
          <Label x={32 + i * 74} y={133} size={10.5}>{`Serviço ${name}`}</Label>
        </g>
      ))}
    </Diagram>
  );
}

export function Network() {
  return (
    <Diagram
      width={186}
      height={150}
      label="A internet se conecta a um roteador, que distribui o tráfego para três dispositivos."
    >
      <path
        d="M58 46H128A15 15 0 0 0 132 17A20 20 0 0 0 108 8A24 24 0 0 0 66 14A16 16 0 0 0 58 46Z"
        fill={fillOf("lilas")}
        stroke={strokeOf("lilas")}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Label x={94} y={30}>Internet</Label>
      <Arrow points={[[93, 46], [93, 65]]} />
      <g stroke={strokeOf("verde")} strokeWidth={1.4}>
        <path d="M72 74V84A21 8 0 0 0 114 84V74" fill={fillOf("verde")} />
        <ellipse cx={93} cy={74} rx={21} ry={8} fill="var(--superficie)" />
        <path d="M82 72H91M95 76H104M88 70L91 72L88 74M98 74L95 76L98 78" fill="none" strokeWidth={1.1} />
      </g>
      <Label x={122} y={78} anchor="start" size={10.5} muted>Roteador</Label>
      <Arrow points={[[93, 92], [93, 111]]} />
      <Arrow points={[[80, 91], [80, 99], [22, 99], [22, 111]]} />
      <Arrow points={[[106, 91], [106, 99], [164, 99], [164, 111]]} />
      {[22, 93, 164].map((x) => (
        <g key={x} fill="none" stroke="var(--texto)" strokeWidth={1.4} strokeLinecap="round">
          <rect x={x - 17} y={113} width={34} height={23} rx={1.5} />
          <path d={`M${x} 136V143M${x - 9} 143.5H${x + 9}`} />
        </g>
      ))}
    </Diagram>
  );
}
