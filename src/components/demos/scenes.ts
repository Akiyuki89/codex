/** Cenas das animações por passos. As coordenadas são o centro de cada peça em um palco de 360 × 250. */
export const stage = { width: 360, height: 250 };

export type SceneTone = "neutro" | "verde" | "lilas" | "erro";

/** `group` é uma caixa com o nome no topo, desenhada atrás das outras peças. */
export interface Piece {
  label: string;
  width: number;
  height?: number;
  group?: boolean;
}

export interface SceneLink {
  from: string;
  to: string;
  tone: SceneTone;
  label?: string;
}

export interface Frame {
  good: boolean;
  caption: string;
  /** Peças visíveis neste passo. As demais somem. */
  places: Record<string, [x: number, y: number, tone?: SceneTone]>;
  links?: SceneLink[];
}

export interface Scene {
  title: string;
  pieces: Record<string, Piece>;
  frames: Frame[];
}

export const pieceHeight = ({ height = 32 }: Piece) => height;

const split: Frame["places"] = {
  userService: [94, 66, "verde"],
  emailService: [266, 66, "verde"],
  reportService: [94, 184, "verde"],
  auditService: [266, 184, "verde"],
  usuario: [94, 78],
  email: [266, 78],
  relatorio: [94, 196],
  auditoria: [266, 196],
};

const together: Frame["places"] = {
  usuario: [180, 66],
  email: [180, 106],
  relatorio: [180, 146],
  auditoria: [180, 186],
};

const players = ["zagueiro", "lateral", "meia", "atacante"];

const methods: Frame["places"] = {
  create: [90, 58],
  update: [90, 94],
  delete: [90, 130],
};

const defineScenes = <Id extends string>(all: Record<Id, Scene>) => all;

