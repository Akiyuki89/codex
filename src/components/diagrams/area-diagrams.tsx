import { Arrow, Cylinder, Diagram, Label, Node, fillOf, strokeOf } from "./primitives";

export function ComponentScreen() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Janela de navegador dividida em componentes: cabeçalho, menu e dois cartões que usam o mesmo componente."
    >
      <rect x={8} y={6} width={190} height={138} rx={8} fill="var(--superficie-2)" stroke="var(--linha-forte)" strokeWidth={1.4} />
      <path d="M8 26H198" stroke="var(--linha-forte)" strokeWidth={1.2} />
      {[20, 30, 40].map((x) => <circle key={x} cx={x} cy={16} r={2.8} fill="var(--texto-2)" />)}
      <Node x={103} y={44} w={174} h={22} lines={["Cabeçalho"]} />
      <Node x={41} y={98} w={50} h={74} tone="lilas" lines={["Menu"]} />
      <Node x={131} y={78} w={118} h={34} lines={["Cartão"]} />
      <Node x={131} y={118} w={118} h={34} lines={["Cartão"]} />
    </Diagram>
  );
}

export function ServerFlow() {
  return (
    <Diagram
      width={206}
      height={150}
      label="A requisição chega à API, passa pelas regras de negócio e consulta o banco de dados. A resposta volta pela API."
    >
      <Label x={2} y={14} anchor="start" size={10.5} muted>Requisição</Label>
      <Arrow points={[[4, 28], [59, 28]]} color="var(--verde)" />
      <Arrow points={[[59, 42], [4, 42]]} color="var(--lilas)" />
      <Label x={2} y={57} anchor="start" size={10.5} muted>Resposta</Label>
      <Node x={134} y={35} w={144} h={32} lines={["API"]} />
      <Arrow points={[[134, 51], [134, 67]]} />
      <Node x={134} y={83} w={144} h={30} tone="lilas" lines={["Regras de negócio"]} />
      <Arrow points={[[134, 98], [134, 112]]} />
      <Cylinder x={134} y={131} w={62} h={24} />
      <Label x={134} y={134}>Banco</Label>
    </Diagram>
  );
}

export function AddOns() {
  const front = [["Estilos", 20], ["3D", 56]] as const;
  const back = [["Filas", 94], ["Tempo real", 130]] as const;
  return (
    <Diagram
      width={206}
      height={150}
      label="Bibliotecas de estilos e de 3D ligadas ao front-end, e de filas e tempo real ligadas ao back-end."
    >
      <Node x={48} y={38} w={88} h={60} lines={["Front-End"]} />
      <Node x={48} y={112} w={88} h={60} tone="lilas" lines={["Back-End"]} />
      {front.map(([name, y]) => (
        <g key={name}>
          <Arrow points={[[122, y], [94, y]]} color="var(--verde)" />
          <Node x={163} y={y} w={80} h={26} lines={[name]} />
        </g>
      ))}
      {back.map(([name, y]) => (
        <g key={name}>
          <Arrow points={[[122, y], [94, y]]} color="var(--lilas)" />
          <Node x={163} y={y} w={80} h={26} tone="lilas" lines={[name]} />
        </g>
      ))}
    </Diagram>
  );
}

const phones = [
  { x: 136, name: "Android", native: "Kotlin", tone: "verde" as const },
  { x: 182, name: "iPhone", native: "Swift", tone: "lilas" as const },
];

export function MobilePaths() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Dois caminhos para criar aplicativos: React Native e Flutter usam um código para Android e iPhone; Kotlin cria para Android, e Swift, para iPhone."
    >
      <Label x={40} y={14} size={10} muted>Um código</Label>
      <Node x={40} y={38} w={76} h={22} lines={["React Native"]} />
      <Node x={40} y={66} w={76} h={22} lines={["Flutter"]} />
      <Arrow points={[[80, 52], [108, 52]]} />
      {phones.map(({ x, name, native, tone }) => (
        <g key={name}>
          <rect x={x - 21} y={8} width={42} height={74} rx={6} fill="var(--superficie-2)" stroke={strokeOf(tone)} strokeWidth={1.4} />
          <path d={`M${x - 5} 15h10`} stroke={strokeOf(tone)} strokeWidth={1.6} strokeLinecap="round" />
          <Arrow points={[[x, 116], [x, 87]]} />
          <Node x={x} y={128} w={42} h={20} tone={tone} lines={[native]} />
        </g>
      ))}
      <Label x={136} y={52} size={10}>Android</Label>
      <Label x={182} y={52} size={10}>iPhone</Label>
      <Label x={58} y={128} size={10} muted>Um para cada</Label>
    </Diagram>
  );
}

