import { Arrow, CubeGlyph, Diagram, Label, Node, fillOf, strokeOf, type Tone } from "./primitives";

export function LoopFlow() {
  return (
    <Diagram
      width={360}
      height={200}
      label="Fluxograma de um laço: i recebe 0; enquanto i for menor que 3, executa o corpo, soma 1 a i e testa de novo; quando não for, termina."
    >
      <Node x={60} y={24} w={90} h={30} mono size={12} lines={["i = 0"]} />
      <Arrow points={[[60, 39], [60, 70]]} />
      <path d="M60 71L112 100L60 129L8 100Z" fill={fillOf("lilas")} stroke={strokeOf("lilas")} strokeWidth={1.4} strokeLinejoin="round" />
      <Label x={60} y={100} mono size={12}>i &lt; 3?</Label>
      <Label x={130} y={90} size={12}>Sim</Label>
      <Arrow points={[[112, 100], [152, 100]]} />
      <Node x={204} y={100} w={102} h={34} tone="lilas" size={12} lines={["executa o corpo"]} />
      <Arrow points={[[255, 100], [277, 100]]} />
      <Node x={316} y={100} w={76} h={34} tone="lilas" mono size={12} lines={["i = i + 1"]} />
      <Arrow points={[[316, 83], [316, 54], [62, 54]]} />
      <Label x={204} y={43} size={12} muted>testa de novo</Label>
      <Label x={78} y={142} size={12}>Não</Label>
      <Arrow points={[[60, 129], [60, 160]]} />
      <Node x={60} y={176} w={76} h={30} radius={15} size={12} lines={["Fim"]} />
    </Diagram>
  );
}

export function LinkedListInsert() {
  return (
    <Diagram
      width={360}
      height={150}
      label="Lista 10, 20, 30 e null. O nó 15 é inserido: 10 passa a apontar para 15, e 15 aponta para 20."
    >
      <Label x={34} y={14} size={12} muted>cabeça</Label>
      <Arrow points={[[34, 22], [34, 36]]} />
      {[10, 20, 30].map((value, i) => (
        <Node key={value} x={34 + i * 108} y={54} w={56} h={34} tone="lilas" size={13} lines={[String(value)]} />
      ))}
      <Arrow points={[[62, 54], [113, 54]]} dashed color="var(--texto-2)" />
      <Label x={88} y={42} size={11} muted>antes</Label>
      <Arrow points={[[170, 54], [221, 54]]} />
      <Arrow points={[[278, 54], [312, 54]]} />
      <Label x={332} y={54} mono size={13}>null</Label>
      <Node x={88} y={122} w={56} h={34} size={13} lines={["15"]} />
      <Arrow points={[[34, 71], [34, 122], [59, 122]]} color="var(--verde)" />
      <Arrow points={[[116, 122], [142, 122], [142, 72]]} color="var(--verde)" />
      <Label x={156} y={112} size={12} anchor="start" muted>duas referências alteradas</Label>
    </Diagram>
  );
}

const nodes: { value: number; x: number; y: number; parent?: number }[] = [
  { value: 8, x: 180, y: 28 },
  { value: 3, x: 96, y: 92, parent: 8 },
  { value: 12, x: 264, y: 92, parent: 8 },
  { value: 1, x: 50, y: 160, parent: 3 },
  { value: 6, x: 142, y: 160, parent: 3 },
  { value: 10, x: 218, y: 160, parent: 12 },
  { value: 14, x: 310, y: 160, parent: 12 },
];
const searchPath = [8, 3, 6];

export function BinaryTreeSearch() {
  return (
    <Diagram
      width={360}
      height={186}
      label="Árvore com raiz 8. A busca por 6 percorre 8, 3 e 6, destacados em verde."
    >
      {nodes.map((node) => {
        const parent = nodes.find((other) => other.value === node.parent);
        if (!parent) return null;
        const active = searchPath.includes(node.value);
        return (
          <line
            key={node.value}
            x1={parent.x}
            y1={parent.y}
            x2={node.x}
            y2={node.y}
            stroke={active ? "var(--verde)" : "var(--linha-forte)"}
            strokeWidth={active ? 2.4 : 1.4}
          />
        );
      })}
      <Label x={122} y={50} anchor="end" size={12} muted>6 &lt; 8</Label>
      <Label x={132} y={122} anchor="start" size={12} muted>6 &gt; 3</Label>
      {nodes.map((node) => {
        const tone: Tone = searchPath.includes(node.value) ? "verde" : "neutro";
        return (
          <g key={node.value}>
            <circle cx={node.x} cy={node.y} r={20} fill="var(--superficie)" />
            <circle cx={node.x} cy={node.y} r={20} fill={fillOf(tone)} stroke={strokeOf(tone)} strokeWidth={tone === "verde" ? 2.2 : 1.4} />
            <Label x={node.x} y={node.y} size={14}>{node.value}</Label>
          </g>
        );
      })}
    </Diagram>
  );
}