export const scenes = defineScenes({
  "fabrica-de-objetos": {
    title: "a fábrica monta o carro e o entrega pronto",
    pieces: {
      montador: { label: "Seu código", width: 180, height: 166, group: true },
      fabrica: { label: "Fábrica", width: 150, height: 166, group: true },
      codigo: { label: "Seu código", width: 100 },
      chassi: { label: "Soldar o chassi", width: 126 },
      motor: { label: "Montar o motor", width: 126 },
      pintura: { label: "Pintar a lataria", width: 130 },
      carro: { label: "Carro pronto", width: 104 },
    },
    frames: [
      { good: false, caption: "Sem o padrão, seu código precisa saber montar cada parte.", places: { montador: [180, 125], chassi: [180, 86], motor: [180, 128], pintura: [180, 170] } },
      { good: false, caption: "Se a montagem do motor muda, seu código muda junto.", places: { montador: [180, 125, "erro"], chassi: [180, 86], motor: [180, 128, "erro"], pintura: [180, 170] } },
      {
        good: true,
        caption: "Com a fábrica, seu código só pede o modelo que quer.",
        places: { codigo: [62, 125, "verde"], fabrica: [272, 125, "lilas"], chassi: [272, 86], motor: [272, 128], pintura: [272, 170] },
        links: [{ from: "codigo", to: "fabrica", tone: "verde", label: "modelo X" }],
      },
      {
        good: true,
        caption: "Ela cuida da montagem e entrega o carro pronto.",
        places: { codigo: [62, 125], fabrica: [272, 125, "lilas"], chassi: [272, 86], motor: [272, 128], pintura: [272, 170], carro: [62, 190, "verde"] },
        links: [{ from: "fabrica", to: "carro", tone: "verde" }],
      },
    ],
  },
  "robo-de-lego": {
    title: "um adaptador encaixa o braço, e uma carcaça esconde os fios",
    pieces: {
      carcaca: { label: "Carcaça", width: 170, height: 166, group: true },
      robo: { label: "Robô de Lego", width: 112 },
      braco: { label: "Braço Playmobil", width: 126 },
      adaptador: { label: "Adaptador", width: 96 },
      motor: { label: "Fio do motor", width: 108 },
      sensor: { label: "Fio do sensor", width: 108 },
      luz: { label: "Fio da luz", width: 108 },
      voce: { label: "Você", width: 64 },
      controle: { label: "Controle remoto", width: 124 },
    },
    frames: [
      {
        good: false,
        caption: "O braço é de outra marca e não encaixa no robô.",
        places: { robo: [180, 45], braco: [180, 205, "erro"] },
        links: [{ from: "braco", to: "robo", tone: "erro", label: "não encaixa" }],
      },
      {
        good: false,
        caption: "Por dentro, você precisa lidar com cada fio.",
        places: { robo: [180, 45], motor: [62, 115, "erro"], sensor: [180, 115, "erro"], luz: [298, 115, "erro"], voce: [180, 210] },
        links: ["motor", "sensor", "luz"].map((to) => ({ from: "voce", to, tone: "erro" })),
      },
      {
        good: true,
        caption: "O adaptador faz o braço encaixar sem mudar nenhum dos dois.",
        places: { robo: [180, 45], adaptador: [180, 125, "verde"], braco: [180, 205] },
        links: [
          { from: "braco", to: "adaptador", tone: "verde" },
          { from: "adaptador", to: "robo", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "A carcaça esconde os fios, e você só aperta os botões do controle.",
        places: { voce: [68, 50], controle: [68, 125, "verde"], carcaca: [266, 125, "lilas"], motor: [266, 86], sensor: [266, 128], luz: [266, 170] },
        links: [
          { from: "voce", to: "controle", tone: "neutro" },
          { from: "controle", to: "carcaca", tone: "verde" },
        ],
      },
    ],
  },
  "time-de-futebol": {
    title: "um time sem combinação e um time com manual de jogadas",
    pieces: {
      zagueiro: { label: "Zagueiro", width: 84 },
      lateral: { label: "Lateral", width: 76 },
      meia: { label: "Meia", width: 60 },
      atacante: { label: "Atacante", width: 88 },
      bola: { label: "Bola", width: 56 },
      juiz: { label: "Juiz", width: 60 },
    },
    frames: [
      {
        good: false,
        caption: "Sem um manual, todos correm atrás da bola ao mesmo tempo.",
        places: { lateral: [60, 50], meia: [300, 50], zagueiro: [60, 200], atacante: [300, 200], bola: [180, 125, "erro"] },
        links: players.map((from) => ({ from, to: "bola", tone: "erro" })),
      },
      {
        good: false,
        caption: "Se cada um combina com todos, vira uma teia de dependências.",
        places: { lateral: [60, 50], meia: [300, 50], zagueiro: [60, 200], atacante: [300, 200] },
        links: players.flatMap((from, index) => players.slice(index + 1).map((to) => ({ from, to, tone: "erro" as const }))),
      },
      {
        good: true,
        caption: "O juiz apita uma vez, e cada jogador reage por conta própria.",
        places: { juiz: [180, 50, "verde"], zagueiro: [54, 190], lateral: [142, 190], meia: [218, 190], atacante: [300, 190] },
        links: players.map((to) => ({ from: "juiz", to, tone: "verde" })),
      },
      {
        good: true,
        caption: "A bola passa de um para o outro, e cada um sabe o seu papel.",
        places: { zagueiro: [60, 200, "verde"], lateral: [60, 50, "verde"], meia: [200, 50, "verde"], atacante: [290, 200, "verde"] },
        links: players.slice(1).map((to, index) => ({ from: players[index], to, tone: "verde" })),
      },
    ],
  },
  singleton: {
    title: "dois consumers dividem o mesmo contador",
    pieces: {
      primeiro: { label: "FirstConsumer", width: 112 },
      segundo: { label: "SecondConsumer", width: 132 },
      contador: { label: "SharedCounter", width: 116 },
      copia: { label: "SharedCounter", width: 116 },
      um: { label: "executions: 1", width: 112 },
      umDaCopia: { label: "executions: 1", width: 112 },
      dois: { label: "executions: 2", width: 112 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Singleton, cada consumer cria o próprio contador.",
        places: { primeiro: [90, 45], segundo: [270, 45], contador: [90, 130], copia: [270, 130] },
        links: [
          { from: "primeiro", to: "contador", tone: "erro", label: "new" },
          { from: "segundo", to: "copia", tone: "erro", label: "new" },
        ],
      },
      {
        good: false,
        caption: "Foram duas execuções, mas cada cópia só conta a sua.",
        places: { primeiro: [90, 45], segundo: [270, 45], contador: [90, 130, "erro"], copia: [270, 130, "erro"], um: [90, 175, "erro"], umDaCopia: [270, 175, "erro"] },
        links: [
          { from: "primeiro", to: "contador", tone: "neutro" },
          { from: "segundo", to: "copia", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Com Singleton, existe um só contador. O primeiro consumer usa, e ele marca 1.",
        places: { primeiro: [90, 45, "verde"], segundo: [270, 45], contador: [180, 130, "lilas"], um: [180, 175] },
        links: [{ from: "primeiro", to: "contador", tone: "verde" }],
      },
      {
        good: true,
        caption: "O segundo recebe o mesmo contador, que agora marca 2.",
        places: { primeiro: [90, 45], segundo: [270, 45, "verde"], contador: [180, 130, "lilas"], dois: [180, 175, "verde"] },
        links: [
          { from: "primeiro", to: "contador", tone: "neutro" },
          { from: "segundo", to: "contador", tone: "verde" },
        ],
      },
    ],
  },
  "factory-method": {
    title: "a subclasse decide qual notificação criar",
    pieces: {
      decisoes: { label: "NotificationsController", width: 186, height: 160, group: true },
      seEmail: { label: "if e-mail", width: 108 },
      seSms: { label: "if sms", width: 108 },
      seWhatsapp: { label: "if whatsapp", width: 108 },
      controller: { label: "NotificationsController", width: 186 },
      creator: { label: "NotificationCreator", width: 158 },
      creatorEmail: { label: "EmailCreator", width: 110 },
      creatorSms: { label: "SmsCreator", width: 110 },
      email: { label: "E-mail", width: 90 },
      sms: { label: "SMS", width: 90 },
      whatsapp: { label: "WhatsApp", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "Sem o pattern, o controller decide e cria cada notificação.",
        places: { decisoes: [99, 125], seEmail: [99, 90], seSms: [99, 130], email: [305, 90], sms: [305, 130] },
        links: [
          { from: "seEmail", to: "email", tone: "neutro", label: "new" },
          { from: "seSms", to: "sms", tone: "neutro", label: "new" },
        ],
      },
      {
        good: false,
        caption: "Chegou o WhatsApp: mais um if, e o controller muda de novo.",
        places: { decisoes: [99, 125, "erro"], seEmail: [99, 90], seSms: [99, 130], seWhatsapp: [99, 170, "erro"], email: [305, 90], sms: [305, 130], whatsapp: [305, 170, "erro"] },
        links: [
          { from: "seEmail", to: "email", tone: "neutro" },
          { from: "seSms", to: "sms", tone: "neutro" },
          { from: "seWhatsapp", to: "whatsapp", tone: "erro", label: "new" },
        ],
      },
      {
        good: true,
        caption: "O controller só conhece o creator. A subclasse escolhida cria o e-mail.",
        places: { controller: [180, 26], creator: [180, 92, "lilas"], creatorEmail: [90, 158, "verde"], creatorSms: [270, 158], email: [90, 224, "verde"] },
        links: [
          { from: "controller", to: "creator", tone: "verde", label: "notify()" },
          { from: "creatorEmail", to: "creator", tone: "neutro" },
          { from: "creatorSms", to: "creator", tone: "neutro" },
          { from: "creatorEmail", to: "email", tone: "verde", label: "create()" },
        ],
      },
      {
        good: true,
        caption: "Para enviar SMS, troca-se a subclasse no módulo. O controller não muda.",
        places: { controller: [180, 26], creator: [180, 92, "lilas"], creatorEmail: [90, 158], creatorSms: [270, 158, "verde"], sms: [270, 224, "verde"] },
        links: [
          { from: "controller", to: "creator", tone: "verde", label: "notify()" },
          { from: "creatorEmail", to: "creator", tone: "neutro" },
          { from: "creatorSms", to: "creator", tone: "neutro" },
          { from: "creatorSms", to: "sms", tone: "verde", label: "create()" },
        ],
      },
    ],
  },
  "abstract-factory": {
    title: "a fábrica entrega botão e checkbox do mesmo tema",
    pieces: {
      servico: { label: "GuiService", width: 100 },
      contrato: { label: "GuiFactory", width: 100 },
      fabricaDark: { label: "DarkGuiFactory", width: 124 },
      fabricaLight: { label: "LightGuiFactory", width: 128 },
      botaoDark: { label: "DarkButton", width: 100 },
      checkDark: { label: "DarkCheckbox", width: 110 },
      botaoLight: { label: "LightButton", width: 100 },
      checkLight: { label: "LightCheckbox", width: 112 },
    },
    frames: [
      {
        good: false,
        caption: "Sem a fábrica, a tela cria cada peça por conta própria.",
        places: { servico: [180, 50], botaoDark: [90, 180], checkDark: [270, 180] },
        links: [
          { from: "servico", to: "botaoDark", tone: "neutro" },
          { from: "servico", to: "checkDark", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Alguém troca só uma delas: botão dark com checkbox light.",
        places: { servico: [180, 50, "erro"], botaoDark: [90, 180], checkLight: [270, 180, "erro"] },
        links: [
          { from: "servico", to: "botaoDark", tone: "neutro" },
          { from: "servico", to: "checkLight", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "A tela só conhece a GuiFactory. A fábrica dark entrega a família dark.",
        places: { servico: [180, 26], contrato: [180, 90, "lilas"], fabricaDark: [95, 156, "verde"], fabricaLight: [265, 156], botaoDark: [58, 224, "verde"], checkDark: [175, 224, "verde"] },
        links: [
          { from: "servico", to: "contrato", tone: "verde" },
          { from: "fabricaDark", to: "contrato", tone: "neutro" },
          { from: "fabricaLight", to: "contrato", tone: "neutro" },
          { from: "fabricaDark", to: "botaoDark", tone: "verde" },
          { from: "fabricaDark", to: "checkDark", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Trocar a fábrica troca a família inteira, sem misturar temas.",
        places: { servico: [180, 26], contrato: [180, 90, "lilas"], fabricaDark: [95, 156], fabricaLight: [265, 156, "verde"], botaoLight: [180, 224, "verde"], checkLight: [298, 224, "verde"] },
        links: [
          { from: "servico", to: "contrato", tone: "verde" },
          { from: "fabricaDark", to: "contrato", tone: "neutro" },
          { from: "fabricaLight", to: "contrato", tone: "neutro" },
          { from: "fabricaLight", to: "botaoLight", tone: "verde" },
          { from: "fabricaLight", to: "checkLight", tone: "verde" },
        ],
      },
    ],
  },
  builder: {
    title: "o hambúrguer é montado um ingrediente por vez",
    pieces: {
      construtor: { label: "new Burger(…)", width: 320, height: 126, group: true },
      p1: { label: "true", width: 84 },
      p2: { label: "false", width: 84 },
      p3: { label: "null", width: 84 },
      p4: { label: "true", width: 84 },
      p5: { label: "null", width: 84 },
      p6: { label: "2", width: 84 },
      builder: { label: "BurgerBuilder", width: 118 },
      burger: { label: "Burger", width: 136, height: 210, group: true },
      topo: { label: "Pão superior", width: 108 },
      queijo: { label: "Queijo", width: 108 },
      carne: { label: "Carne", width: 108 },
      base: { label: "Pão", width: 108 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Builder, tudo entra de uma vez. O que é cada valor?",
        places: { construtor: [180, 125], p1: [80, 116], p2: [180, 116], p3: [280, 116], p4: [80, 158], p5: [180, 158], p6: [280, 158] },
      },
      {
        good: false,
        caption: "Dois valores fora de ordem, e o lanche sai errado.",
        places: { construtor: [180, 125, "erro"], p2: [80, 116, "erro"], p1: [180, 116, "erro"], p3: [280, 116], p4: [80, 158], p5: [180, 158], p6: [280, 158] },
      },
      {
        good: true,
        caption: "Com o Builder, cada método acrescenta um ingrediente.",
        places: { builder: [66, 125, "verde"], burger: [284, 125, "lilas"], carne: [284, 162, "verde"], base: [284, 202] },
        links: [{ from: "builder", to: "burger", tone: "verde", label: "addCarne()" }],
      },
      {
        good: true,
        caption: "No fim, build() entrega o hambúrguer pronto.",
        places: { builder: [66, 125], burger: [284, 125, "verde"], topo: [284, 82, "verde"], queijo: [284, 122, "verde"], carne: [284, 162, "verde"], base: [284, 202, "verde"] },
        links: [{ from: "builder", to: "burger", tone: "verde", label: "build()" }],
      },
    ],
  },
  prototype: {
    title: "um modelo pronto é clonado, e cada clone tem os próprios dados",
    pieces: {
      arquivo: { label: "dinosaur-model.glb", width: 156 },
      prototipo: { label: "Protótipo", width: 100 },
      um: { label: "Inimigo 1", width: 90 },
      dois: { label: "Inimigo 2", width: 90 },
      tres: { label: "Inimigo 3", width: 90 },
      vida: { label: "health: 70", width: 100 },
      vidaUm: { label: "health: 100", width: 100 },
      vidaDois: { label: "health: 70", width: 100 },
      vidaTres: { label: "health: 100", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Prototype, cada inimigo repete a inicialização cara.",
        places: { arquivo: [180, 50, "erro"], um: [60, 180], dois: [180, 180], tres: [300, 180] },
        links: ["um", "dois", "tres"].map((from) => ({ from, to: "arquivo", tone: "erro" })),
      },
      {
        good: false,
        caption: "E, se todos dividirem os mesmos dados, ferir um fere todos.",
        places: { um: [60, 60], dois: [180, 60], tres: [300, 60], vida: [180, 190, "erro"] },
        links: ["um", "dois", "tres"].map((from) => ({ from, to: "vida", tone: "erro" })),
      },
      {
        good: true,
        caption: "Com Prototype, o modelo é montado uma vez, e clone() faz as cópias.",
        places: { prototipo: [180, 50, "lilas"], um: [60, 160, "verde"], dois: [180, 160, "verde"], tres: [300, 160, "verde"] },
        links: [
          { from: "prototipo", to: "um", tone: "verde" },
          { from: "prototipo", to: "dois", tone: "verde" },
          { from: "prototipo", to: "tres", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Cada clone tem os próprios dados: ferir um não afeta os outros.",
        places: { prototipo: [180, 50, "lilas"], um: [60, 160], dois: [180, 160, "verde"], tres: [300, 160], vidaUm: [60, 200], vidaDois: [180, 200, "verde"], vidaTres: [300, 200] },
        links: ["um", "dois", "tres"].map((to) => ({ from: "prototipo", to, tone: "neutro" })),
      },
    ],
  },
  "dependency-injection": {
    title: "o serviço recebe o repositório pronto, até no teste",
    pieces: {
      servico: { label: "OrderService", width: 116 },
      prisma: { label: "PrismaOrderRepository", width: 176 },
      mock: { label: "MockOrderRepository", width: 162 },
      container: { label: "Container do NestJS", width: 162 },
      teste: { label: "Teste", width: 70 },
    },
    frames: [
      {
        good: false,
        caption: "Sem DI, o serviço fabrica a própria dependência.",
        places: { servico: [180, 50], prisma: [180, 190] },
        links: [{ from: "servico", to: "prisma", tone: "erro", label: "new" }],
      },
      {
        good: false,
        caption: "No teste, não há como trocar: ele usa o repositório real.",
        places: { teste: [60, 50], servico: [240, 50, "erro"], prisma: [240, 190, "erro"] },
        links: [
          { from: "teste", to: "servico", tone: "neutro" },
          { from: "servico", to: "prisma", tone: "erro", label: "new" },
        ],
      },
      {
        good: true,
        caption: "Com DI, o container cria o repositório e o entrega ao serviço.",
        places: { container: [180, 210, "lilas"], prisma: [180, 130], servico: [180, 50, "verde"] },
        links: [
          { from: "container", to: "prisma", tone: "neutro", label: "cria" },
          { from: "prisma", to: "servico", tone: "verde", label: "injeta" },
        ],
      },
      {
        good: true,
        caption: "No teste, entra um mock no lugar, e o serviço não muda.",
        places: { teste: [180, 210], mock: [180, 130, "verde"], servico: [180, 50, "verde"] },
        links: [
          { from: "teste", to: "mock", tone: "neutro", label: "cria" },
          { from: "mock", to: "servico", tone: "verde", label: "injeta" },
        ],
      },
    ],
  },
  module: {
    title: "o módulo mostra só o que os outros podem usar",
    pieces: {
      modulo: { label: "counter", width: 180, height: 210, group: true },
      a: { label: "Código A", width: 84 },
      b: { label: "Código B", width: 84 },
      certo: { label: "count = 2", width: 100 },
      errado: { label: "count = -5", width: 100 },
      increment: { label: "increment()", width: 110 },
      get: { label: "get()", width: 110 },
      validate: { label: "validate()", width: 110 },
      count: { label: "count", width: 110 },
    },
    frames: [
      {
        good: false,
        caption: "Sem módulo, qualquer código mexe direto no count.",
        places: { a: [80, 60], b: [280, 60], certo: [180, 190] },
        links: [
          { from: "a", to: "certo", tone: "neutro" },
          { from: "b", to: "certo", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Alguém grava um valor inválido, e nada impede.",
        places: { a: [80, 60], b: [280, 60, "erro"], errado: [180, 190, "erro"] },
        links: [
          { from: "a", to: "errado", tone: "neutro" },
          { from: "b", to: "errado", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com o módulo, só increment() e get() ficam públicos.",
        places: { a: [56, 84], modulo: [262, 125, "lilas"], increment: [262, 64, "verde"], get: [262, 104, "verde"], validate: [262, 154], count: [262, 194] },
        links: [
          { from: "a", to: "increment", tone: "verde" },
          { from: "a", to: "get", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "validate() e count são privados: de fora, ninguém chega a eles.",
        places: { a: [56, 125], modulo: [262, 125, "lilas"], increment: [262, 64], get: [262, 104], validate: [262, 154, "lilas"], count: [262, 194, "lilas"] },
        links: [{ from: "a", to: "modulo", tone: "erro", label: "privado" }],
      },
    ],
  },
  adapter: {
    title: "o adapter traduz o objeto para o XML do gateway",
    pieces: {
      pedidos: { label: "OrderService", width: 150, height: 80, group: true },
      reembolsos: { label: "RefundService", width: 150, height: 80, group: true },
      servico: { label: "OrderService", width: 116 },
      gateway: { label: "LegacyGateway", width: 116 },
      xmlPedidos: { label: "montar XML", width: 110 },
      xmlReembolsos: { label: "montar XML", width: 110 },
      adapter: { label: "LegacyPaymentAdapter", width: 172 },
      novoAdapter: { label: "NewPaymentAdapter", width: 152 },
      novoGateway: { label: "NewGateway", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "O sistema fala em objetos, mas o gateway legado só entende XML.",
        places: { servico: [180, 50], gateway: [180, 200, "erro"] },
        links: [{ from: "servico", to: "gateway", tone: "erro", label: "objeto" }],
      },
      {
        good: false,
        caption: "Ensinar XML a cada serviço espalha a conversão pelo código.",
        places: { pedidos: [86, 65], reembolsos: [86, 185], xmlPedidos: [86, 78, "erro"], xmlReembolsos: [86, 198, "erro"], gateway: [292, 125] },
        links: [
          { from: "xmlPedidos", to: "gateway", tone: "erro" },
          { from: "xmlReembolsos", to: "gateway", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O adapter recebe o objeto e entrega XML. Os dois lados não mudam.",
        places: { servico: [180, 40], adapter: [180, 125, "verde"], gateway: [180, 210] },
        links: [
          { from: "servico", to: "adapter", tone: "verde", label: "objeto" },
          { from: "adapter", to: "gateway", tone: "verde", label: "XML" },
        ],
      },
      {
        good: true,
        caption: "Se o gateway mudar, basta outro adapter. O serviço continua igual.",
        places: { servico: [180, 40], novoAdapter: [180, 125, "verde"], novoGateway: [180, 210, "verde"] },
        links: [
          { from: "servico", to: "novoAdapter", tone: "neutro", label: "objeto" },
          { from: "novoAdapter", to: "novoGateway", tone: "verde", label: "JSON" },
        ],
      },
    ],
  },
  facade: {
    title: "uma chamada à fachada aciona quatro serviços",
    pieces: {
      controller: { label: "OrderController", width: 130 },
      fachada: { label: "CheckoutFacade", width: 126 },
      estoque: { label: "Estoque", width: 78 },
      pagamento: { label: "Pagamento", width: 92 },
      entrega: { label: "Entrega", width: 78 },
      email: { label: "E-mail", width: 76 },
    },
    frames: [
      {
        good: false,
        caption: "Sem a fachada, o controller conhece todos os serviços.",
        places: { controller: [180, 50], estoque: [45, 190], pagamento: [138, 190], entrega: [231, 190], email: [316, 190] },
        links: ["estoque", "pagamento", "entrega", "email"].map((to) => ({ from: "controller", to, tone: "neutro" })),
      },
      {
        good: false,
        caption: "Mudou o pagamento? O controller precisa mudar junto.",
        places: { controller: [180, 50, "erro"], estoque: [45, 190], pagamento: [138, 190, "erro"], entrega: [231, 190], email: [316, 190] },
        links: ["estoque", "pagamento", "entrega", "email"].map((to) => ({ from: "controller", to, tone: to === "pagamento" ? "erro" : "neutro" })),
      },
      {
        good: true,
        caption: "Com a fachada, o controller faz uma única chamada.",
        places: { controller: [180, 36, "verde"], fachada: [180, 116, "lilas"], estoque: [45, 206], pagamento: [138, 206], entrega: [231, 206], email: [316, 206] },
        links: [{ from: "controller", to: "fachada", tone: "verde", label: "checkout()" }],
      },
      {
        good: true,
        caption: "A fachada aciona cada serviço, na ordem certa, por trás dela.",
        places: { controller: [180, 36], fachada: [180, 116, "lilas"], estoque: [45, 206, "verde"], pagamento: [138, 206, "verde"], entrega: [231, 206, "verde"], email: [316, 206, "verde"] },
        links: [
          { from: "controller", to: "fachada", tone: "neutro" },
          ...["estoque", "pagamento", "entrega", "email"].map((to) => ({ from: "fachada", to, tone: "verde" as const })),
        ],
      },
    ],
  },
  proxy: {
    title: "o proxy responde do cache e poupa o serviço real",
    pieces: {
      cliente: { label: "ReportService", width: 116 },
      proxy: { label: "CachedDataProxy", width: 132 },
      real: { label: "RealDataService", width: 132 },
      dois: { label: "2 s", width: 60 },
      quatro: { label: "+ 2 s", width: 60 },
      cache: { label: "42 no cache", width: 100 },
      vazio: { label: "cache vazio", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem proxy, a consulta vai ao serviço real e leva 2 segundos.",
        places: { cliente: [180, 50], real: [180, 190], dois: [300, 190] },
        links: [{ from: "cliente", to: "real", tone: "neutro", label: "fetch(42)" }],
      },
      {
        good: false,
        caption: "Pedir o mesmo registro de novo custa mais 2 segundos.",
        places: { cliente: [180, 50], real: [180, 190, "erro"], quatro: [300, 190, "erro"] },
        links: [{ from: "cliente", to: "real", tone: "erro", label: "fetch(42)" }],
      },
      {
        good: true,
        caption: "Na primeira vez, o proxy chama o serviço real e guarda a resposta.",
        places: { cliente: [120, 40], proxy: [120, 125, "lilas"], vazio: [280, 125], real: [120, 210] },
        links: [
          { from: "cliente", to: "proxy", tone: "verde", label: "fetch(42)" },
          { from: "proxy", to: "real", tone: "verde", label: "fetch(42)" },
        ],
      },
      {
        good: true,
        caption: "Na segunda, ele responde do cache. O serviço real nem é chamado.",
        places: { cliente: [120, 40, "verde"], proxy: [120, 125, "lilas"], cache: [280, 125, "verde"], real: [120, 210] },
        links: [
          { from: "cliente", to: "proxy", tone: "verde", label: "fetch(42)" },
          { from: "proxy", to: "cache", tone: "verde" },
        ],
      },
    ],
  },
  decorator: {
    title: "cada camada embrulha o café e soma o seu preço",
    pieces: {
      caramelo: { label: "CaramelDecorator", width: 226, height: 150, group: true },
      leite: { label: "MilkDecorator", width: 170, height: 90, group: true },
      espresso: { label: "Espresso", width: 110 },
      comLeite: { label: "EspressoComLeite", width: 142 },
      comCaramelo: { label: "EspressoComCaramelo", width: 164 },
      comAmbos: { label: "EspressoComLeiteECaramelo", width: 206 },
      oito: { label: "R$ 8", width: 54 },
      onze: { label: "R$ 11", width: 54 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Decorator, cada adicional vira uma subclasse.",
        places: { espresso: [180, 45], comLeite: [82, 130], comCaramelo: [260, 130] },
        links: [
          { from: "comLeite", to: "espresso", tone: "neutro" },
          { from: "comCaramelo", to: "espresso", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Juntar os dois pede outra classe, e cada adicional novo dobra a conta.",
        places: { espresso: [180, 45], comLeite: [82, 130], comCaramelo: [260, 130], comAmbos: [180, 210, "erro"] },
        links: [
          { from: "comLeite", to: "espresso", tone: "neutro" },
          { from: "comCaramelo", to: "espresso", tone: "neutro" },
          { from: "comAmbos", to: "comLeite", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O MilkDecorator embrulha o espresso e soma R$\u00a02.",
        places: { leite: [150, 140, "verde"], espresso: [150, 152], oito: [320, 130, "verde"] },
      },
      {
        good: true,
        caption: "O CaramelDecorator embrulha tudo e soma R$\u00a03. O espresso não mudou.",
        places: { caramelo: [150, 130, "verde"], leite: [150, 140], espresso: [150, 152], onze: [320, 130, "verde"] },
      },
    ],
  },
  composite: {
    title: "a pasta principal soma o tamanho de tudo o que tem dentro",
    pieces: {
      cliente: { label: "Cliente", width: 72 },
      pergunta: { label: "é arquivo ou pasta?", width: 156 },
      projeto: { label: "projeto", width: 110 },
      src: { label: "src", width: 110 },
      main: { label: "main.ts", width: 104 },
      app: { label: "app.module.ts", width: 148 },
      readme: { label: "README.md", width: 114 },
      projetoTotal: { label: "projeto: 350", width: 110 },
      srcTotal: { label: "src: 300", width: 110 },
      mainTotal: { label: "main.ts: 100", width: 104 },
      appTotal: { label: "app.module.ts: 200", width: 148 },
      readmeTotal: { label: "README.md: 50", width: 114 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Composite, o cliente vai de arquivo em arquivo para somar.",
        places: { cliente: [180, 45], main: [66, 130], app: [180, 205], readme: [292, 130] },
        links: ["main", "app", "readme"].map((to) => ({ from: "cliente", to, tone: "neutro" })),
      },
      {
        good: false,
        caption: "E, a cada item, precisa perguntar se é arquivo ou pasta.",
        places: { cliente: [180, 40], pergunta: [180, 115, "erro"], src: [90, 200], readme: [270, 200] },
        links: [
          { from: "cliente", to: "pergunta", tone: "erro" },
          { from: "pergunta", to: "src", tone: "erro" },
          { from: "pergunta", to: "readme", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com Composite, ele pergunta só à pasta principal, que repassa.",
        places: { cliente: [180, 22, "verde"], projeto: [180, 88, "lilas"], src: [100, 154, "lilas"], readme: [270, 154], main: [58, 220], app: [194, 220] },
        links: [
          { from: "cliente", to: "projeto", tone: "verde", label: "getSize()" },
          { from: "projeto", to: "src", tone: "verde" },
          { from: "projeto", to: "readme", tone: "verde" },
          { from: "src", to: "main", tone: "verde" },
          { from: "src", to: "app", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Cada pasta soma os próprios itens, e o total sobe pronto: 350.",
        places: { cliente: [180, 22, "verde"], projetoTotal: [180, 88, "verde"], srcTotal: [100, 154, "lilas"], readmeTotal: [270, 154], mainTotal: [58, 220], appTotal: [194, 220] },
        links: [
          { from: "projetoTotal", to: "cliente", tone: "verde" },
          { from: "srcTotal", to: "projetoTotal", tone: "verde" },
          { from: "readmeTotal", to: "projetoTotal", tone: "verde" },
          { from: "mainTotal", to: "srcTotal", tone: "verde" },
          { from: "appTotal", to: "srcTotal", tone: "verde" },
        ],
      },
    ],
  },
  bridge: {
    title: "formas de um lado, cores do outro, e uma ponte no meio",
    pieces: {
      formas: { label: "Shape", width: 130, height: 132, group: true },
      cores: { label: "Color", width: 130, height: 180, group: true },
      redCircle: { label: "RedCircle", width: 104 },
      blueCircle: { label: "BlueCircle", width: 104 },
      greenCircle: { label: "GreenCircle", width: 104 },
      redSquare: { label: "RedSquare", width: 104 },
      blueSquare: { label: "BlueSquare", width: 104 },
      greenSquare: { label: "GreenSquare", width: 104 },
      circle: { label: "Circle", width: 100 },
      square: { label: "Square", width: 100 },
      red: { label: "RedColor", width: 100 },
      blue: { label: "BlueColor", width: 100 },
      green: { label: "GreenColor", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Bridge, cada par de forma e cor vira uma classe.",
        places: { redCircle: [62, 95], blueCircle: [180, 95], redSquare: [62, 155], blueSquare: [180, 155] },
      },
      {
        good: false,
        caption: "Uma cor nova pede mais uma classe para cada forma.",
        places: { redCircle: [62, 95], blueCircle: [180, 95], greenCircle: [298, 95, "erro"], redSquare: [62, 155], blueSquare: [180, 155], greenSquare: [298, 155, "erro"] },
      },
      {
        good: true,
        caption: "Com Bridge, formas e cores ficam separadas, ligadas por uma ponte.",
        places: { formas: [80, 125, "lilas"], circle: [80, 104], square: [80, 148], cores: [280, 125, "lilas"], red: [280, 84], blue: [280, 126] },
        links: [{ from: "formas", to: "cores", tone: "verde", label: "ponte" }],
      },
      {
        good: true,
        caption: "Uma cor nova é uma classe só, e já serve para todas as formas.",
        places: { formas: [80, 125], circle: [80, 104], square: [80, 148], cores: [280, 125, "verde"], red: [280, 84], blue: [280, 126], green: [280, 168, "verde"] },
        links: [{ from: "formas", to: "cores", tone: "verde", label: "ponte" }],
      },
    ],
  },
  strategy: {
    title: "o checkout escolhe a estratégia e delega o cálculo",
    pieces: {
      antes: { label: "CheckoutService", width: 190, height: 200, group: true },
      ifPix: { label: "if Pix", width: 120 },
      ifCartao: { label: "if cartão", width: 120 },
      ifBoleto: { label: "if boleto", width: 120 },
      ifCripto: { label: "if cripto", width: 120 },
      checkout: { label: "CheckoutService", width: 130 },
      pix: { label: "PixStrategy", width: 106 },
      cartao: { label: "CardStrategy", width: 106 },
      noventa: { label: "R$ 90", width: 70 },
      cem: { label: "R$ 100", width: 70 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Strategy, o checkout guarda a regra de cada pagamento.",
        places: { antes: [180, 125], ifPix: [180, 66], ifCartao: [180, 106], ifBoleto: [180, 146] },
      },
      {
        good: false,
        caption: "Cada forma nova obriga a mexer no código que já funciona.",
        places: { antes: [180, 125, "erro"], ifPix: [180, 66], ifCartao: [180, 106], ifBoleto: [180, 146], ifCripto: [180, 186, "erro"] },
      },
      {
        good: true,
        caption: "Com Strategy, o checkout delega: R$\u00a0100 no Pix saem por R$\u00a090.",
        places: { checkout: [180, 45], pix: [95, 130, "verde"], cartao: [265, 130], noventa: [95, 210, "verde"] },
        links: [
          { from: "checkout", to: "pix", tone: "verde" },
          { from: "pix", to: "noventa", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Escolheu cartão? Muda só a estratégia. O checkout continua igual.",
        places: { checkout: [180, 45], pix: [95, 130], cartao: [265, 130, "verde"], cem: [265, 210, "verde"] },
        links: [
          { from: "checkout", to: "cartao", tone: "verde" },
          { from: "cartao", to: "cem", tone: "verde" },
        ],
      },
    ],
  },
  "chain-of-responsibility": {
    title: "cada elo checa uma coisa e repassa o pedido",
    pieces: {
      antes: { label: "BetController", width: 190, height: 200, group: true },
      ifToken: { label: "if token", width: 120 },
      ifLimite: { label: "if limite", width: 120 },
      ifValor: { label: "if valor", width: 120 },
      ifFraude: { label: "if fraude", width: 120 },
      pedido: { label: "Pedido", width: 74 },
      auth: { label: "AuthHandler", width: 104 },
      limite: { label: "RateLimitHandler", width: 138 },
      valor: { label: "ValueHandler", width: 110 },
      criada: { label: "aposta criada", width: 116 },
      negado: { label: "erro 401", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Sem a corrente, uma classe só faz todas as checagens.",
        places: { antes: [180, 125], ifToken: [180, 66], ifLimite: [180, 106], ifValor: [180, 146] },
      },
      {
        good: false,
        caption: "Cada regra nova incha a mesma classe.",
        places: { antes: [180, 125, "erro"], ifToken: [180, 66], ifLimite: [180, 106], ifValor: [180, 146], ifFraude: [180, 186, "erro"] },
      },
      {
        good: true,
        caption: "Com a corrente, cada elo checa uma coisa e passa adiante.",
        places: { pedido: [70, 50], auth: [255, 50, "verde"], limite: [255, 125, "verde"], valor: [255, 200, "verde"], criada: [70, 200, "verde"] },
        links: [
          { from: "pedido", to: "auth", tone: "verde" },
          { from: "auth", to: "limite", tone: "verde" },
          { from: "limite", to: "valor", tone: "verde" },
          { from: "valor", to: "criada", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Sem token, o primeiro elo barra o pedido, e os outros nem rodam.",
        places: { pedido: [70, 50], auth: [255, 50, "erro"], limite: [255, 125], valor: [255, 200], negado: [70, 125, "erro"] },
        links: [
          { from: "pedido", to: "auth", tone: "neutro" },
          { from: "auth", to: "negado", tone: "erro" },
        ],
      },
    ],
  },
  observer: {
    title: "o serviço avisa os inscritos uma única vez",
    pieces: {
      pedidos: { label: "OrderService", width: 114 },
      email: { label: "E-mail", width: 84 },
      estoque: { label: "Estoque", width: 84 },
      analytics: { label: "Analytics", width: 92 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Observer, cada interessado pergunta sem parar se algo mudou.",
        places: { pedidos: [180, 50], email: [62, 195], estoque: [180, 195], analytics: [298, 195] },
        links: [
          { from: "email", to: "pedidos", tone: "neutro" },
          { from: "estoque", to: "pedidos", tone: "neutro" },
          { from: "analytics", to: "pedidos", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Ou o serviço chama um por um e precisa conhecer todos.",
        places: { pedidos: [180, 50, "erro"], email: [62, 195], estoque: [180, 195], analytics: [298, 195] },
        links: [
          { from: "pedidos", to: "email", tone: "erro" },
          { from: "pedidos", to: "estoque", tone: "erro" },
          { from: "pedidos", to: "analytics", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com Observer, cada interessado chama subscribe() uma única vez.",
        places: { pedidos: [180, 50], email: [62, 195, "lilas"], estoque: [180, 195, "lilas"], analytics: [298, 195, "lilas"] },
        links: [
          { from: "email", to: "pedidos", tone: "neutro" },
          { from: "estoque", to: "pedidos", tone: "neutro" },
          { from: "analytics", to: "pedidos", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "O pedido muda, e o serviço chama o update() de cada inscrito.",
        places: { pedidos: [180, 50, "verde"], email: [62, 195, "verde"], estoque: [180, 195, "verde"], analytics: [298, 195, "verde"] },
        links: [
          { from: "pedidos", to: "email", tone: "verde" },
          { from: "pedidos", to: "estoque", tone: "verde" },
          { from: "pedidos", to: "analytics", tone: "verde" },
        ],
      },
    ],
  },
  command: {
    title: "cada operação vira um objeto que pode ser desfeito",
    pieces: {
      historico: { label: "histórico", width: 170, height: 120, group: true },
      botao: { label: "Botão", width: 74 },
      duvida: { label: "desfazer?", width: 90 },
      servico: { label: "WalletCommandService", width: 168 },
      deposito: { label: "DepositCommand 50", width: 146 },
      saque: { label: "WithdrawCommand 20", width: 154 },
      cinquenta: { label: "saldo: 50", width: 90 },
      trinta: { label: "saldo: 30", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Command, o botão mexe direto no saldo.",
        places: { botao: [180, 50], cinquenta: [180, 190] },
        links: [
          { from: "botao", to: "cinquenta", tone: "neutro", label: "+ 50" },
        ],
      },
      {
        good: false,
        caption: "Sacou 20 por engano? Ninguém guardou o que foi feito.",
        places: { botao: [180, 50], trinta: [180, 190, "erro"], duvida: [295, 190, "erro"] },
        links: [
          { from: "botao", to: "trinta", tone: "erro", label: "- 20" },
        ],
      },
      {
        good: true,
        caption: "Com Command, cada operação vira um objeto e entra no histórico.",
        places: { servico: [180, 40], historico: [96, 165, "lilas"], deposito: [96, 150], saque: [96, 190, "verde"], trinta: [275, 165] },
        links: [
          { from: "servico", to: "historico", tone: "verde" },
          { from: "servico", to: "trinta", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "undo() tira o último comando da lista e devolve o valor.",
        places: { servico: [180, 40], historico: [96, 165], deposito: [96, 150], saque: [275, 120, "verde"], cinquenta: [275, 205, "verde"] },
        links: [
          { from: "servico", to: "saque", tone: "neutro" },
          { from: "saque", to: "cinquenta", tone: "verde", label: "undo()" },
        ],
      },
    ],
  },
  "template-method": {
    title: "a classe base fixa a ordem e as subclasses preenchem as lacunas",
    pieces: {
      csv: { label: "CsvExporter", width: 136, height: 200, group: true },
      pdf: { label: "PdfExporter", width: 136, height: 200, group: true },
      base: { label: "ReportExporter", width: 150, height: 200, group: true },
      filhaCsv: { label: "CsvExporter", width: 104 },
      filhaPdf: { label: "PdfExporter", width: 104 },
      csvFetchData: { label: "fetchData", width: 100 },
      csvTransform: { label: "transform", width: 100 },
      csvFormat: { label: "format", width: 100 },
      csvUpload: { label: "upload", width: 100 },
      pdfFetchData: { label: "fetchData", width: 100 },
      pdfTransform: { label: "transform", width: 100 },
      pdfFormat: { label: "format", width: 100 },
      pdfUpload: { label: "upload", width: 100 },
      baseFetchData: { label: "fetchData", width: 100 },
      baseTransform: { label: "transform", width: 100 },
      baseFormat: { label: "format", width: 100 },
      baseUpload: { label: "upload", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Template Method, cada exportador repete a sequência inteira.",
        places: { csv: [90, 125], pdf: [270, 125], csvFetchData: [90, 66], csvTransform: [90, 106], csvFormat: [90, 146], csvUpload: [90, 186], pdfFetchData: [270, 66], pdfTransform: [270, 106], pdfFormat: [270, 146], pdfUpload: [270, 186] },
      },
      {
        good: false,
        caption: "Um deles acaba trocando a ordem e envia antes de formatar.",
        places: { csv: [90, 125], pdf: [270, 125, "erro"], csvFetchData: [90, 66], csvTransform: [90, 106], csvFormat: [90, 146], csvUpload: [90, 186], pdfFetchData: [270, 66], pdfTransform: [270, 106], pdfFormat: [270, 186, "erro"], pdfUpload: [270, 146, "erro"] },
      },
      {
        good: true,
        caption: "A classe base fixa a ordem e deixa duas lacunas, em lilás.",
        places: { base: [180, 125], baseFetchData: [180, 66, "verde"], baseTransform: [180, 106, "lilas"], baseFormat: [180, 146, "lilas"], baseUpload: [180, 186, "verde"] },
      },
      {
        good: true,
        caption: "Cada subclasse só preenche as lacunas. A ordem continua a mesma.",
        places: { base: [92, 125], baseFetchData: [92, 66], baseTransform: [92, 106, "lilas"], baseFormat: [92, 146, "lilas"], baseUpload: [92, 186], filhaCsv: [290, 84, "verde"], filhaPdf: [290, 168, "verde"] },
        links: [
          { from: "filhaCsv", to: "base", tone: "verde" },
          { from: "filhaPdf", to: "base", tone: "verde" },
        ],
      },
    ],
  },
  state: {
    title: "a mesma chamada muda de efeito conforme o estado",
    pieces: {
      pay: { label: "pay()", width: 76 },
      ship: { label: "ship()", width: 76 },
      cancel: { label: "cancel()", width: 80 },
      switchPay: { label: "switch", width: 76 },
      switchShip: { label: "switch", width: 76 },
      switchCancel: { label: "switch", width: 80 },
      pedido: { label: "Order", width: 70 },
      criado: { label: "CreatedState", width: 106 },
      pago: { label: "PaidState", width: 86 },
      enviado: { label: "ShippedState", width: 106 },
      cancelado: { label: "CancelledState", width: 120 },
      recusado: { label: "recusado", width: 84 },
    },
    frames: [
      {
        good: false,
        caption: "Sem State, cada método repete o mesmo switch de status.",
        places: { pay: [62, 60], ship: [180, 60], cancel: [298, 60], switchPay: [62, 185], switchShip: [180, 185], switchCancel: [298, 185] },
        links: [
          { from: "pay", to: "switchPay", tone: "neutro" },
          { from: "ship", to: "switchShip", tone: "neutro" },
          { from: "cancel", to: "switchCancel", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Um status novo obriga a mexer em todos eles.",
        places: { pay: [62, 60], ship: [180, 60], cancel: [298, 60], switchPay: [62, 185, "erro"], switchShip: [180, 185, "erro"], switchCancel: [298, 185, "erro"] },
        links: [
          { from: "pay", to: "switchPay", tone: "erro" },
          { from: "ship", to: "switchShip", tone: "erro" },
          { from: "cancel", to: "switchCancel", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com State, o pedido delega ao estado atual. Pago, ele aceita cancelar.",
        places: { pedido: [170, 40], criado: [62, 128], pago: [170, 128, "verde"], enviado: [280, 128], cancelado: [170, 214, "verde"] },
        links: [
          { from: "pedido", to: "pago", tone: "verde", label: "cancel()" },
          { from: "pago", to: "cancelado", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Enviado, a mesma chamada é recusada. O Order não mudou.",
        places: { pedido: [280, 40], criado: [62, 128], pago: [170, 128], enviado: [280, 128, "lilas"], recusado: [280, 214, "erro"] },
        links: [
          { from: "pedido", to: "enviado", tone: "neutro", label: "cancel()" },
          { from: "enviado", to: "recusado", tone: "erro" },
        ],
      },
    ],
  },
  mediator: {
    title: "todos falam com a torre, e a torre avisa os outros",
    pieces: {
      az: { label: "AZ-101", width: 76 },
      br: { label: "BR-202", width: 76 },
      gol: { label: "GOL-404", width: 80 },
      novo: { label: "AV-505", width: 76 },
      torre: { label: "ControlTower", width: 116 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Mediator, cada avião fala direto com todos os outros.",
        places: { az: [62, 55], br: [298, 55], gol: [62, 200] },
        links: [
          { from: "az", to: "br", tone: "neutro" },
          { from: "az", to: "gol", tone: "neutro" },
          { from: "br", to: "gol", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Chegou mais um avião? Todos precisam conhecer o novo.",
        places: { az: [62, 55], br: [298, 55], gol: [62, 200], novo: [298, 200, "erro"] },
        links: [
          { from: "az", to: "br", tone: "neutro" },
          { from: "az", to: "gol", tone: "neutro" },
          { from: "br", to: "gol", tone: "neutro" },
          { from: "novo", to: "az", tone: "erro" },
          { from: "novo", to: "br", tone: "erro" },
          { from: "novo", to: "gol", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com Mediator, o AZ-101 fala só com a torre.",
        places: { az: [62, 55, "verde"], br: [298, 55], gol: [62, 200], novo: [298, 200], torre: [180, 128, "lilas"] },
        links: [
          { from: "az", to: "torre", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "A torre avisa os outros. Nenhum avião conhece os demais.",
        places: { az: [62, 55], br: [298, 55, "verde"], gol: [62, 200, "verde"], novo: [298, 200, "verde"], torre: [180, 128, "lilas"] },
        links: [
          { from: "torre", to: "br", tone: "verde" },
          { from: "torre", to: "gol", tone: "verde" },
          { from: "torre", to: "novo", tone: "verde" },
        ],
      },
    ],
  },
  "responsabilidade-unica": {
    title: "uma classe que faz tudo vira quatro serviços",
    pieces: {
      classe: { label: "UserService", width: 200, height: 206, group: true },
      userService: { label: "UserService", width: 160, height: 86, group: true },
      emailService: { label: "EmailService", width: 160, height: 86, group: true },
      reportService: { label: "ReportService", width: 160, height: 86, group: true },
      auditService: { label: "AuditService", width: 160, height: 86, group: true },
      usuario: { label: "Criar usuário", width: 136 },
      email: { label: "Enviar e-mail", width: 136 },
      relatorio: { label: "Gerar relatório", width: 136 },
      auditoria: { label: "Gravar auditoria", width: 136 },
    },
    frames: [
      { good: false, caption: "Uma classe só cuida de usuário, e-mail, relatório e auditoria.", places: { classe: [180, 118, "neutro"], ...together } },
      { good: false, caption: "Mudar o e-mail mexe na mesma classe de todo o resto.", places: { classe: [180, 118, "erro"], ...together, email: [180, 106, "erro"] } },
      { good: true, caption: "Cada tarefa vai para o próprio serviço.", places: split },
      {
        good: true,
        caption: "Agora mudar o e-mail só mexe no EmailService.",
        places: { ...split, userService: [94, 66], reportService: [94, 184], auditService: [266, 184], email: [266, 78, "verde"] },
      },
    ],
  },
  "aberto-fechado": {
    title: "um novo pagamento entra sem alterar o código que já existe",
    pieces: {
      funcao: { label: "calculate()", width: 180, height: 206, group: true },
      contrato: { label: "PaymentCalculator", width: 160, height: 38 },
      pix: { label: "Pix", width: 60 },
      cartao: { label: "Cartão", width: 84 },
      cripto: { label: "Cripto", width: 76 },
      boleto: { label: "Boleto", width: 76 },
    },
    frames: [
      { good: false, caption: "Cada forma de pagamento é um if dentro da mesma função.", places: { funcao: [180, 118], pix: [180, 66], cartao: [180, 106], cripto: [180, 146] } },
      { good: false, caption: "Chegou o boleto: é preciso mexer na função que já funcionava.", places: { funcao: [180, 118, "erro"], pix: [180, 66], cartao: [180, 106], cripto: [180, 146], boleto: [180, 186, "erro"] } },
      {
        good: true,
        caption: "Com Strategy, cada forma de pagamento implementa o mesmo contrato.",
        places: { contrato: [180, 60, "lilas"], pix: [42, 180], cartao: [127, 180], cripto: [220, 180] },
        links: ["pix", "cartao", "cripto"].map((from) => ({ from, to: "contrato", tone: "neutro" })),
      },
      {
        good: true,
        caption: "O boleto entra como mais uma implementação, e as outras não mudam.",
        places: { contrato: [180, 60, "lilas"], pix: [42, 180], cartao: [127, 180], cripto: [220, 180], boleto: [309, 180, "verde"] },
        links: [
          ...["pix", "cartao", "cripto"].map((from) => ({ from, to: "contrato", tone: "neutro" as const })),
          { from: "boleto", to: "contrato", tone: "verde" },
        ],
      },
    ],
  },
  "substituicao-de-liskov": {
    title: "trocar a implementação não pode quebrar quem usa o contrato",
    pieces: {
      promessa: { label: "PaymentGateway", width: 170, height: 96, group: true },
      sistema: { label: "Sistema", width: 78 },
      pagar: { label: "PaymentGateway", width: 130 },
      estornar: { label: "RefundablePaymentGateway", width: 200 },
      cartao: { label: "CardGateway", width: 124 },
      boleto: { label: "BoletoGateway", width: 124 },
    },
    frames: [
      {
        good: false,
        caption: "O contrato promete estorno. Com cartão, a chamada funciona.",
        places: { sistema: [50, 90], promessa: [260, 90], cartao: [260, 102, "verde"], boleto: [260, 200] },
        links: [{ from: "sistema", to: "promessa", tone: "verde", label: "refund()" }],
      },
      {
        good: false,
        caption: "Troque pelo boleto, que não cumpre a promessa, e o sistema quebra.",
        places: { sistema: [50, 90, "erro"], promessa: [260, 90, "erro"], boleto: [260, 102, "erro"], cartao: [260, 200] },
        links: [{ from: "sistema", to: "promessa", tone: "erro", label: "refund()" }],
      },
      {
        good: true,
        caption: "O contrato se divide: um só para pagar, outro para quem também estorna.",
        places: { pagar: [76, 125, "lilas"], estornar: [253, 125, "lilas"], boleto: [76, 212], cartao: [253, 212] },
        links: [
          { from: "boleto", to: "pagar", tone: "neutro" },
          { from: "cartao", to: "estornar", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Para estornar, o sistema pede o contrato que garante o estorno.",
        places: { sistema: [253, 38, "verde"], pagar: [76, 125], estornar: [253, 125, "verde"], boleto: [76, 212], cartao: [253, 212, "verde"] },
        links: [
          { from: "sistema", to: "estornar", tone: "verde" },
          { from: "boleto", to: "pagar", tone: "neutro" },
          { from: "cartao", to: "estornar", tone: "neutro" },
        ],
      },
    ],
  },
  "segregacao-de-interfaces": {
    title: "uma interface grande vira três contratos pequenos",
    pieces: {
      tudo: { label: "UserRepository", width: 164, height: 226, group: true },
      repositorio: { label: "UserRepository", width: 164, height: 142, group: true },
      exportador: { label: "UserExporter", width: 164, height: 66, group: true },
      notificador: { label: "UserNotifier", width: 164, height: 66, group: true },
      create: { label: "create()", width: 136, height: 28 },
      update: { label: "update()", width: 136, height: 28 },
      delete: { label: "delete()", width: 136, height: 28 },
      csv: { label: "exportToCsv()", width: 136, height: 28 },
      aviso: { label: "sendNotification()", width: 148, height: 28 },
      classe: { label: "Classe do banco", width: 126 },
    },
    frames: [
      {
        good: false,
        caption: "Um contrato só reúne usuários, CSV e notificação.",
        places: { tudo: [90, 125], ...methods, csv: [90, 166], aviso: [90, 202], classe: [285, 125] },
        links: [{ from: "classe", to: "tudo", tone: "neutro" }],
      },
      {
        good: false,
        caption: "A classe do banco é obrigada a implementar o que não usa.",
        places: { tudo: [90, 125, "erro"], ...methods, csv: [90, 166, "erro"], aviso: [90, 202, "erro"], classe: [285, 125, "erro"] },
        links: [{ from: "classe", to: "tudo", tone: "erro" }],
      },
      {
        good: true,
        caption: "Cada contrato passa a representar uma capacidade específica.",
        places: { repositorio: [90, 83, "verde"], ...methods, exportador: [266, 45, "verde"], csv: [266, 56], notificador: [266, 121, "verde"], aviso: [266, 132] },
      },
      {
        good: true,
        caption: "A classe do banco assina só o contrato que usa.",
        places: { repositorio: [90, 83, "verde"], ...methods, exportador: [266, 45], csv: [266, 56], notificador: [266, 121], aviso: [266, 132], classe: [90, 216, "verde"] },
        links: [{ from: "classe", to: "repositorio", tone: "verde" }],
      },
    ],
  },
  "inversao-de-dependencia": {
    title: "o serviço passa a depender do contrato, e não do banco",
    pieces: {
      servico: { label: "OrderService", width: 124, height: 38 },
      contrato: { label: "OrderRepository", width: 144, height: 38 },
      postgres: { label: "PostgreSQL", width: 98 },
      mongo: { label: "MongoDB", width: 90 },
    },
    frames: [
      { good: false, caption: "O serviço cria o repositório com new e fica preso ao PostgreSQL.", places: { servico: [180, 40], postgres: [180, 210] }, links: [{ from: "servico", to: "postgres", tone: "erro", label: "new" }] },
      {
        good: false,
        caption: "Para trocar de banco, é preciso alterar o próprio serviço.",
        places: { servico: [180, 40, "erro"], postgres: [90, 210], mongo: [270, 210] },
        links: [{ from: "servico", to: "mongo", tone: "erro" }],
      },
      {
        good: true,
        caption: "Entra um contrato no meio. O serviço conhece só o contrato, e o banco o cumpre.",
        places: { servico: [180, 40, "verde"], contrato: [180, 125, "lilas"], postgres: [180, 210] },
        links: [
          { from: "servico", to: "contrato", tone: "verde" },
          { from: "postgres", to: "contrato", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Trocar de banco muda só o módulo. O serviço nem percebe.",
        places: { servico: [180, 40, "verde"], contrato: [180, 125, "lilas"], mongo: [180, 210, "verde"], postgres: [66, 210] },
        links: [
          { from: "servico", to: "contrato", tone: "verde" },
          { from: "mongo", to: "contrato", tone: "verde" },
        ],
      },
    ],
  },
});

export type SceneId = keyof typeof scenes;