export function Variants() {
  const subjects = ["Matemática", "Tráfego", "Python", "C++", "Lua", "Go"];
  return (
    <Diagram
      width={206}
      height={150}
      label="Quem programa pode seguir por matemática, tráfego pago, Python, C++, Lua e Go."
    >
      {subjects.map((name, index) => {
        const y = 12.5 + index * 25;
        const language = index > 1;
        return (
          <g key={name}>
            <Arrow points={[[90, 75], [106, 75], [106, y], [121, y]]} />
            <Node x={163} y={y} w={82} h={20} tone={language ? "lilas" : undefined} lines={[name]} />
          </g>
        );
      })}
      <Node x={47} y={75} w={86} h={44} lines={["Programador"]} />
    </Diagram>
  );
}

const customers = [
  ["1", "Rui"],
  ["2", "Ana"],
  ["3", "Bia"],
];
const orders = [
  ["41", "2"],
  ["42", "3"],
  ["43", "2"],
];

function Table({ x, title, columns, rows, active, activeColumn }: {
  x: number;
  title: string;
  columns: [string, string];
  rows: string[][];
  active: string;
  activeColumn: number;
}) {
  return (
    <g>
      <Label x={x + 42} y={12} weight={700}>{title}</Label>
      <rect x={x} y={26} width={84} height={104} rx={5} fill="var(--superficie-2)" stroke={strokeOf("lilas")} strokeWidth={1.4} />
      <path d={`M${x} 26m0 5a5 5 0 0 1 5-5h74a5 5 0 0 1 5 5v21h-84z`} fill={fillOf("lilas")} />
      <path d={`M${x} 52H${x + 84}`} stroke={strokeOf("lilas")} strokeWidth={1.2} />
      {columns.map((column, i) => (
        <Label key={column} x={x + 22 + i * 40} y={39} size={10} muted>{column}</Label>
      ))}
      {rows.map((row, line) => {
        const isActive = row[activeColumn] === active;
        return (
          <g key={row[0]}>
            {isActive && <rect x={x + 3} y={55 + line * 25} width={78} height={21} rx={3} fill="var(--verde-fundo)" stroke="var(--verde)" />}
            {row.map((cell, i) => (
              <Label key={i} x={x + 22 + i * 40} y={66 + line * 25} size={10.5} mono>{cell}</Label>
            ))}
          </g>
        );
      })}
    </g>
  );
}

export function Defense() {
  return (
    <Diagram width={206} height={150} label="O Red Team testa as defesas em volta de um sistema, e o Blue Team cuida delas.">
      <rect x={112} y={10} width={90} height={76} rx={8} fill="none" stroke="var(--verde)" strokeWidth={1.4} strokeDasharray="4 3" />
      <Label x={157} y={24} size={10.5} muted>Defesas</Label>
      <Node x={157} y={54} w={66} h={34} lines={["Sistema"]} />
      <Node x={37} y={54} w={68} h={30} tone="lilas" lines={["Red Team"]} />
      <Arrow points={[[71, 54], [110, 54]]} />
      <Label x={90} y={43} size={10.5} muted>testa</Label>
      <Node x={157} y={130} w={74} h={30} lines={["Blue Team"]} />
      <Arrow points={[[157, 115], [157, 88]]} />
      <Label x={150} y={102} anchor="end" size={10.5} muted>protege</Label>
    </Diagram>
  );
}

export function RelatedTables() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Tabelas de clientes e pedidos. O pedido 42 guarda o número 3, que identifica a cliente Bia."
    >
      <Table x={2} title="clientes" columns={["id", "nome"]} rows={customers} active="3" activeColumn={0} />
      <Table x={120} title="pedidos" columns={["id", "cliente"]} rows={orders} active="3" activeColumn={1} />
      <Arrow points={[[120, 91], [103, 91], [103, 116], [87, 116]]} color="var(--verde)" />
    </Diagram>
  );
}

export function Deployment() {
  return (
    <Diagram
      width={196}
      height={150}
      label="O código vira uma imagem, que é publicada na nuvem e executada em três contêineres iguais."
    >
      <Node x={42} y={18} w={80} h={26} lines={["Código"]} />
      <Arrow points={[[82, 18], [111, 18]]} />
      <Node x={153} y={18} w={80} h={26} tone="lilas" lines={["Imagem"]} />
      <Arrow points={[[153, 31], [153, 58]]} />
      <rect x={3} y={60} width={190} height={86} rx={9} fill={fillOf("lilas")} stroke={strokeOf("lilas")} strokeWidth={1.4} />
      <Label x={16} y={76} anchor="start" weight={700}>Nuvem</Label>
      {[38, 98, 158].map((x) => (
        <g key={x}>
          <rect x={x - 25} y={90} width={50} height={44} rx={5} fill="var(--superficie)" />
          <Node x={x} y={112} w={50} h={44} />
          <path d={`M${x - 12} 102V122M${x - 4} 102V122M${x + 4} 102V122M${x + 12} 102V122`} stroke="var(--verde)" strokeWidth={1.3} />
        </g>
      ))}
    </Diagram>
  );
}