export function Objects() {
  return (
    <Diagram
      width={360}
      height={190}
      label="A classe Conta define saldo, depositar e sacar. Dela são criados dois objetos: a conta de Ana, com saldo 70, e a conta de Rui, com saldo 250."
    >
      <Node x={78} y={95} w={140} h={122} tone="lilas" />
      <path d="M8 66H148M8 96H148" stroke={strokeOf("lilas")} strokeWidth={1.2} />
      <Label x={78} y={51} size={13} weight={700}>classe Conta</Label>
      <Label x={20} y={81} anchor="start" mono size={12}>- saldo</Label>
      <Label x={20} y={116} anchor="start" mono size={12}>+ depositar()</Label>
      <Label x={20} y={138} anchor="start" mono size={12}>+ sacar()</Label>
      <Arrow points={[[148, 82], [180, 82], [180, 46], [213, 46]]} dashed />
      <Arrow points={[[148, 108], [180, 108], [180, 144], [213, 144]]} dashed />
      <Label x={184} y={95} anchor="start" size={12} muted>cria</Label>
      {[
        { y: 46, name: "conta de Ana", balance: "saldo: 70" },
        { y: 144, name: "conta de Rui", balance: "saldo: 250" },
      ].map((item) => (
        <g key={item.name}>
          <Node x={284} y={item.y} w={138} h={60} />
          <CubeGlyph x={232} y={item.y} size={18} />
          <Label x={250} y={item.y - 10} anchor="start" size={12} weight={700}>{item.name}</Label>
          <Label x={250} y={item.y + 11} anchor="start" mono size={12}>{item.balance}</Label>
        </g>
      ))}
    </Diagram>
  );
}

export function FunctionalPipeline() {
  const stages = [
    { x: 46, w: 84, title: "pedidos", values: ["50 pago", "80 aberto", "30 pago"], tone: "neutro" as const },
    { x: 150, w: 72, title: "filter", values: ["50 pago", "30 pago"], tone: "lilas" as const },
    { x: 243, w: 58, title: "map", values: ["50", "30"], tone: "lilas" as const },
    { x: 325, w: 58, title: "reduce", values: ["80"], tone: "verde" as const },
  ];
  return (
    <Diagram
      width={360}
      height={136}
      label="Três pedidos passam por filter, que mantém os dois pagos, por map, que extrai 50 e 30, e por reduce, que soma 80."
    >
      {stages.map((stage, i) => {
        const next = stages[i + 1];
        return (
          <g key={stage.title}>
            <Label x={stage.x} y={14} mono size={12} weight={700}>{stage.title}</Label>
            <Node x={stage.x} y={78} w={stage.w} h={92} tone={stage.tone} />
            {stage.values.map((value, line) => (
              <Label key={value} x={stage.x} y={78 + (line - (stage.values.length - 1) / 2) * 24} mono size={11.5}>
                {value}
              </Label>
            ))}
            {next && <Arrow points={[[stage.x + stage.w / 2 + 3, 78], [next.x - next.w / 2 - 3, 78]]} />}
          </g>
        );
      })}
    </Diagram>
  );
}

export function IdempotencyDiagram() {
  return (
    <Diagram
      width={360}
      height={226}
      label="O cliente envia a cobrança com a chave pedido-42. O servidor cobra, mas a resposta se perde. O cliente repete com a mesma chave e recebe o recibo guardado, sem nova cobrança."
    >
      <Node x={52} y={18} w={88} h={30} size={12.5} lines={["Cliente"]} />
      <Node x={308} y={18} w={88} h={30} tone="lilas" size={12.5} lines={["Servidor"]} />
      <path d="M52 33V222M308 33V222" stroke="var(--linha-forte)" strokeWidth={1.2} strokeDasharray="4 4" />
      <Label x={180} y={50} size={12}>1. cobrar, chave pedido-42</Label>
      <Arrow points={[[54, 64], [305, 64]]} />
      <Label x={298} y={82} size={12} anchor="end" muted>cobra e guarda o recibo</Label>
      <Arrow points={[[306, 104], [186, 104]]} color="var(--erro)" dashed head={false} />
      <path d="M176 98L188 110M188 98L176 110" stroke="var(--erro)" strokeWidth={2} strokeLinecap="round" />
      <Label x={168} y={104} size={12} anchor="end">resposta perdida</Label>
      <Label x={180} y={136} size={12}>2. repete com a mesma chave</Label>
      <Arrow points={[[54, 150], [305, 150]]} />
      <Label x={298} y={168} size={12} anchor="end" muted>chave encontrada, não cobra</Label>
      <Arrow points={[[306, 202], [55, 202]]} color="var(--verde)" />
      <Label x={180} y={189} size={12}>mesmo recibo</Label>
    </Diagram>
  );
}

export function HttpExchange() {
  return (
    <Diagram
      width={360}
      height={150}
      label="O cliente envia GET /livros/42 ao servidor, que responde 200 OK com o livro em JSON."
    >
      <Node x={44} y={75} w={80} h={104} />
      <g fill="none" stroke="var(--texto)" strokeWidth={1.4} strokeLinecap="round">
        <rect x={27} y={48} width={34} height={23} rx={2} />
        <path d="M44 71V78M35 78.5H53" />
      </g>
      <Label x={44} y={100} size={12.5}>Cliente</Label>
      <Node x={316} y={75} w={80} h={104} tone="lilas" />
      <g fill="none" stroke="var(--texto)" strokeWidth={1.4} strokeLinecap="round">
        <rect x={300} y={46} width={32} height={14} rx={2} />
        <rect x={300} y={64} width={32} height={14} rx={2} />
        <path d="M306 53H306.1M306 71H306.1" strokeWidth={2.6} />
      </g>
      <Label x={316} y={100} size={12.5}>Servidor</Label>
      <Label x={180} y={20} size={12} muted>requisição</Label>
      <Label x={180} y={38} size={12.5} mono>GET /livros/42</Label>
      <Arrow points={[[88, 54], [272, 54]]} color="var(--verde)" />
      <Arrow points={[[272, 98], [88, 98]]} color="var(--lilas)" />
      <Label x={180} y={115} size={12.5} mono>200 OK + JSON</Label>
      <Label x={180} y={133} size={12} muted>resposta</Label>
    </Diagram>
  );
}

export function Containers() {
  return (
    <Diagram
      width={320}
      height={186}
      label="Três contêineres, cada um com sua aplicação e dependências, sobre o ambiente de contêineres, o kernel compartilhado do hospedeiro e a máquina."
    >
      {["API", "Site", "Tarefas"].map((name, i) => {
        const x = 54 + i * 106;
        return (
          <g key={name}>
            <Node x={x} y={44} w={98} h={84} dashed />
            <Node x={x} y={26} w={84} h={30} tone="lilas" radius={3} size={12} lines={[name]} />
            <Node x={x} y={62} w={84} h={30} tone="neutro" radius={3} size={11.5} lines={["dependências"]} />
          </g>
        );
      })}
      <Node x={160} y={107} w={310} h={26} tone="verde" size={12} lines={["Ambiente de contêineres"]} />
      <Node x={160} y={138} w={310} h={26} tone="lilas" size={12} lines={["Kernel compartilhado do hospedeiro"]} />
      <Node x={160} y={169} w={310} h={26} tone="neutro" size={12} lines={["Máquina"]} />
    </Diagram>
  );
}

const rows = [
  { id: 1, email: "rui@" },
  { id: 2, email: "ana@" },
  { id: 3, email: "bia@" },
];

export function IndexLookup() {
  return (
    <Diagram
      width={320}
      height={158}
      label="Índice com os e-mails em ordem: ana, bia e rui. A entrada bia aponta diretamente para a linha 3 da tabela, que não está em ordem alfabética."
    >
      <Label x={70} y={12} size={12} weight={700}>Índice em email</Label>
      <Label x={246} y={12} size={12} weight={700}>Tabela clientes</Label>
      {[...rows]
        .sort((a, b) => a.email.localeCompare(b.email))
        .map((row, i) => {
          const active = row.id === 3;
          const targetY = 46 + rows.indexOf(row) * 42;
          return (
            <g key={row.id}>
              <Node x={70} y={46 + i * 42} w={124} h={32} tone={active ? "verde" : "neutro"} mono size={12} lines={[`${row.email} → ${row.id}`]} />
              <Arrow
                points={[[133, 46 + i * 42], [177, targetY]]}
                color={active ? "var(--verde)" : "var(--linha-forte)"}
                width={active ? 2 : 1.2}
              />
            </g>
          );
        })}
      {rows.map((row, i) => (
        <Node key={row.id} x={246} y={46 + i * 42} w={134} h={32} tone={row.id === 3 ? "verde" : "neutro"} mono size={12} lines={[`${row.id} | ${row.email}`]} />
      ))}
    </Diagram>
  );
}