export function Pipeline() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Um commit inicia a análise do código e os testes, em paralelo. Se os dois passam, o pacote é gerado e publicado."
    >
      <Node x={103} y={18} w={84} h={26} radius={13} lines={["Commit"]} />
      <Arrow points={[[103, 31], [103, 43], [52, 43], [52, 56]]} />
      <Arrow points={[[103, 31], [103, 43], [154, 43], [154, 56]]} />
      <Node x={52} y={71} w={88} h={28} tone="lilas" lines={["Análise"]} />
      <Node x={154} y={71} w={88} h={28} tone="lilas" lines={["Testes"]} />
      <Arrow points={[[154, 85], [154, 98], [52, 98]]} head={false} />
      <Arrow points={[[52, 85], [52, 115]]} />
      <Node x={52} y={130} w={88} h={28} lines={["Pacote"]} />
      <Arrow points={[[96, 130], [109, 130]]} />
      <Node x={154} y={130} w={88} h={28} lines={["Publicação"]} />
    </Diagram>
  );
}

export function Monitoring() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Gráfico da taxa de erros ao longo do tempo. A linha fica baixa, ultrapassa o limite e gera um alerta."
    >
      <rect x={3} y={4} width={200} height={142} rx={8} fill="var(--superficie-2)" stroke="var(--linha-forte)" strokeWidth={1.4} />
      <Label x={15} y={20} anchor="start" weight={700}>Taxa de erros</Label>
      <path d="M15 36V124H191" fill="none" stroke="var(--linha-forte)" strokeWidth={1.2} />
      <path d="M15 76H191" stroke="var(--lilas)" strokeWidth={1.2} strokeDasharray="4 3" />
      <Label x={20} y={67} anchor="start" size={10.5} muted>Limite</Label>
      <polyline
        points="15,112 34,108 53,113 72,106 91,110 110,102 129,92 146,76 164,54"
        fill="none"
        stroke="var(--verde)"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <circle cx={164} cy={54} r={4} fill="var(--lilas)" />
      <Label x={164} y={40}>Alerta</Label>
      <Label x={191} y={135} anchor="end" size={10.5} muted>Tempo</Label>
    </Diagram>
  );
}

function Cells({ y, visited, tone }: { y: number; visited: number[]; tone: "verde" | "lilas" }) {
  return Array.from({ length: 16 }, (_, i) => {
    const isVisited = visited.includes(i);
    return (
      <rect
        key={i}
        x={3 + i * 12.6}
        y={y}
        width={10}
        height={22}
        rx={2}
        fill={isVisited ? strokeOf(tone) : "var(--superficie-2)"}
        fillOpacity={isVisited ? 0.55 : 1}
        stroke={isVisited ? strokeOf(tone) : "var(--linha-forte)"}
      />
    );
  });
}

/** Procura o último de 16 itens. A binária visita os índices 7, 11, 13, 14 e 15. */
export function SearchComparison() {
  return (
    <Diagram
      width={206}
      height={150}
      label="Busca pelo último de 16 itens ordenados: a sequencial faz 16 comparações, e a binária faz 5."
    >
      <Label x={3} y={16} anchor="start">Busca sequencial</Label>
      <Label x={203} y={16} anchor="end" muted>16 passos</Label>
      <Cells y={30} visited={Array.from({ length: 16 }, (_, i) => i)} tone="lilas" />
      <Label x={3} y={88} anchor="start">Busca binária</Label>
      <Label x={203} y={88} anchor="end" muted>5 passos</Label>
      <Cells y={102} visited={[7, 11, 13, 14, 15]} tone="verde" />
    </Diagram>
  );
}

export function Leadership() {
  const leaders = [50, 156];
  return (
    <Diagram width={206} height={150} label="O rei se relaciona com outros líderes, e cada líder cuida dos seus liderados.">
      <Arrow points={[[103, 36], [103, 49], [50, 49], [50, 60]]} />
      <Arrow points={[[103, 36], [103, 49], [156, 49], [156, 60]]} />
      <Node x={103} y={21} w={66} h={30} tone="lilas" lines={["Rei"]} />
      {leaders.map((x) => (
        <g key={x}>
          <Arrow points={[[x, 90], [x, 113]]} color="var(--verde)" />
          <Node x={x} y={76} w={78} h={28} tone="lilas" lines={["Líder"]} />
          <Node x={x} y={129} w={84} h={28} lines={["Liderados"]} />
        </g>
      ))}
    </Diagram>
  );
}
