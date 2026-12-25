import type { Frame, Scene } from "./scene";

/** Cenas das animações por passos. As coordenadas são o centro de cada peça em um palco de 360 × 250. */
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
        caption: "Com Observer, cada interessado é inscrito uma única vez, com subscribe().",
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
  mvc: {
    title: "uma requisição passa por Controller, Model e View",
    pieces: {
      antes: { label: "GET /users/42", width: 200, height: 200, group: true },
      entrada: { label: "ler a requisição", width: 144 },
      regras: { label: "aplicar regras", width: 144 },
      banco: { label: "consultar o banco", width: 144 },
      tela: { label: "montar a resposta", width: 144 },
      cliente: { label: "Cliente", width: 76 },
      controller: { label: "Controller", width: 96 },
      model: { label: "Model", width: 80 },
      view: { label: "View", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Sem MVC, uma única função cuida de tudo.",
        places: { antes: [180, 125], entrada: [180, 66], regras: [180, 106], banco: [180, 146], tela: [180, 186] },
      },
      {
        good: false,
        caption: "Mudar só a resposta obriga a mexer no código das regras.",
        places: { antes: [180, 125, "erro"], entrada: [180, 66], regras: [180, 106, "erro"], banco: [180, 146], tela: [180, 186, "erro"] },
      },
      {
        good: true,
        caption: "O Controller recebe o pedido e aciona o Model, que tem as regras e os dados.",
        places: { cliente: [55, 125], controller: [180, 50, "verde"], model: [300, 50, "verde"], view: [180, 200] },
        links: [
          { from: "cliente", to: "controller", tone: "verde" },
          { from: "controller", to: "model", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Com o resultado em mãos, a View monta a resposta que volta ao cliente.",
        places: { cliente: [55, 125, "verde"], controller: [180, 50], model: [300, 50], view: [180, 200, "verde"] },
        links: [
          { from: "model", to: "controller", tone: "neutro" },
          { from: "controller", to: "view", tone: "verde", label: "dados" },
          { from: "view", to: "cliente", tone: "verde" },
        ],
      },
    ],
  },
  hexagonal: {
    title: "o núcleo se liga às tecnologias por portas e adaptadores",
    pieces: {
      antes: { label: "Criar usuário", width: 200, height: 160, group: true },
      express: { label: "código do Express", width: 144 },
      regra: { label: "regra de negócio", width: 144 },
      mongoose: { label: "código do MongoDB", width: 144 },
      nucleo: { label: "Núcleo: regras de negócio", width: 220, height: 120, group: true },
      entrada: { label: "porta de entrada", width: 144 },
      saida: { label: "porta de saída", width: 144 },
      http: { label: "adaptador HTTP", width: 120 },
      cli: { label: "adaptador CLI", width: 112 },
      mongo: { label: "adaptador MongoDB", width: 144 },
      postgres: { label: "adaptador PostgreSQL", width: 164 },
    },
    frames: [
      {
        good: false,
        caption: "Sem fronteira, a regra fica misturada com o Express e o MongoDB.",
        places: { antes: [180, 125], express: [180, 90], regra: [180, 130], mongoose: [180, 170] },
      },
      {
        good: false,
        caption: "Trocar de banco obriga a mexer no código da regra.",
        places: { antes: [180, 125, "erro"], express: [180, 90], regra: [180, 130, "erro"], mongoose: [180, 170, "erro"] },
      },
      {
        good: true,
        caption: "O núcleo define as portas. HTTP, CLI e MongoDB se encaixam nelas por adaptadores.",
        places: { nucleo: [180, 125, "verde"], entrada: [180, 112], saida: [180, 152], http: [105, 26], cli: [259, 26], mongo: [180, 226] },
        links: [
          { from: "http", to: "nucleo", tone: "verde" },
          { from: "cli", to: "nucleo", tone: "verde" },
          { from: "saida", to: "mongo", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Trocar o MongoDB pelo PostgreSQL troca só o adaptador. O núcleo continua igual.",
        places: { nucleo: [180, 125], entrada: [180, 112], saida: [180, 152], http: [105, 26], cli: [259, 26], mongo: [80, 226], postgres: [264, 226, "verde"] },
        links: [
          { from: "http", to: "nucleo", tone: "neutro" },
          { from: "cli", to: "nucleo", tone: "neutro" },
          { from: "saida", to: "postgres", tone: "verde" },
        ],
      },
    ],
  },
  ddd: {
    title: "um modelo único vira três contextos que conversam por eventos",
    pieces: {
      antes: { label: "Usuário", width: 200, height: 160, group: true },
      login: { label: "login e senha", width: 144 },
      cartao: { label: "dados do cartão", width: 144 },
      endereco: { label: "endereço", width: 144 },
      acesso: { label: "Acesso", width: 150, height: 86, group: true },
      cobranca: { label: "Cobrança", width: 150, height: 86, group: true },
      entrega: { label: "Entrega", width: 150, height: 86, group: true },
      usuario: { label: "Usuário", width: 116 },
      pagador: { label: "Pagador", width: 116 },
      destinatario: { label: "Destinatário", width: 116 },
    },
    frames: [
      {
        good: false,
        caption: "Um modelo só tenta servir ao acesso, à cobrança e à entrega.",
        places: { antes: [180, 125], login: [180, 90], cartao: [180, 130], endereco: [180, 170] },
      },
      {
        good: false,
        caption: "Mudar a cobrança mexe na mesma classe que o login usa.",
        places: { antes: [180, 125, "erro"], login: [180, 90, "erro"], cartao: [180, 130, "erro"], endereco: [180, 170] },
      },
      {
        good: true,
        caption: "Cada contexto tem o próprio modelo, com o nome que aquela área usa.",
        places: {
          acesso: [180, 62, "verde"], usuario: [180, 74], cobranca: [88, 190, "verde"], pagador: [88, 202], entrega: [272, 190, "verde"], destinatario: [272, 202],
        },
      },
      {
        good: true,
        caption: "Quando um usuário é criado, um evento avisa os outros contextos.",
        places: {
          acesso: [180, 62], usuario: [180, 74, "verde"], cobranca: [88, 190], pagador: [88, 202], entrega: [272, 190], destinatario: [272, 202],
        },
        links: [
          { from: "acesso", to: "cobranca", tone: "verde" },
          { from: "acesso", to: "entrega", tone: "verde" },
        ],
      },
    ],
  },
  "leitura-de-arquivo": {
    title: "a leitura sai da Call Stack, e o callback volta pela fila",
    pieces: {
      pilha: { label: "Call Stack", width: 156, height: 210, group: true },
      libuv: { label: "libuv", width: 156, height: 90, group: true },
      fila: { label: "Fila", width: 156, height: 90, group: true },
      leitura: { label: "Ler o arquivo", width: 124 },
      outro: { label: "Outro pedido", width: 124 },
      callback: { label: "Seu callback", width: 124 },
    },
    frames: [
      {
        good: false,
        caption: "Com readFileSync, a leitura ocupa a Call Stack até o disco responder.",
        places: { pilha: [88, 125, "erro"], libuv: [272, 65], fila: [272, 185], leitura: [88, 90, "erro"] },
      },
      {
        good: false,
        caption: "Enquanto isso, o pedido de outra pessoa fica esperando.",
        places: { pilha: [88, 125, "erro"], libuv: [272, 65], fila: [272, 185], leitura: [88, 90, "erro"], outro: [272, 194, "erro"] },
      },
      {
        good: true,
        caption: "Com readFile, a leitura vai para a libuv, e a Call Stack atende o outro pedido.",
        places: { pilha: [88, 125, "verde"], libuv: [272, 65, "lilas"], fila: [272, 185], leitura: [272, 74, "lilas"], outro: [88, 90, "verde"] },
      },
      {
        good: true,
        caption: "Leitura pronta: o callback entra na fila, e o event loop o leva à Call Stack vazia.",
        places: { pilha: [88, 125, "verde"], libuv: [272, 65], fila: [272, 185, "verde"], callback: [88, 90, "verde"] },
        links: [
          { from: "libuv", to: "fila", tone: "verde" },
          { from: "fila", to: "pilha", tone: "verde" },
        ],
      },
    ],
  },
  "await-em-serie": {
    title: "duas buscas em série somam os tempos; juntas, não",
    pieces: {
      usuarios: { label: "getUsers: 2 s", width: 152 },
      produtos: { label: "getProducts: 2 s", width: 152 },
      quatro: { label: "Total: 4 s", width: 110 },
      dois: { label: "Total: 2 s", width: 110 },
    },
    frames: [
      {
        good: false,
        caption: "Em série: o primeiro await segura a função. A segunda busca nem começou.",
        places: { usuarios: [92, 70, "verde"] },
      },
      {
        good: false,
        caption: "Só depois começa a segunda. Os dois tempos se somam.",
        places: { usuarios: [92, 70], produtos: [260, 125, "erro"], quatro: [281, 195, "erro"] },
      },
      {
        good: true,
        caption: "Juntas: as duas buscas começam ao mesmo tempo.",
        places: { usuarios: [92, 70, "verde"], produtos: [92, 125, "verde"] },
      },
      {
        good: true,
        caption: "O Promise.all espera as duas. O total é o tempo da mais demorada.",
        places: { usuarios: [92, 70], produtos: [92, 125], dois: [113, 195, "verde"] },
      },
    ],
  },
  "intervalo-sobreposto": {
    title: "setInterval sobrepõe execuções; o setTimeout reagendado espera",
    pieces: {
      relogio: { label: "setInterval: 1 s", width: 140 },
      reagenda: { label: "setTimeout no fim", width: 146 },
      primeira: { label: "Execução 1", width: 104 },
      segunda: { label: "Execução 2", width: 104 },
      terceira: { label: "Execução 3", width: 104 },
    },
    frames: [
      {
        good: false,
        caption: "A tarefa leva 2 s, mas o setInterval dispara a cada 1 s.",
        places: { relogio: [180, 40, "lilas"], primeira: [80, 110, "verde"] },
        links: [{ from: "relogio", to: "primeira", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Ele não espera: novas execuções começam com a anterior em andamento.",
        places: { relogio: [180, 40, "erro"], primeira: [80, 110, "erro"], segunda: [180, 160, "erro"], terceira: [280, 210, "erro"] },
      },
      {
        good: true,
        caption: "Com o setTimeout reagendado, a primeira execução vai até o fim.",
        places: { reagenda: [180, 40, "lilas"], primeira: [70, 130, "verde"] },
      },
      {
        good: true,
        caption: "Só então a próxima é marcada. Nunca há duas ao mesmo tempo.",
        places: { reagenda: [180, 40, "lilas"], primeira: [70, 130], segunda: [290, 130, "verde"] },
        links: [
          { from: "primeira", to: "reagenda", tone: "neutro" },
          { from: "reagenda", to: "segunda", tone: "verde" },
        ],
      },
    ],
  },
  backpressure: {
    title: "a leitura do disco espera a rede lenta esvaziar o buffer",
    pieces: {
      disco: { label: "Disco: rápido", width: 114 },
      buffer: { label: "Memória", width: 108, height: 178, group: true },
      a: { label: "64 KB", width: 74 },
      b: { label: "64 KB", width: 74 },
      c: { label: "64 KB", width: 74 },
      rede: { label: "Rede: lenta", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem controle: o disco entrega mais rápido do que a rede envia.",
        places: { disco: [64, 40, "verde"], buffer: [180, 145], a: [180, 100], rede: [302, 210] },
        links: [{ from: "disco", to: "buffer", tone: "verde" }],
      },
      {
        good: false,
        caption: "Os pedaços se acumulam até estourar a memória.",
        places: { disco: [64, 40, "erro"], buffer: [180, 145, "erro"], a: [180, 100, "erro"], b: [180, 145, "erro"], c: [180, 190, "erro"], rede: [302, 210] },
        links: [{ from: "disco", to: "buffer", tone: "erro" }],
      },
      {
        good: true,
        caption: "Com backpressure: o buffer encheu, e a leitura entra em pausa.",
        places: { disco: [64, 40, "lilas"], buffer: [180, 145], a: [180, 145], rede: [302, 210, "verde"] },
        links: [{ from: "buffer", to: "rede", tone: "verde" }],
      },
      {
        good: true,
        caption: "Esvaziou: o evento drain avisa, e a leitura continua.",
        places: { disco: [64, 40, "verde"], buffer: [180, 145], b: [180, 100, "verde"], rede: [302, 210, "verde"] },
        links: [{ from: "disco", to: "buffer", tone: "verde" }],
      },
    ],
  },
  "um-processo-por-nucleo": {
    title: "um processo usa um núcleo; o cluster usa todos",
    pieces: {
      sozinho: { label: "Processo Node", width: 118 },
      primario: { label: "Primário", width: 90 },
      n1: { label: "Núcleo 1", width: 86 },
      n2: { label: "Núcleo 2", width: 86 },
      n3: { label: "Núcleo 3", width: 86 },
      w1: { label: "Worker 1", width: 86 },
      w2: { label: "Worker 2", width: 86 },
      w3: { label: "Worker 3", width: 86 },
    },
    frames: [
      {
        good: false,
        caption: "Um processo só: o seu JavaScript ocupa um núcleo.",
        places: { sozinho: [66, 50, "verde"], n1: [66, 200, "verde"], n2: [180, 200], n3: [294, 200] },
        links: [{ from: "sozinho", to: "n1", tone: "verde" }],
      },
      {
        good: false,
        caption: "Com mais carga, ele satura, e os outros continuam parados.",
        places: { sozinho: [66, 50, "erro"], n1: [66, 200, "erro"], n2: [180, 200], n3: [294, 200] },
        links: [{ from: "sozinho", to: "n1", tone: "erro" }],
      },
      {
        good: true,
        caption: "O cluster cria um worker para cada núcleo.",
        places: { primario: [180, 40, "lilas"], w1: [66, 120, "verde"], w2: [180, 120, "verde"], w3: [294, 120, "verde"], n1: [66, 200], n2: [180, 200], n3: [294, 200] },
        links: [
          { from: "primario", to: "w1", tone: "neutro" },
          { from: "primario", to: "w2", tone: "neutro" },
          { from: "primario", to: "w3", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "O primário distribui as conexões, e todos os núcleos trabalham.",
        places: { primario: [180, 40, "lilas"], w1: [66, 120, "verde"], w2: [180, 120, "verde"], w3: [294, 120, "verde"], n1: [66, 200, "verde"], n2: [180, 200, "verde"], n3: [294, 200, "verde"] },
        links: [
          { from: "w1", to: "n1", tone: "verde" },
          { from: "w2", to: "n2", tone: "verde" },
          { from: "w3", to: "n3", tone: "verde" },
        ],
      },
    ],
  },
  "calculo-fora-do-event-loop": {
    title: "o cálculo pesado sai do event loop e vai para uma worker thread",
    pieces: {
      loop: { label: "Event loop", width: 142, height: 170, group: true },
      worker: { label: "Worker thread", width: 142, height: 170, group: true },
      calculo: { label: "Cálculo", width: 90 },
      reqA: { label: "GET /a", width: 80 },
      reqB: { label: "GET /b", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Um cálculo pesado ocupa o event loop.",
        places: { loop: [90, 125], calculo: [90, 90, "erro"] },
      },
      {
        good: false,
        caption: "As outras requisições ficam paradas até ele terminar.",
        places: { loop: [90, 125, "erro"], calculo: [90, 90, "erro"], reqA: [270, 90, "erro"], reqB: [270, 150, "erro"] },
      },
      {
        good: true,
        caption: "Com uma worker thread, o cálculo roda ao lado.",
        places: { loop: [90, 125], worker: [270, 125, "lilas"], calculo: [270, 90, "lilas"] },
        links: [{ from: "loop", to: "worker", tone: "neutro" }],
      },
      {
        good: true,
        caption: "O event loop fica livre e atende todo mundo.",
        places: { loop: [90, 125, "verde"], worker: [270, 125, "lilas"], calculo: [270, 90, "lilas"], reqA: [90, 90, "verde"], reqB: [90, 150, "verde"] },
      },
    ],
  },
  "pedido-forjado": {
    title: "com SameSite, o navegador não envia o cookie em pedidos de outro site",
    pieces: {
      site: { label: "Outro site", width: 100 },
      navegador: { label: "Navegador", width: 100 },
      cookie: { label: "Cookie", width: 76 },
      servidor: { label: "Sua API", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "Você abre outro site, que envia um pedido para a sua API.",
        places: { site: [64, 60, "erro"], navegador: [180, 125], servidor: [300, 190] },
        links: [{ from: "site", to: "navegador", tone: "erro" }],
      },
      {
        good: false,
        caption: "O navegador junta o cookie sozinho. A API acha que foi você.",
        places: { site: [64, 60, "erro"], navegador: [180, 125, "erro"], cookie: [180, 190, "erro"], servidor: [300, 190, "erro"] },
        links: [{ from: "navegador", to: "servidor", tone: "erro" }],
      },
      {
        good: true,
        caption: "Com SameSite, o cookie não acompanha o pedido.",
        places: { site: [64, 60, "erro"], navegador: [180, 125, "lilas"], cookie: [64, 190, "verde"], servidor: [300, 190] },
        links: [{ from: "site", to: "navegador", tone: "erro" }],
      },
      {
        good: true,
        caption: "Sem cookie, a API não reconhece ninguém e recusa.",
        places: { site: [64, 60, "erro"], navegador: [180, 125, "lilas"], cookie: [64, 190, "verde"], servidor: [300, 190, "verde"] },
        links: [{ from: "servidor", to: "navegador", tone: "verde", label: "401" }],
      },
    ],
  },
  "props-descem-eventos-sobem": {
    title: "os dados descem por props, e o filho avisa o pai por uma função",
    pieces: {
      pai: { label: "Carrinho", width: 104 },
      filho: { label: "Botão", width: 104 },
      velho: { label: "qtd: 1", width: 76 },
      novo: { label: "qtd: 2", width: 76 },
    },
    frames: [
      {
        good: false,
        caption: "O pai guarda a quantidade e a passa por prop.",
        places: { pai: [110, 60], filho: [110, 190], velho: [250, 125] },
        links: [{ from: "pai", to: "filho", tone: "neutro", label: "prop" }],
      },
      {
        good: false,
        caption: "O filho tenta mudar a prop. O pai não fica sabendo.",
        places: { pai: [110, 60], filho: [110, 190, "erro"], velho: [250, 60], novo: [250, 190, "erro"] },
      },
      {
        good: true,
        caption: "O certo: o filho chama a função que o pai entregou.",
        places: { pai: [110, 60, "lilas"], filho: [110, 190, "verde"], velho: [250, 60] },
        links: [{ from: "filho", to: "pai", tone: "verde", label: "aoSomar" }],
      },
      {
        good: true,
        caption: "O pai muda o estado, e o valor novo desce.",
        places: { pai: [110, 60, "verde"], filho: [110, 190, "verde"], novo: [250, 125, "verde"] },
        links: [{ from: "pai", to: "filho", tone: "verde", label: "prop" }],
      },
    ],
  },
  "renderizar-nao-e-mudar-a-tela": {
    title: "o React renderiza, compara e só toca no que mudou",
    pieces: {
      componente: { label: "Componente", width: 110 },
      titulo: { label: "Título", width: 80 },
      total: { label: "Total: 1", width: 90 },
      totalNovo: { label: "Total: 2", width: 90 },
      tela: { label: "Tela", width: 130, height: 170, group: true },
    },
    frames: [
      {
        good: false,
        caption: "A tela mostra o resultado da última renderização.",
        places: { componente: [80, 60], tela: [270, 125], titulo: [270, 95], total: [270, 155] },
      },
      {
        good: false,
        caption: "O estado muda. A tela ainda mostra o valor antigo.",
        places: { componente: [80, 60, "lilas"], tela: [270, 125], titulo: [270, 95], total: [270, 155, "erro"] },
      },
      {
        good: true,
        caption: "O React chama o componente e compara os resultados.",
        places: { componente: [80, 60, "verde"], totalNovo: [80, 155, "verde"], tela: [270, 125], titulo: [270, 95], total: [270, 155] },
        links: [{ from: "componente", to: "totalNovo", tone: "verde" }],
      },
      {
        good: true,
        caption: "No commit, só o total é trocado. O título nem é tocado.",
        places: { componente: [80, 60], tela: [270, 125], titulo: [270, 95], totalNovo: [270, 155, "verde"] },
      },
    ],
  },
  "key-pelo-indice": {
    title: "com o índice como key, o que foi digitado troca de linha",
    pieces: {
      ana: { label: "Ana", width: 80 },
      bia: { label: "Bia", width: 80 },
      nova: { label: "Caio", width: 80 },
      texto: { label: "nota da Ana", width: 110 },
    },
    frames: [
      {
        good: false,
        caption: "A key é o índice. A nota foi escrita na linha da Ana.",
        places: { ana: [100, 60], bia: [100, 110], texto: [240, 60] },
      },
      {
        good: false,
        caption: "Caio entra no topo. A nota fica na linha 0, com ele.",
        places: { nova: [100, 60, "erro"], ana: [100, 110], bia: [100, 160], texto: [240, 60, "erro"] },
      },
      {
        good: true,
        caption: "Agora, a key é o id de cada pessoa.",
        places: { ana: [100, 60, "verde"], bia: [100, 110, "verde"], texto: [240, 60] },
      },
      {
        good: true,
        caption: "Caio entra no topo, e a nota desce junto com a Ana.",
        places: { nova: [100, 60, "lilas"], ana: [100, 110, "verde"], bia: [100, 160, "verde"], texto: [240, 110, "verde"] },
      },
    ],
  },
  "evento-sobe-pela-arvore": {
    title: "o clique sobe do botão até os elementos de fora",
    pieces: {
      cartao: { label: "Cartão: abrir", width: 260, height: 170, group: true },
      botao: { label: "Excluir", width: 90 },
      abriu: { label: "Abriu", width: 80 },
      excluiu: { label: "Excluiu", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "O cartão abre ao clicar. Dentro dele, há um botão.",
        places: { cartao: [180, 125], botao: [120, 125] },
      },
      {
        good: false,
        caption: "Clicar em Excluir também abre o cartão. O clique subiu.",
        places: { cartao: [180, 125, "erro"], botao: [120, 125, "erro"], excluiu: [250, 100], abriu: [250, 160, "erro"] },
      },
      {
        good: true,
        caption: "Com stopPropagation, o clique para no botão.",
        places: { cartao: [180, 125], botao: [120, 125, "verde"] },
      },
      {
        good: true,
        caption: "Só a exclusão acontece.",
        places: { cartao: [180, 125], botao: [120, 125, "verde"], excluiu: [250, 125, "verde"] },
      },
    ],
  },
  "render-prop-devolve-a-tela": {
    title: "um componente cuida da lógica, e quem usa decide o visual",
    pieces: {
      lista: { label: "Posição + lista", width: 140 },
      mapa: { label: "Posição + mapa", width: 140 },
      posicao: { label: "Posição", width: 90 },
      soLista: { label: "Lista", width: 90 },
      soMapa: { label: "Mapa", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "Um componente lê a posição e desenha uma lista.",
        places: { lista: [100, 125] },
      },
      {
        good: false,
        caption: "Para desenhar um mapa, a mesma lógica é copiada.",
        places: { lista: [100, 125, "erro"], mapa: [260, 125, "erro"] },
      },
      {
        good: true,
        caption: "A lógica fica em um só lugar e recebe uma função.",
        places: { posicao: [180, 60, "verde"] },
      },
      {
        good: true,
        caption: "Ele entrega a posição, e cada uso devolve a sua tela.",
        places: { posicao: [180, 60, "verde"], soLista: [90, 185, "lilas"], soMapa: [270, 185, "lilas"] },
        links: [{ from: "posicao", to: "soLista", tone: "verde" }, { from: "posicao", to: "soMapa", tone: "verde" }],
      },
    ],
  },
  "activity-guarda-o-rascunho": {
    title: "Activity esconde a aba sem perder o que foi digitado",
    pieces: {
      tela: { label: "Na tela", width: 150, height: 170, group: true },
      guardado: { label: "Escondido", width: 150, height: 170, group: true },
      rascunho: { label: "Rascunho", width: 100 },
      vazio: { label: "Vazio", width: 100 },
      fotos: { label: "Fotos", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Você escreve um rascunho e muda para a aba Fotos.",
        places: { tela: [94, 125], rascunho: [94, 125, "lilas"] },
      },
      {
        good: false,
        caption: "Com uma condição, a aba é destruída. Ao voltar, está vazia.",
        places: { tela: [94, 125, "erro"], vazio: [94, 125, "erro"] },
      },
      {
        good: true,
        caption: "Com Activity, a aba só fica escondida.",
        places: { tela: [94, 125], fotos: [94, 125], guardado: [266, 125], rascunho: [266, 125, "lilas"] },
      },
      {
        good: true,
        caption: "Ao voltar, o rascunho está lá.",
        places: { tela: [94, 125, "verde"], rascunho: [94, 125, "verde"], guardado: [266, 125], fotos: [266, 125] },
      },
    ],
  },
  "hooks-pela-ordem": {
    title: "o React entrega os estados pela ordem das chamadas",
    pieces: {
      h1: { label: "1º useState", width: 112 },
      h2: { label: "2º useState", width: 112 },
      nome: { label: "nome", width: 80 },
      idade: { label: "idade", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "O primeiro hook, dentro de um if, guarda o nome.",
        places: { h1: [100, 80], h2: [100, 170], nome: [264, 80], idade: [264, 170] },
        links: [{ from: "h1", to: "nome", tone: "neutro" }, { from: "h2", to: "idade", tone: "neutro" }],
      },
      {
        good: false,
        caption: "O if falha. O segundo hook recebe o valor do primeiro.",
        places: { h2: [100, 170, "erro"], nome: [264, 80, "erro"], idade: [264, 170] },
        links: [{ from: "h2", to: "nome", tone: "erro" }],
      },
      {
        good: true,
        caption: "No topo, os dois são chamados sempre.",
        places: { h1: [100, 80, "verde"], h2: [100, 170, "verde"] },
      },
      {
        good: true,
        caption: "A ordem não muda, e cada um recebe o seu valor.",
        places: { h1: [100, 80, "verde"], h2: [100, 170, "verde"], nome: [264, 80, "verde"], idade: [264, 170, "verde"] },
        links: [{ from: "h1", to: "nome", tone: "verde" }, { from: "h2", to: "idade", tone: "verde" }],
      },
    ],
  },
  "efeito-liga-e-desliga": {
    title: "a limpeza desliga a conexão antiga antes de ligar a nova",
    pieces: {
      sala: { label: "Componente", width: 110 },
      a: { label: "Sala A", width: 90 },
      b: { label: "Sala B", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "O efeito conecta o componente à sala A.",
        places: { sala: [90, 125], a: [270, 70] },
        links: [{ from: "sala", to: "a", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Sem limpeza, trocar de sala deixa as duas ligadas.",
        places: { sala: [90, 125, "erro"], a: [270, 70, "erro"], b: [270, 180] },
        links: [{ from: "sala", to: "a", tone: "erro" }, { from: "sala", to: "b", tone: "neutro" }],
      },
      {
        good: true,
        caption: "Com limpeza, o React primeiro desliga a sala A.",
        places: { sala: [90, 125, "lilas"], a: [270, 70] },
      },
      {
        good: true,
        caption: "Só então o efeito roda de novo e liga a sala B.",
        places: { sala: [90, 125, "verde"], b: [270, 180, "verde"] },
        links: [{ from: "sala", to: "b", tone: "verde" }],
      },
    ],
  },
  "rota-troca-so-o-miolo": {
    title: "o roteador troca só o conteúdo e mantém o resto da página",
    pieces: {
      pagina: { label: "Página", width: 200, height: 200, group: true },
      menu: { label: "Menu", width: 150 },
      inicio: { label: "Início", width: 150 },
      produtos: { label: "Produtos", width: 150 },
      branco: { label: "Recarregando", width: 150 },
    },
    frames: [
      {
        good: false,
        caption: "Um link comum leva da tela inicial para Produtos.",
        places: { pagina: [180, 125], menu: [180, 80], inicio: [180, 150] },
      },
      {
        good: false,
        caption: "O navegador joga tudo fora e baixa a página de novo.",
        places: { pagina: [180, 125, "erro"], branco: [180, 125, "erro"] },
      },
      {
        good: true,
        caption: "Com o Link do React Router, o menu continua no lugar.",
        places: { pagina: [180, 125], menu: [180, 80, "verde"], inicio: [180, 150] },
      },
      {
        good: true,
        caption: "Só o conteúdo muda, sem recarregar.",
        places: { pagina: [180, 125], menu: [180, 80, "verde"], produtos: [180, 150, "verde"] },
      },
    ],
  },
  "outlet-recebe-a-rota-filha": {
    title: "a rota filha aparece no espaço do Outlet",
    pieces: {
      layout: { label: "Produtos", width: 200, height: 200, group: true },
      lista: { label: "Lista", width: 150 },
      outlet: { label: "Outlet", width: 150 },
      detalhe: { label: "Produto 1", width: 110 },
      url: { label: "/produtos/1", width: 110 },
    },
    frames: [
      {
        good: false,
        caption: "O endereço muda para /produtos/1.",
        places: { url: [70, 40, "lilas"], layout: [246, 125], lista: [246, 80] },
      },
      {
        good: false,
        caption: "Sem Outlet, o pai não tem onde mostrar o detalhe.",
        places: { url: [70, 40, "erro"], layout: [246, 125, "erro"], lista: [246, 80], detalhe: [86, 190, "erro"] },
      },
      {
        good: true,
        caption: "O Outlet reserva o lugar da rota filha.",
        places: { url: [70, 40, "lilas"], layout: [246, 125], lista: [246, 80], outlet: [246, 160, "lilas"] },
      },
      {
        good: true,
        caption: "O detalhe entra ali, e a lista continua na tela.",
        places: { url: [70, 40, "verde"], layout: [246, 125], lista: [246, 80], detalhe: [246, 160, "verde"] },
      },
    ],
  },
  "loader-busca-antes-da-tela": {
    title: "o loader busca os dados antes de a tela aparecer",
    pieces: {
      clique: { label: "Clique", width: 80 },
      tela: { label: "Tela", width: 80 },
      vazio: { label: "Carregando", width: 110 },
      loader: { label: "Loader", width: 90 },
      dados: { label: "Dados", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Com um efeito, a tela aparece antes dos dados.",
        places: { clique: [60, 70], tela: [180, 70] },
        links: [{ from: "clique", to: "tela", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Ela mostra um carregando e só então começa a buscar.",
        places: { clique: [60, 70], tela: [180, 70, "erro"], vazio: [180, 180, "erro"], dados: [300, 180] },
        links: [{ from: "tela", to: "vazio", tone: "erro" }, { from: "vazio", to: "dados", tone: "erro" }],
      },
      {
        good: true,
        caption: "Com um loader, a busca começa já no clique.",
        places: { clique: [60, 70], loader: [180, 70, "verde"], dados: [180, 180, "verde"] },
        links: [{ from: "clique", to: "loader", tone: "verde" }, { from: "loader", to: "dados", tone: "verde" }],
      },
      {
        good: true,
        caption: "A tela nova aparece com os dados prontos.",
        places: { clique: [60, 70], loader: [180, 70], dados: [180, 180, "verde"], tela: [300, 180, "verde"] },
        links: [{ from: "dados", to: "tela", tone: "verde" }],
      },
    ],
  },
  "contexto-atravessa-a-arvore": {
    title: "o contexto leva o valor direto a quem precisa",
    pieces: {
      app: { label: "App", width: 80 },
      pagina: { label: "Página", width: 80 },
      topo: { label: "Topo", width: 80 },
      avatar: { label: "Avatar", width: 80 },
      provider: { label: "Provider", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "O usuário está na App. Só o Avatar precisa dele.",
        places: { app: [100, 30, "lilas"], pagina: [100, 94], topo: [100, 158], avatar: [100, 222, "lilas"] },
      },
      {
        good: false,
        caption: "Por props, Página e Topo repassam algo que não usam.",
        places: { app: [100, 30, "lilas"], pagina: [100, 94, "erro"], topo: [100, 158, "erro"], avatar: [100, 222, "lilas"] },
        links: [{ from: "app", to: "pagina", tone: "erro" }, { from: "pagina", to: "topo", tone: "erro" }, { from: "topo", to: "avatar", tone: "erro" }],
      },
      {
        good: true,
        caption: "Um provider guarda o valor acima de todos.",
        places: { app: [100, 30], provider: [270, 30, "verde"], pagina: [100, 94], topo: [100, 158], avatar: [100, 222] },
        links: [{ from: "app", to: "provider", tone: "verde" }],
      },
      {
        good: true,
        caption: "O Avatar lê direto. Os do meio nem ficam sabendo.",
        places: { app: [100, 30], provider: [270, 30, "verde"], pagina: [100, 94], topo: [100, 158], avatar: [100, 222, "verde"] },
        links: [{ from: "provider", to: "avatar", tone: "verde", label: "useContext" }],
      },
    ],
  },
  "redux-uma-volta-completa": {
    title: "toda mudança passa pelo mesmo caminho",
    pieces: {
      telaA: { label: "Tela A", width: 80 },
      telaB: { label: "Tela B", width: 80 },
      estado: { label: "Estado", width: 80 },
      action: { label: "Action", width: 80 },
      reducer: { label: "Reducer", width: 84 },
      store: { label: "Store", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Duas telas alteram o mesmo estado por conta própria.",
        places: { telaA: [80, 60], telaB: [280, 60], estado: [180, 190] },
        links: [{ from: "telaA", to: "estado", tone: "erro" }, { from: "telaB", to: "estado", tone: "erro" }],
      },
      {
        good: false,
        caption: "Um valor aparece errado. Qual das duas mudou?",
        places: { telaA: [80, 60, "erro"], telaB: [280, 60, "erro"], estado: [180, 190, "erro"] },
      },
      {
        good: true,
        caption: "Com Redux, a tela envia uma action, que vai ao reducer.",
        places: { telaA: [70, 60], action: [280, 60, "lilas"], reducer: [280, 190, "lilas"] },
        links: [{ from: "telaA", to: "action", tone: "verde" }, { from: "action", to: "reducer", tone: "verde" }],
      },
      {
        good: true,
        caption: "A store guarda o estado novo, e a tela se atualiza.",
        places: { telaA: [70, 60, "verde"], action: [280, 60], reducer: [280, 190], store: [70, 190, "verde"] },
        links: [{ from: "reducer", to: "store", tone: "verde" }, { from: "store", to: "telaA", tone: "verde" }],
      },
    ],
  },
  "middleware-no-caminho-da-action": {
    title: "o middleware fica entre o dispatch e o reducer",
    pieces: {
      telaA: { label: "Tela A", width: 80 },
      telaB: { label: "Tela B", width: 80 },
      logA: { label: "log", width: 60 },
      logB: { label: "log", width: 60 },
      middleware: { label: "Middleware", width: 110 },
      reducer: { label: "Reducer", width: 84 },
    },
    frames: [
      {
        good: false,
        caption: "Você quer registrar todas as actions.",
        places: { telaA: [60, 60], telaB: [60, 190], reducer: [300, 125] },
        links: [{ from: "telaA", to: "reducer", tone: "neutro" }, { from: "telaB", to: "reducer", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Repetir o registro em cada tela cansa e alguma escapa.",
        places: { telaA: [60, 60], logA: [160, 60, "erro"], telaB: [60, 190], logB: [160, 190, "erro"], reducer: [300, 125] },
        links: [{ from: "telaA", to: "logA", tone: "erro" }, { from: "telaB", to: "logB", tone: "erro" }],
      },
      {
        good: true,
        caption: "O middleware vê todas passarem, em um só lugar.",
        places: { telaA: [60, 60], telaB: [60, 190], middleware: [180, 125, "verde"], reducer: [300, 125] },
        links: [{ from: "telaA", to: "middleware", tone: "verde" }, { from: "telaB", to: "middleware", tone: "verde" }],
      },
      {
        good: true,
        caption: "Ele registra e chama next, que segue até o reducer.",
        places: { telaA: [60, 60], telaB: [60, 190], middleware: [180, 125, "verde"], reducer: [300, 125, "verde"] },
        links: [{ from: "middleware", to: "reducer", tone: "verde" }],
      },
    ],
  },
  "otimista-mostra-antes": {
    title: "a tela mostra o resultado esperado enquanto o servidor responde",
    pieces: {
      tela: { label: "Curtir", width: 90 },
      espera: { label: "Aguarde", width: 90 },
      curtido: { label: "Curtido", width: 90 },
      servidor: { label: "Servidor", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "A pessoa toca em Curtir.",
        places: { tela: [80, 125], servidor: [280, 125] },
        links: [{ from: "tela", to: "servidor", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Nada muda até o servidor responder. Parece travado.",
        places: { espera: [80, 125, "erro"], servidor: [280, 125] },
      },
      {
        good: true,
        caption: "Com useOptimistic, o toque aparece na hora.",
        places: { curtido: [80, 125, "lilas"], servidor: [280, 125] },
        links: [{ from: "curtido", to: "servidor", tone: "neutro" }],
      },
      {
        good: true,
        caption: "O servidor confirma. Se falhasse, voltaria a Curtir.",
        places: { curtido: [80, 125, "verde"], servidor: [280, 125, "verde"] },
        links: [{ from: "servidor", to: "curtido", tone: "verde" }],
      },
    ],
  },
  "query-mostra-o-antigo-e-busca": {
    title: "o cache responde na hora e se atualiza em segundo plano",
    pieces: {
      tela: { label: "Tela", width: 80 },
      espera: { label: "Carregando", width: 110 },
      cache: { label: "Cache", width: 80 },
      servidor: { label: "Servidor", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "A pessoa volta para uma lista que já tinha visto.",
        places: { tela: [70, 60], servidor: [290, 60] },
        links: [{ from: "tela", to: "servidor", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Sem cache, ela espera tudo outra vez.",
        places: { espera: [70, 60, "erro"], servidor: [290, 60] },
      },
      {
        good: true,
        caption: "Com cache, a lista guardada aparece na hora.",
        places: { tela: [70, 60, "verde"], cache: [180, 180, "verde"], servidor: [290, 60] },
        links: [{ from: "cache", to: "tela", tone: "verde" }],
      },
      {
        good: true,
        caption: "Enquanto isso, o cache busca a versão nova.",
        places: { tela: [70, 60, "verde"], cache: [180, 180, "lilas"], servidor: [290, 60, "verde"] },
        links: [{ from: "servidor", to: "cache", tone: "verde" }],
      },
    ],
  },
  "suspense-segura-o-lugar": {
    title: "o Suspense deixa cada parte aparecer no seu tempo",
    pieces: {
      pagina: { label: "Página", width: 220, height: 200, group: true },
      artigo: { label: "Artigo", width: 150 },
      espera: { label: "Carregando", width: 150 },
      comentarios: { label: "Comentários", width: 150 },
    },
    frames: [
      {
        good: false,
        caption: "O artigo está pronto. Os comentários demoram.",
        places: { pagina: [180, 125], espera: [180, 125, "erro"] },
      },
      {
        good: false,
        caption: "Com um só carregando, a parte lenta segura tudo.",
        places: { pagina: [180, 125, "erro"], espera: [180, 125, "erro"] },
      },
      {
        good: true,
        caption: "Um Suspense em volta dos comentários libera o artigo.",
        places: { pagina: [180, 125], artigo: [180, 85, "verde"], espera: [180, 165, "lilas"] },
      },
      {
        good: true,
        caption: "Quando a Promise termina, os comentários entram.",
        places: { pagina: [180, 125], artigo: [180, 85, "verde"], comentarios: [180, 165, "verde"] },
      },
    ],
  },
  "links-simbolicos-e-hard": {
    title: "hard link é outro nome, link simbólico é um atalho",
    pieces: { original: { label: "original", width: 76 }, hard: { label: "hard", width: 60 }, simbolico: { label: "simbolico", width: 86 }, inode: { label: "inode 12 (dados)", width: 134 } },
    frames: [
      { good: false, caption: "O nome original aponta para o inode, onde estão os dados.", places: { original: [70, 125], inode: [270, 125] }, links: [{ from: "original", to: "inode", tone: "neutro" }] },
      { good: false, caption: "ln cria outro nome para o mesmo inode. ln -s cria um atalho para o nome.", places: { original: [70, 125], inode: [270, 125], hard: [270, 50], simbolico: [70, 205] }, links: [{ from: "original", to: "inode", tone: "neutro" }, { from: "hard", to: "inode", tone: "verde" }, { from: "simbolico", to: "original", tone: "lilas" }] },
      { good: true, caption: "O original é apagado, mas ainda existe um nome ligado ao inode.", places: { original: [70, 125, "erro"], inode: [270, 125, "verde"], hard: [270, 50, "verde"], simbolico: [70, 205, "lilas"] }, links: [{ from: "hard", to: "inode", tone: "verde" }, { from: "simbolico", to: "original", tone: "erro" }] },
      { good: true, caption: "O hard link abre os dados. O atalho ficou quebrado.", places: { inode: [270, 125, "verde"], hard: [270, 50, "verde"], simbolico: [70, 205, "erro"] }, links: [{ from: "hard", to: "inode", tone: "verde" }] },
    ],
  },
  "pipe-entre-comandos": {
    title: "a saída de um comando vira a entrada do próximo",
    pieces: { journal: { label: "journalctl", width: 90 }, grep: { label: "grep", width: 60 }, tail: { label: "tail", width: 60 }, tela: { label: "Tela", width: 60 }, arquivo: { label: "arquivo temporário", width: 150 } },
    frames: [
      { good: false, caption: "Sem pipe, cada passo grava um arquivo para o próximo ler.", places: { journal: [60, 50], arquivo: [250, 50], grep: [60, 190] }, links: [{ from: "journal", to: "arquivo", tone: "neutro" }, { from: "arquivo", to: "grep", tone: "neutro" }] },
      { good: false, caption: "Os arquivos se acumulam, e cada etapa espera a anterior terminar.", places: { journal: [60, 50], arquivo: [250, 50, "erro"], grep: [60, 190], tail: [250, 190] }, links: [{ from: "journal", to: "arquivo", tone: "erro" }, { from: "arquivo", to: "grep", tone: "erro" }, { from: "grep", to: "tail", tone: "neutro" }] },
      { good: true, caption: "Com o pipe, a saída de um já é a entrada do outro.", places: { journal: [60, 125, "verde"], grep: [170, 125, "verde"], tail: [280, 125, "verde"] }, links: [{ from: "journal", to: "grep", tone: "verde" }, { from: "grep", to: "tail", tone: "verde" }] },
      { good: true, caption: "Todos rodam ao mesmo tempo, e só o resultado chega à tela.", places: { journal: [60, 125, "verde"], grep: [170, 125, "verde"], tail: [280, 125, "verde"], tela: [280, 210, "lilas"] }, links: [{ from: "journal", to: "grep", tone: "verde" }, { from: "grep", to: "tail", tone: "verde" }, { from: "tail", to: "tela", tone: "lilas" }] },
    ],
  },
  "permissao-em-numeros": {
    title: "de 777 para 640",
    pieces: { arquivo: { label: "config.env", width: 90 }, dono: { label: "dono", width: 60 }, grupo: { label: "grupo", width: 60 }, outros: { label: "outros", width: 64 }, seteDono: { label: "7 = rwx", width: 70 }, seteGrupo: { label: "7 = rwx", width: 70 }, seteOutros: { label: "7 = rwx", width: 70 }, seis: { label: "6 = rw-", width: 70 }, quatro: { label: "4 = r--", width: 70 }, zero: { label: "0 = ---", width: 70 } },
    frames: [
      { good: false, caption: "chmod 777: dono, grupo e outros leem, alteram e executam.", places: { arquivo: [180, 40], dono: [70, 125], grupo: [180, 125], outros: [290, 125], seteDono: [70, 200], seteGrupo: [180, 200], seteOutros: [290, 200, "erro"] }, links: [{ from: "dono", to: "seteDono", tone: "neutro" }, { from: "grupo", to: "seteGrupo", tone: "neutro" }, { from: "outros", to: "seteOutros", tone: "erro" }] },
      { good: false, caption: "Qualquer programa da máquina consegue trocar a senha que está no arquivo.", places: { arquivo: [180, 40, "erro"], dono: [70, 125], grupo: [180, 125], outros: [290, 125, "erro"], seteDono: [70, 200], seteGrupo: [180, 200], seteOutros: [290, 200, "erro"] }, links: [{ from: "outros", to: "arquivo", tone: "erro" }] },
      { good: true, caption: "chmod 640: o dono lê e escreve, porque 4 + 2 = 6.", places: { arquivo: [180, 40, "verde"], dono: [70, 125, "verde"], grupo: [180, 125], outros: [290, 125], seis: [70, 200, "verde"] }, links: [{ from: "dono", to: "seis", tone: "verde" }, { from: "dono", to: "arquivo", tone: "verde" }] },
      { good: true, caption: "O grupo só lê, com 4. Os outros ficam sem acesso, com 0.", places: { arquivo: [180, 40, "verde"], dono: [70, 125, "verde"], grupo: [180, 125, "lilas"], outros: [290, 125], seis: [70, 200, "verde"], quatro: [180, 200, "lilas"], zero: [290, 200] }, links: [{ from: "dono", to: "seis", tone: "verde" }, { from: "grupo", to: "quatro", tone: "lilas" }, { from: "outros", to: "zero", tone: "neutro" }, { from: "dono", to: "arquivo", tone: "verde" }, { from: "grupo", to: "arquivo", tone: "lilas" }] },
    ],
  },
  "sigterm-e-sigkill": {
    title: "SIGTERM pede, SIGKILL corta",
    pieces: { voce: { label: "Você", width: 60 }, app: { label: "Aplicação", width: 88 }, requisicao: { label: "requisição", width: 90 }, codigo: { label: "código 0", width: 78 } },
    frames: [
      { good: false, caption: "kill -9 encerra na hora, sem avisar a aplicação.", places: { voce: [60, 60], app: [260, 60], requisicao: [260, 190] }, links: [{ from: "voce", to: "app", tone: "erro", label: "SIGKILL" }, { from: "requisicao", to: "app", tone: "neutro" }] },
      { good: false, caption: "A requisição que estava em andamento é cortada no meio.", places: { voce: [60, 60], app: [260, 60, "erro"], requisicao: [260, 190, "erro"] } },
      { good: true, caption: "Com SIGTERM, a aplicação para de aceitar novas e termina a atual.", places: { voce: [60, 60], app: [260, 60, "lilas"], requisicao: [260, 190, "verde"] }, links: [{ from: "voce", to: "app", tone: "verde", label: "SIGTERM" }, { from: "app", to: "requisicao", tone: "verde" }] },
      { good: true, caption: "Terminou o que faltava, então ela mesma encerra com sucesso.", places: { voce: [60, 60], app: [260, 60, "verde"], codigo: [260, 190, "verde"] }, links: [{ from: "app", to: "codigo", tone: "verde" }] },
    ],
  },
  "systemd-reinicia-servico": {
    title: "quem traz a API de volta quando ela cai",
    pieces: { terminal: { label: "Seu terminal", width: 108 }, systemd: { label: "systemd", width: 74 }, api: { label: "minha-api", width: 88 }, usuario: { label: "Usuário", width: 72 } },
    frames: [
      { good: false, caption: "Iniciada à mão, a API depende do seu terminal.", places: { terminal: [80, 45], api: [180, 125], usuario: [290, 205] }, links: [{ from: "terminal", to: "api", tone: "neutro" }, { from: "usuario", to: "api", tone: "neutro" }] },
      { good: false, caption: "O terminal fecha ou a API cai, e ninguém a traz de volta.", places: { terminal: [80, 45, "erro"], api: [180, 125, "erro"], usuario: [290, 205] }, links: [{ from: "usuario", to: "api", tone: "erro" }] },
      { good: true, caption: "Como serviço, o systemd vigia o processo e percebe a queda.", places: { systemd: [80, 45, "lilas"], api: [180, 125, "erro"], usuario: [290, 205] }, links: [{ from: "systemd", to: "api", tone: "lilas" }] },
      { good: true, caption: "Ele reinicia a API sozinho, e também a inicia junto com a máquina.", places: { systemd: [80, 45, "lilas"], api: [180, 125, "verde"], usuario: [290, 205, "verde"] }, links: [{ from: "systemd", to: "api", tone: "lilas" }, { from: "usuario", to: "api", tone: "verde" }] },
    ],
  },
  "caminho-do-dns": {
    title: "do nome até o IP",
    pieces: { app: { label: "Aplicação", width: 88 }, hosts: { label: "/etc/hosts", width: 92 }, cache: { label: "systemd-resolved", width: 138 }, dns: { label: "Servidor DNS", width: 108 }, ip: { label: "IP", width: 48 } },
    frames: [
      { good: false, caption: "A aplicação só tem o nome, e a conexão precisa de um IP.", places: { app: [80, 45], ip: [280, 45, "erro"] } },
      { good: false, caption: "O /etc/hosts é consultado primeiro. O nome não está lá.", places: { app: [80, 45], hosts: [80, 125, "erro"], ip: [280, 45, "erro"] }, links: [{ from: "app", to: "hosts", tone: "neutro" }] },
      { good: true, caption: "O serviço local olha o cache e, se preciso, pergunta ao servidor DNS.", places: { app: [80, 45], hosts: [80, 125], cache: [80, 205, "lilas"], dns: [280, 205, "lilas"] }, links: [{ from: "app", to: "hosts", tone: "neutro" }, { from: "hosts", to: "cache", tone: "lilas" }, { from: "cache", to: "dns", tone: "lilas" }] },
      { good: true, caption: "O IP volta, fica em cache pelo tempo do TTL, e a conexão começa.", places: { app: [80, 45, "verde"], hosts: [80, 125], cache: [80, 205, "lilas"], dns: [280, 205, "lilas"], ip: [280, 45, "verde"] }, links: [{ from: "dns", to: "ip", tone: "verde" }, { from: "ip", to: "app", tone: "verde" }] },
    ],
  },
  "chave-ssh": {
    title: "a chave privada nunca sai do seu computador",
    pieces: { notebook: { label: "Seu notebook", width: 108 }, servidor: { label: "Servidor", width: 78 }, senha: { label: "senha", width: 56 }, robo: { label: "Robô", width: 56 }, privada: { label: "chave privada", width: 114 }, publica: { label: "chave pública", width: 114 } },
    frames: [
      { good: false, caption: "Com senha, ela é enviada ao servidor em cada login.", places: { notebook: [70, 60], senha: [185, 60], servidor: [290, 60] }, links: [{ from: "notebook", to: "senha", tone: "neutro" }, { from: "senha", to: "servidor", tone: "neutro" }] },
      { good: false, caption: "E qualquer robô da internet pode ficar tentando adivinhar.", places: { notebook: [70, 60], robo: [180, 190, "erro"], servidor: [290, 60, "erro"] }, links: [{ from: "robo", to: "servidor", tone: "erro" }] },
      { good: true, caption: "Com chave, o servidor guarda só a parte pública e envia um desafio.", places: { notebook: [70, 60], servidor: [290, 60], privada: [70, 190, "verde"], publica: [290, 190, "lilas"] }, links: [{ from: "servidor", to: "notebook", tone: "lilas", label: "desafio" }, { from: "privada", to: "notebook", tone: "neutro" }, { from: "publica", to: "servidor", tone: "neutro" }] },
      { good: true, caption: "O notebook assina com a privada, e o servidor confere com a pública.", places: { notebook: [70, 60, "verde"], servidor: [290, 60, "verde"], privada: [70, 190, "verde"], publica: [290, 190, "lilas"] }, links: [{ from: "notebook", to: "servidor", tone: "verde", label: "assinatura" }, { from: "privada", to: "notebook", tone: "verde" }, { from: "publica", to: "servidor", tone: "lilas" }] },
    ],
  },
  "tunel-ssh": {
    title: "acessar o banco sem abri-lo para a internet",
    pieces: { notebook: { label: "Seu notebook", width: 108 }, internet: { label: "Internet", width: 78 }, bastion: { label: "bastion", width: 70 }, banco: { label: "Banco privado", width: 114 }, porta: { label: "localhost:5433", width: 122 } },
    frames: [
      { good: false, caption: "O banco só aceita conexões da rede interna.", places: { notebook: [80, 60], banco: [280, 190] }, links: [{ from: "notebook", to: "banco", tone: "erro" }] },
      { good: false, caption: "Abrir a porta dele deixaria qualquer um tentar entrar.", places: { notebook: [80, 60], internet: [280, 60, "erro"], banco: [280, 190, "erro"] }, links: [{ from: "internet", to: "banco", tone: "erro" }, { from: "notebook", to: "banco", tone: "neutro" }] },
      { good: true, caption: "O SSH já chega ao bastion, que enxerga o banco.", places: { notebook: [80, 60], bastion: [280, 60, "lilas"], banco: [280, 190] }, links: [{ from: "notebook", to: "bastion", tone: "lilas", label: "SSH" }, { from: "bastion", to: "banco", tone: "neutro" }] },
      { good: true, caption: "A porta 5433 do notebook entra no túnel e sai no banco.", places: { notebook: [80, 60, "verde"], porta: [80, 190, "verde"], bastion: [280, 60, "lilas"], banco: [280, 190, "verde"] }, links: [{ from: "porta", to: "notebook", tone: "verde" }, { from: "notebook", to: "bastion", tone: "verde", label: "SSH" }, { from: "bastion", to: "banco", tone: "verde" }] },
    ],
  },
  "namespace-de-processos": {
    title: "o mesmo processo, visto de dentro e de fora",
    pieces: { systemd: { label: "systemd: PID 1", width: 122 }, postgres: { label: "postgres: 700", width: 114 }, app: { label: "app: 812", width: 78 }, caixa: { label: "Namespace", width: 150, height: 130, group: true }, dentro: { label: "app: PID 1", width: 92 } },
    frames: [
      { good: false, caption: "Sem namespace, a aplicação enxerga todos os processos da máquina.", places: { systemd: [80, 45], postgres: [80, 125], app: [270, 125] }, links: [{ from: "app", to: "systemd", tone: "neutro" }, { from: "app", to: "postgres", tone: "neutro" }] },
      { good: false, caption: "Se for invadida, ela já sabe quem são os vizinhos.", places: { systemd: [80, 45], postgres: [80, 125, "erro"], app: [270, 125, "erro"] }, links: [{ from: "app", to: "systemd", tone: "erro" }, { from: "app", to: "postgres", tone: "erro" }] },
      { good: true, caption: "Em um namespace de PID, ela vê só o que está dentro dele.", places: { systemd: [80, 45], postgres: [80, 125], caixa: [270, 125], dentro: [270, 135, "verde"] } },
      { good: true, caption: "Para ela, o PID é 1. Para o host, o mesmo processo é o 812.", places: { systemd: [80, 45], postgres: [80, 125], app: [80, 205, "lilas"], caixa: [270, 125], dentro: [270, 135, "verde"] }, links: [{ from: "app", to: "dentro", tone: "lilas" }] },
    ],
  },
  "load-average-e-nucleos": {
    title: "load average em uma máquina de 2 núcleos",
    pieces: { nucleo1: { label: "núcleo 1", width: 78 }, nucleo2: { label: "núcleo 2", width: 78 }, tarefa1: { label: "tarefa", width: 62 }, tarefa2: { label: "tarefa", width: 62 }, tarefa3: { label: "tarefa", width: 62 }, tarefa4: { label: "tarefa", width: 62 }, disco: { label: "disco", width: 56 } },
    frames: [
      { good: false, caption: "Load 4: duas tarefas rodam e outras duas querem a CPU.", places: { nucleo1: [290, 70], nucleo2: [290, 170], tarefa1: [175, 70, "lilas"], tarefa2: [175, 170, "lilas"], tarefa3: [60, 70], tarefa4: [60, 170] }, links: [{ from: "tarefa1", to: "nucleo1", tone: "lilas" }, { from: "tarefa2", to: "nucleo2", tone: "lilas" }] },
      { good: false, caption: "O load passa do número de núcleos. Há fila, e tudo fica mais lento.", places: { nucleo1: [290, 70, "erro"], nucleo2: [290, 170, "erro"], tarefa1: [175, 70, "lilas"], tarefa2: [175, 170, "lilas"], tarefa3: [60, 70, "erro"], tarefa4: [60, 170, "erro"] }, links: [{ from: "tarefa1", to: "nucleo1", tone: "lilas" }, { from: "tarefa2", to: "nucleo2", tone: "lilas" }, { from: "tarefa3", to: "tarefa1", tone: "erro" }, { from: "tarefa4", to: "tarefa2", tone: "erro" }] },
      { good: true, caption: "Load 2: os núcleos estão ocupados, mas ninguém espera.", places: { nucleo1: [290, 70, "verde"], nucleo2: [290, 170, "verde"], tarefa1: [175, 70, "verde"], tarefa2: [175, 170, "verde"] }, links: [{ from: "tarefa1", to: "nucleo1", tone: "verde" }, { from: "tarefa2", to: "nucleo2", tone: "verde" }] },
      { good: true, caption: "Load 2 com a CPU livre: as tarefas esperam o disco, e isso também conta.", places: { nucleo1: [290, 70], nucleo2: [290, 170], tarefa3: [60, 70, "lilas"], tarefa4: [60, 170, "lilas"], disco: [175, 120, "lilas"] }, links: [{ from: "tarefa3", to: "disco", tone: "lilas" }, { from: "tarefa4", to: "disco", tone: "lilas" }] },
    ],
  },
  "chamada-de-sistema": {
    title: "o kernel fica entre o programa e o hardware",
    pieces: { app: { label: "Aplicação", width: 88 }, outro: { label: "Outro programa", width: 122 }, kernel: { label: "Kernel", width: 64 }, ssd: { label: "SSD", width: 50 } },
    frames: [
      { good: false, caption: "Sem uma fronteira, cada programa mexeria direto no disco.", places: { app: [80, 45], outro: [270, 45], ssd: [180, 205] }, links: [{ from: "app", to: "ssd", tone: "neutro" }, { from: "outro", to: "ssd", tone: "neutro" }] },
      { good: false, caption: "Um defeito em um deles estragaria os dados do outro.", places: { app: [80, 45, "erro"], outro: [270, 45, "erro"], ssd: [180, 205, "erro"] }, links: [{ from: "app", to: "ssd", tone: "erro" }, { from: "outro", to: "ssd", tone: "erro" }] },
      { good: true, caption: "Com o kernel no meio, o programa precisa pedir. É a chamada de sistema.", places: { app: [80, 45, "verde"], outro: [270, 45], kernel: [180, 125, "lilas"], ssd: [180, 205] }, links: [{ from: "app", to: "kernel", tone: "verde" }] },
      { good: true, caption: "O kernel confere a permissão, lê o disco e devolve os dados.", places: { app: [80, 45, "verde"], outro: [270, 45], kernel: [180, 125, "lilas"], ssd: [180, 205, "verde"] }, links: [{ from: "ssd", to: "kernel", tone: "lilas" }, { from: "kernel", to: "app", tone: "verde" }] },
    ],
  },
  "fork-e-exec": {
    title: "o que acontece quando você digita ls",
    pieces: { bash: { label: "bash: PID 100", width: 116 }, filho: { label: "bash: PID 101", width: 116 }, ls: { label: "ls: PID 101", width: 100 }, codigo: { label: "código 0", width: 78 } },
    frames: [
      { good: false, caption: "O bash é um processo. Se ele mesmo virasse o ls, você perderia o shell.", places: { bash: [80, 60, "erro"] } },
      { good: false, caption: "fork: nasce um filho, que ainda é uma cópia do bash.", places: { bash: [80, 60], filho: [270, 60, "lilas"] }, links: [{ from: "bash", to: "filho", tone: "lilas", label: "fork" }] },
      { good: true, caption: "exec: o filho troca de programa e vira o ls, com o mesmo PID.", places: { bash: [80, 60], ls: [270, 60, "verde"] }, links: [{ from: "bash", to: "ls", tone: "verde", label: "exec" }] },
      { good: true, caption: "wait: o ls termina, e o bash lê o código e devolve o prompt.", places: { bash: [80, 60, "verde"], ls: [270, 60], codigo: [180, 190, "verde"] }, links: [{ from: "ls", to: "codigo", tone: "verde" }, { from: "codigo", to: "bash", tone: "verde" }] },
    ],
  },
  "memoria-virtual-paginas": {
    title: "cada processo com os próprios endereços",
    pieces: { processoA: { label: "Processo A", width: 92 }, processoB: { label: "Processo B", width: 92 }, tabela: { label: "Tabela de páginas", width: 142 }, ram: { label: "RAM", width: 54 }, disco: { label: "disco", width: 56 } },
    frames: [
      { good: false, caption: "Sem memória virtual, os dois usariam os mesmos endereços da RAM.", places: { processoA: [80, 45], processoB: [280, 45], ram: [180, 205] }, links: [{ from: "processoA", to: "ram", tone: "neutro" }, { from: "processoB", to: "ram", tone: "neutro" }] },
      { good: false, caption: "Um escreveria por cima dos dados do outro.", places: { processoA: [80, 45, "erro"], processoB: [280, 45, "erro"], ram: [180, 205, "erro"] }, links: [{ from: "processoA", to: "ram", tone: "erro" }, { from: "processoB", to: "ram", tone: "erro" }] },
      { good: true, caption: "O kernel traduz: o mesmo endereço virtual leva a lugares diferentes.", places: { processoA: [80, 45, "verde"], processoB: [280, 45, "verde"], tabela: [180, 125, "lilas"], ram: [110, 205, "verde"] }, links: [{ from: "processoA", to: "tabela", tone: "verde" }, { from: "processoB", to: "tabela", tone: "verde" }, { from: "tabela", to: "ram", tone: "lilas" }] },
      { good: true, caption: "Se a página não está na RAM, ele a busca no disco. É o page fault.", places: { processoA: [80, 45, "verde"], processoB: [280, 45, "verde"], tabela: [180, 125, "lilas"], ram: [110, 205, "verde"], disco: [250, 205, "lilas"] }, links: [{ from: "tabela", to: "disco", tone: "lilas" }, { from: "disco", to: "ram", tone: "lilas" }] },
    ],
  },
  "diagnostico-por-camadas": {
    title: "de dentro para fora, até achar a camada que falha",
    pieces: { usuario: { label: "Usuário", width: 70 }, nginx: { label: "nginx", width: 56 }, porta: { label: "porta 3000", width: 90 }, processo: { label: "processo", width: 78 } },
    frames: [
      { good: false, caption: "O usuário vê um 502. O defeito pode estar em qualquer camada.", places: { usuario: [55, 60, "erro"], nginx: [175, 60], porta: [295, 60], processo: [295, 190] }, links: [{ from: "usuario", to: "nginx", tone: "erro" }, { from: "nginx", to: "porta", tone: "neutro" }, { from: "porta", to: "processo", tone: "neutro" }] },
      { good: false, caption: "Reiniciar tudo de uma vez derruba o que estava bem e apaga as pistas.", places: { usuario: [55, 60, "erro"], nginx: [175, 60, "erro"], porta: [295, 60, "erro"], processo: [295, 190, "erro"] } },
      { good: true, caption: "De dentro para fora: o processo está de pé, e a porta responde.", places: { usuario: [55, 60], nginx: [175, 60, "erro"], porta: [295, 60, "verde"], processo: [295, 190, "verde"] }, links: [{ from: "processo", to: "porta", tone: "verde" }, { from: "porta", to: "nginx", tone: "erro" }] },
      { good: true, caption: "O nginx apontava para a porta errada. Uma linha corrigida, e tudo volta.", places: { usuario: [55, 60, "verde"], nginx: [175, 60, "verde"], porta: [295, 60, "verde"], processo: [295, 190, "verde"] }, links: [{ from: "usuario", to: "nginx", tone: "verde" }, { from: "nginx", to: "porta", tone: "verde" }, { from: "porta", to: "processo", tone: "verde" }] },
    ],
  },
  "backup-3-2-1": {
    title: "três cópias, dois armazenamentos, uma fora",
    pieces: { servidor: { label: "Servidor", width: 150, height: 180, group: true }, dados: { label: "dados", width: 60 }, copia: { label: "cópia", width: 60 }, storage: { label: "Storage", width: 74 }, fora: { label: "Outra conta", width: 100 } },
    frames: [
      { good: false, caption: "O backup fica no mesmo servidor que os dados.", places: { servidor: [90, 125], dados: [90, 95], copia: [90, 170] }, links: [{ from: "dados", to: "copia", tone: "neutro" }] },
      { good: false, caption: "O servidor é perdido, e as duas cópias vão junto.", places: { servidor: [90, 125, "erro"], dados: [90, 95, "erro"], copia: [90, 170, "erro"] } },
      { good: true, caption: "3-2-1: outra cópia em outro armazenamento, e uma fora do local.", places: { servidor: [90, 125], dados: [90, 125, "verde"], storage: [280, 70, "verde"], fora: [280, 185, "lilas"] }, links: [{ from: "dados", to: "storage", tone: "verde" }, { from: "dados", to: "fora", tone: "lilas" }] },
      { good: true, caption: "O servidor se foi, e ainda há duas cópias para restaurar.", places: { servidor: [90, 125, "erro"], dados: [90, 125, "erro"], storage: [280, 70, "verde"], fora: [280, 185, "verde"] } },
    ],
  },
  "balanceador-com-healthcheck": {
    title: "quem falha no teste sai da lista",
    pieces: { clientes: { label: "Clientes", width: 78 }, balanceador: { label: "Balanceador", width: 100 }, web1: { label: "web1", width: 56 }, web2: { label: "web2", width: 56 } },
    frames: [
      { good: false, caption: "Todos dependem de um servidor só.", places: { clientes: [55, 125], web1: [300, 125] }, links: [{ from: "clientes", to: "web1", tone: "neutro" }] },
      { good: false, caption: "Ele cai, e ninguém é atendido.", places: { clientes: [55, 125, "erro"], web1: [300, 125, "erro"] }, links: [{ from: "clientes", to: "web1", tone: "erro" }] },
      { good: true, caption: "O balanceador testa os dois servidores e reparte as requisições.", places: { clientes: [55, 125], balanceador: [180, 125, "lilas"], web1: [300, 60, "verde"], web2: [300, 190, "verde"] }, links: [{ from: "clientes", to: "balanceador", tone: "lilas" }, { from: "balanceador", to: "web1", tone: "verde" }, { from: "balanceador", to: "web2", tone: "verde" }] },
      { good: true, caption: "O web1 falha no teste e sai da lista. O web2 continua atendendo.", places: { clientes: [55, 125, "verde"], balanceador: [180, 125, "lilas"], web1: [300, 60, "erro"], web2: [300, 190, "verde"] }, links: [{ from: "clientes", to: "balanceador", tone: "lilas" }, { from: "balanceador", to: "web2", tone: "verde" }] },
    ],
  },
  "quorum-em-cluster": {
    title: "só o lado com a maioria continua gravando",
    pieces: { noA: { label: "Nó A", width: 60 }, noB: { label: "Nó B", width: 60 }, noC: { label: "Nó C", width: 60 }, dadosA: { label: "gravações 1", width: 100 }, dadosB: { label: "gravações 2", width: 100 }, maioria: { label: "2 de 3 votos", width: 108 } },
    frames: [
      { good: false, caption: "Dois nós, e a rede entre eles cai. Nenhum sabe se o outro morreu.", places: { noA: [80, 60], noB: [280, 60] }, links: [{ from: "noA", to: "noB", tone: "erro" }] },
      { good: false, caption: "Os dois se acham o principal e gravam dados diferentes.", places: { noA: [80, 60, "erro"], noB: [280, 60, "erro"], dadosA: [80, 180, "erro"], dadosB: [280, 180, "erro"] }, links: [{ from: "noA", to: "dadosA", tone: "erro" }, { from: "noB", to: "dadosB", tone: "erro" }] },
      { good: true, caption: "Com três nós, B e C ainda conversam e somam a maioria.", places: { noA: [80, 60], noB: [280, 60, "verde"], noC: [280, 180, "verde"], maioria: [150, 180, "lilas"] }, links: [{ from: "noB", to: "noC", tone: "verde" }, { from: "noC", to: "maioria", tone: "lilas" }] },
      { good: true, caption: "O nó A, sozinho, para de gravar. Só existe um principal.", places: { noA: [80, 60, "erro"], noB: [280, 60, "verde"], noC: [280, 180, "verde"], dadosB: [150, 120, "verde"] }, links: [{ from: "noB", to: "noC", tone: "verde" }, { from: "noB", to: "dadosB", tone: "verde" }] },
    ],
  },
  "deploy-com-link": {
    title: "publicar é mover um link",
    pieces: { servico: { label: "serviço", width: 72 }, mistura: { label: "arquivos misturados", width: 156 }, atual: { label: "atual", width: 56 }, versao1: { label: "versão 1", width: 80 }, versao2: { label: "versão 2", width: 80 } },
    frames: [
      { good: false, caption: "Atualizar no lugar: por um tempo, há um pouco de cada versão.", places: { servico: [55, 125], mistura: [250, 125] }, links: [{ from: "servico", to: "mistura", tone: "neutro" }] },
      { good: false, caption: "Se algo falha no meio, não há versão inteira para onde voltar.", places: { servico: [55, 125, "erro"], mistura: [250, 125, "erro"] }, links: [{ from: "servico", to: "mistura", tone: "erro" }] },
      { good: true, caption: "Cada versão tem a sua pasta, e o link diz qual está valendo.", places: { servico: [55, 125], atual: [165, 125, "lilas"], versao1: [290, 60, "verde"], versao2: [290, 190] }, links: [{ from: "servico", to: "atual", tone: "lilas" }, { from: "atual", to: "versao1", tone: "verde" }] },
      { good: true, caption: "Publicar é mover o link. Voltar atrás é movê-lo de novo.", places: { servico: [55, 125], atual: [165, 125, "lilas"], versao1: [290, 60], versao2: [290, 190, "verde"] }, links: [{ from: "servico", to: "atual", tone: "lilas" }, { from: "atual", to: "versao2", tone: "verde" }] },
    ],
  },
  outbox: {
    title: "o evento é gravado junto com o pedido e publicado depois",
    pieces: {
      orders: { label: "Orders", width: 100 },
      banco: { label: "PostgreSQL", width: 150, height: 130, group: true },
      pedido: { label: "Pedido", width: 116 },
      evento: { label: "OrderPlaced", width: 116 },
      worker: { label: "Worker", width: 100 },
      topico: { label: "SNS", width: 100 },
      payments: { label: "Payments", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Sem Outbox: Orders salva o pedido e só depois tenta publicar o evento.",
        places: { orders: [88, 34, "verde"], banco: [88, 165], pedido: [88, 166, "verde"], topico: [272, 98], payments: [272, 34] },
        links: [{ from: "orders", to: "banco", tone: "verde" }],
      },
      {
        good: false,
        caption: "O processo cai antes de publicar. O pedido existe, e Payments nunca fica sabendo.",
        places: { orders: [88, 34, "erro"], banco: [88, 165], pedido: [88, 166], topico: [272, 98], payments: [272, 34, "erro"] },
      },
      {
        good: true,
        caption: "Com Outbox: pedido e evento são gravados juntos, na mesma transação.",
        places: {
          orders: [88, 34], banco: [88, 165, "verde"], pedido: [88, 148, "verde"], evento: [88, 194, "verde"], worker: [272, 165], topico: [272, 98], payments: [272, 34],
        },
        links: [{ from: "orders", to: "banco", tone: "verde" }],
      },
      {
        good: true,
        caption: "Um worker lê o evento gravado e publica. Se cair no meio, tenta de novo.",
        places: {
          orders: [88, 34], banco: [88, 165], pedido: [88, 148], evento: [88, 194, "verde"], worker: [272, 165, "verde"], topico: [272, 98, "verde"], payments: [272, 34, "verde"],
        },
        links: [
          { from: "banco", to: "worker", tone: "verde" },
          { from: "worker", to: "topico", tone: "verde" },
          { from: "topico", to: "payments", tone: "verde" },
        ],
      },
    ],
  },
  "multi-tenant": {
    title: "o banco só entrega as linhas do tenant da transação",
    pieces: {
      api: { label: "API da Aurora", width: 124 },
      consulta: { label: "SELECT * FROM orders", width: 166 },
      tabela: { label: "Tabela orders", width: 200, height: 162, group: true },
      p1: { label: "Aurora: R$ 150", width: 140 },
      p2: { label: "Orion: R$ 300", width: 140 },
      p3: { label: "Aurora: R$ 500", width: 140 },
      tenant: { label: "app.tenant_id = Aurora", width: 182 },
    },
    frames: [
      {
        good: false,
        caption: "Aurora e Orion dividem a tabela. A consulta saiu sem o filtro por tenant_id.",
        places: { api: [74, 30, "verde"], consulta: [254, 30], tabela: [180, 163], p1: [180, 132], p2: [180, 172], p3: [180, 212] },
        links: [{ from: "consulta", to: "tabela", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Sem RLS, o banco devolve tudo: a Aurora recebe o pedido da Orion.",
        places: { api: [74, 30, "erro"], consulta: [254, 30], tabela: [180, 163], p1: [180, 132, "verde"], p2: [180, 172, "erro"], p3: [180, 212, "verde"] },
        links: [{ from: "tabela", to: "api", tone: "erro" }],
      },
      {
        good: true,
        caption: "Com RLS, a transação começa informando ao banco qual é o tenant.",
        places: { api: [74, 30, "verde"], tenant: [254, 30, "verde"], tabela: [180, 163], p1: [180, 132], p2: [180, 172], p3: [180, 212] },
        links: [{ from: "tenant", to: "tabela", tone: "verde" }],
      },
      {
        good: true,
        caption: "A mesma consulta, ainda sem filtro, só enxerga os pedidos da Aurora.",
        places: { api: [74, 30, "verde"], consulta: [254, 30], tabela: [180, 163, "verde"], p1: [180, 132, "verde"], p3: [180, 212, "verde"] },
        links: [{ from: "tabela", to: "api", tone: "verde" }],
      },
    ],
  },
  microsservicos: {
    title: "um serviço cai, e os outros continuam",
    pieces: {
      cliente: { label: "Cliente", width: 92 },
      gateway: { label: "API Gateway", width: 120 },
      monolito: { label: "Um só processo", width: 200, height: 162, group: true },
      catalogo: { label: "Catálogo", width: 100 },
      pedidos: { label: "Pedidos", width: 100 },
      pagamentos: { label: "Pagamentos", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "No monólito, catálogo, pedidos e pagamentos rodam no mesmo processo.",
        places: { cliente: [180, 30], monolito: [180, 163], catalogo: [180, 132], pedidos: [180, 172], pagamentos: [180, 212] },
        links: [{ from: "cliente", to: "monolito", tone: "neutro" }],
      },
      {
        good: false,
        caption: "Um erro em pagamentos derruba o processo, e a loja inteira sai do ar.",
        places: { cliente: [180, 30, "erro"], monolito: [180, 163, "erro"], catalogo: [180, 132, "erro"], pedidos: [180, 172, "erro"], pagamentos: [180, 212, "erro"] },
        links: [{ from: "cliente", to: "monolito", tone: "erro" }],
      },
      {
        good: true,
        caption: "Separados, cada serviço tem o próprio processo, os próprios dados e o próprio deploy.",
        places: { cliente: [180, 30], gateway: [180, 100, "verde"], catalogo: [62, 200, "verde"], pedidos: [180, 200, "verde"], pagamentos: [298, 200, "verde"] },
        links: [{ from: "cliente", to: "gateway", tone: "verde" }, { from: "gateway", to: "catalogo", tone: "verde" }, { from: "gateway", to: "pedidos", tone: "verde" }],
      },
      {
        good: true,
        caption: "Pagamentos cai sozinho. A loja continua vendendo, e a cobrança espera na fila.",
        places: { cliente: [180, 30, "verde"], gateway: [180, 100, "verde"], catalogo: [62, 200, "verde"], pedidos: [180, 200, "verde"], pagamentos: [298, 200, "erro"] },
        links: [{ from: "cliente", to: "gateway", tone: "verde" }, { from: "gateway", to: "catalogo", tone: "verde" }, { from: "gateway", to: "pedidos", tone: "verde" }],
      },
    ],
  },
  dto: {
    title: "o ValidationPipe confere o payload com o DTO",
    pieces: {
      cliente: { label: "Cliente", width: 80 },
      sujo: { label: "email + isAdmin: true", width: 172 },
      limpo: { label: "email válido", width: 112 },
      pipe: { label: "ValidationPipe", width: 124 },
      dto: { label: "CreateUserDto", width: 120 },
      service: { label: "Service", width: 80 },
    },
    frames: [
      {
        good: false,
        caption: "Sem validação, o cliente manda um campo que não deveria existir.",
        places: { cliente: [60, 50], sujo: [180, 125, "erro"], service: [300, 200] },
        links: [{ from: "cliente", to: "sujo", tone: "erro" }],
      },
      {
        good: false,
        caption: "O lixo chega ao service, e o usuário vira administrador.",
        places: { cliente: [60, 50], sujo: [180, 125, "erro"], service: [300, 200, "erro"] },
        links: [
          { from: "cliente", to: "sujo", tone: "neutro" },
          { from: "sujo", to: "service", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com o DTO, o pipe recusa o campo extra: 400 Bad Request.",
        places: { cliente: [60, 50, "erro"], sujo: [240, 50, "erro"], pipe: [180, 125, "lilas"], dto: [70, 200, "verde"], service: [300, 200] },
        links: [
          { from: "dto", to: "pipe", tone: "verde" },
          { from: "sujo", to: "pipe", tone: "erro" },
          { from: "pipe", to: "cliente", tone: "erro", label: "400" },
        ],
      },
      {
        good: true,
        caption: "O payload certo passa, e o service recebe só o que o DTO permite.",
        places: { cliente: [60, 50], limpo: [240, 50, "verde"], pipe: [180, 125, "lilas"], dto: [70, 200, "verde"], service: [300, 200, "verde"] },
        links: [
          { from: "cliente", to: "limpo", tone: "verde" },
          { from: "dto", to: "pipe", tone: "verde" },
          { from: "limpo", to: "pipe", tone: "verde" },
          { from: "pipe", to: "service", tone: "verde" },
        ],
      },
    ],
  },
  paginacao: {
    title: "a paginação por offset e por cursor quando chega um item novo",
    pieces: {
      um: { label: "Página 1", width: 90 },
      dois: { label: "Página 2", width: 90 },
      cursor: { label: "cursor: D", width: 90 },
      f: { label: "F", width: 40 },
      e: { label: "E", width: 40 },
      d: { label: "D", width: 40 },
      c: { label: "C", width: 40 },
      b: { label: "B", width: 40 },
      a: { label: "A", width: 40 },
    },
    frames: [
      {
        good: false,
        caption: "Offset: a página 1 traz os dois primeiros, E e D.",
        places: { um: [122, 55, "lilas"], e: [93, 125, "verde"], d: [151, 125, "verde"], c: [209, 125], b: [267, 125], a: [325, 125] },
        links: [
          { from: "um", to: "e", tone: "verde" },
          { from: "um", to: "d", tone: "verde" },
        ],
      },
      {
        good: false,
        caption: "Chega o F. A página 2 pula dois itens e traz o D de novo.",
        places: { dois: [180, 55, "lilas"], f: [35, 125], e: [93, 125], d: [151, 125, "erro"], c: [209, 125, "verde"], b: [267, 125], a: [325, 125] },
        links: [
          { from: "dois", to: "d", tone: "erro" },
          { from: "dois", to: "c", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Cursor: a página 1 traz E e D, e guarda o D como referência.",
        places: { um: [122, 55, "lilas"], cursor: [151, 200, "lilas"], e: [93, 125, "verde"], d: [151, 125, "verde"], c: [209, 125], b: [267, 125], a: [325, 125] },
        links: [
          { from: "um", to: "e", tone: "verde" },
          { from: "um", to: "d", tone: "verde" },
          { from: "d", to: "cursor", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Chega o F. A página 2 continua depois do D: vêm C e B.",
        places: { dois: [238, 55, "lilas"], cursor: [151, 200, "lilas"], f: [35, 125], e: [93, 125], d: [151, 125], c: [209, 125, "verde"], b: [267, 125, "verde"], a: [325, 125] },
        links: [
          { from: "cursor", to: "d", tone: "lilas" },
          { from: "dois", to: "c", tone: "verde" },
          { from: "dois", to: "b", tone: "verde" },
        ],
      },
    ],
  },
  csrf: {
    title: "um site malicioso tenta usar o cookie de quem está logado no banco",
    pieces: {
      mau: { label: "Site malicioso", width: 122 },
      banco: { label: "Página do banco", width: 132 },
      falso: { label: "POST + seu cookie", width: 144 },
      real: { label: "POST + seu cookie", width: 144 },
      protecao: { label: "Proteção CSRF", width: 124 },
      api: { label: "API do banco", width: 112 },
    },
    frames: [
      {
        good: false,
        caption: "O site malicioso dispara um POST, e o navegador junta o seu cookie.",
        places: { mau: [75, 50, "erro"], falso: [180, 125, "erro"], api: [290, 200] },
        links: [
          { from: "mau", to: "falso", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "O banco vê um cookie válido e aceita a transferência.",
        places: { mau: [75, 50, "erro"], falso: [180, 125, "erro"], api: [290, 200, "erro"] },
        links: [
          { from: "mau", to: "falso", tone: "neutro" },
          { from: "falso", to: "api", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com a proteção, o pedido que veio de outro site recebe 403.",
        places: { mau: [75, 50, "erro"], falso: [270, 50, "erro"], protecao: [180, 125, "lilas"], api: [290, 200] },
        links: [
          { from: "mau", to: "falso", tone: "erro" },
          { from: "falso", to: "protecao", tone: "erro" },
          { from: "protecao", to: "mau", tone: "erro", label: "403" },
        ],
      },
      {
        good: true,
        caption: "O pedido feito na página do próprio banco passa.",
        places: { banco: [78, 50, "verde"], real: [270, 50, "verde"], protecao: [180, 125, "lilas"], api: [290, 200, "verde"] },
        links: [
          { from: "banco", to: "real", tone: "verde" },
          { from: "real", to: "protecao", tone: "verde" },
          { from: "protecao", to: "api", tone: "verde" },
        ],
      },
    ],
  },
  "transacao-no-orm": {
    title: "uma transferência que falha no meio, dentro e fora da transação",
    pieces: {
      service: { label: "transfer()", width: 96 },
      repo: { label: "this.wallets", width: 110 },
      manager: { label: "manager", width: 90 },
      debito: { label: "Débito: −50", width: 112 },
      credito: { label: "Crédito: +50", width: 118 },
      banco: { label: "Banco", width: 76 },
    },
    frames: [
      {
        good: false,
        caption: "O repository injetado não sabe da transação. O débito já fica gravado.",
        places: { service: [180, 40], repo: [90, 100, "erro"], debito: [90, 160, "erro"], credito: [270, 160], banco: [180, 220] },
        links: [
          { from: "service", to: "repo", tone: "erro" },
          { from: "repo", to: "debito", tone: "erro" },
          { from: "debito", to: "banco", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "O crédito falha e vem o rollback, mas o débito não volta. O dinheiro sumiu.",
        places: { service: [180, 40], repo: [90, 100], debito: [90, 160, "erro"], credito: [270, 160, "erro"], banco: [180, 220, "erro"] },
        links: [{ from: "debito", to: "banco", tone: "erro" }],
      },
      {
        good: true,
        caption: "Pelo manager, débito e crédito entram na mesma transação.",
        places: { service: [180, 40], manager: [180, 100, "lilas"], debito: [90, 160, "verde"], credito: [270, 160, "verde"], banco: [180, 220] },
        links: [
          { from: "service", to: "manager", tone: "lilas" },
          { from: "manager", to: "debito", tone: "verde" },
          { from: "manager", to: "credito", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Se o crédito falha, o rollback desfaz tudo. O saldo volta ao que era.",
        places: { service: [180, 40], manager: [180, 100, "lilas"], debito: [90, 160, "neutro"], credito: [270, 160, "erro"], banco: [180, 220, "verde"] },
        links: [
          { from: "credito", to: "manager", tone: "erro" },
          { from: "manager", to: "banco", tone: "verde" },
        ],
      },
    ],
  },
  "consulta-n-mais-um": {
    title: "buscar os itens de três pedidos, um por vez ou todos juntos",
    pieces: {
      api: { label: "API", width: 60 },
      banco: { label: "Banco", width: 76 },
      pedidos: { label: "Pedidos", width: 90 },
      um: { label: "Itens do 1", width: 98 },
      dois: { label: "Itens do 2", width: 98 },
      tres: { label: "Itens do 3", width: 98 },
      todos: { label: "Itens de 1, 2 e 3", width: 144 },
    },
    frames: [
      {
        good: false,
        caption: "A primeira consulta traz os três pedidos.",
        places: { api: [45, 125], pedidos: [180, 40, "verde"], um: [180, 100], dois: [180, 155], tres: [180, 210], banco: [310, 125] },
        links: [
          { from: "api", to: "pedidos", tone: "verde" },
          { from: "pedidos", to: "banco", tone: "verde" },
        ],
      },
      {
        good: false,
        caption: "O loop faz mais uma para cada pedido. Com 50 pedidos, são 51.",
        places: { api: [45, 125], pedidos: [180, 40], um: [180, 100, "erro"], dois: [180, 155, "erro"], tres: [180, 210, "erro"], banco: [310, 125, "erro"] },
        links: [
          { from: "api", to: "um", tone: "erro" },
          { from: "api", to: "dois", tone: "erro" },
          { from: "api", to: "tres", tone: "erro" },
          { from: "um", to: "banco", tone: "erro" },
          { from: "dois", to: "banco", tone: "erro" },
          { from: "tres", to: "banco", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com relations, a primeira consulta escolhe os pedidos.",
        places: { api: [45, 125], pedidos: [180, 70, "verde"], todos: [180, 180], banco: [310, 125] },
        links: [
          { from: "api", to: "pedidos", tone: "verde" },
          { from: "pedidos", to: "banco", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "A segunda traz os itens de todos. São duas, com 3 ou com 50 pedidos.",
        places: { api: [45, 125], pedidos: [180, 70], todos: [180, 180, "verde"], banco: [310, 125, "verde"] },
        links: [
          { from: "api", to: "todos", tone: "verde" },
          { from: "todos", to: "banco", tone: "verde" },
        ],
      },
    ],
  },
  "cache-desatualizado": {
    title: "o preço de um produto muda enquanto há uma cópia no cache",
    pieces: {
      api: { label: "API", width: 60 },
      cliente: { label: "Cliente", width: 80 },
      cache: { label: "Cache: R$ 10", width: 118 },
      vazio: { label: "Cache: vazio", width: 114 },
      novo: { label: "Cache: R$ 12", width: 118 },
      banco: { label: "Banco: R$ 12", width: 118 },
    },
    frames: [
      {
        good: false,
        caption: "O preço muda para R$ 12 no banco. Ninguém avisa o cache.",
        places: { cliente: [60, 50], api: [60, 180], cache: [270, 50], banco: [270, 180, "verde"] },
        links: [{ from: "api", to: "banco", tone: "verde", label: "grava" }],
      },
      {
        good: false,
        caption: "O cliente ainda vê R$ 10 até o tempo de vida acabar.",
        places: { cliente: [60, 50, "erro"], api: [60, 180], cache: [270, 50, "erro"], banco: [270, 180] },
        links: [{ from: "cache", to: "cliente", tone: "erro", label: "R$ 10" }],
      },
      {
        good: true,
        caption: "Agora a API grava no banco e, em seguida, apaga a cópia.",
        places: { cliente: [60, 50], api: [60, 180, "lilas"], vazio: [270, 50, "lilas"], banco: [270, 180, "verde"] },
        links: [
          { from: "api", to: "banco", tone: "verde", label: "grava" },
          { from: "api", to: "vazio", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Na próxima leitura, o cache se enche de novo com o valor certo.",
        places: { cliente: [60, 50, "verde"], api: [60, 180], novo: [270, 50, "verde"], banco: [270, 180, "verde"] },
        links: [
          { from: "banco", to: "novo", tone: "verde" },
          { from: "novo", to: "cliente", tone: "verde", label: "R$ 12" },
        ],
      },
    ],
  },
  "url-assinada": {
    title: "um arquivo de 10 MB passa pela API ou vai direto ao storage",
    pieces: {
      cliente: { label: "Cliente", width: 80 },
      api: { label: "API", width: 60 },
      arquivo: { label: "Arquivo 10 MB", width: 124 },
      link: { label: "URL assinada", width: 118 },
      storage: { label: "Storage", width: 86 },
    },
    frames: [
      {
        good: false,
        caption: "O arquivo inteiro sobe para a API.",
        places: { cliente: [60, 60], arquivo: [190, 125, "erro"], api: [300, 60, "erro"], storage: [300, 200] },
        links: [
          { from: "cliente", to: "arquivo", tone: "erro" },
          { from: "arquivo", to: "api", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "Depois, a API manda tudo de novo para o storage. O trabalho dobrou.",
        places: { cliente: [60, 60], arquivo: [190, 125, "erro"], api: [300, 60, "erro"], storage: [300, 200, "erro"] },
        links: [{ from: "api", to: "storage", tone: "erro" }],
      },
      {
        good: true,
        caption: "A API só confere quem pede e devolve um link que vale por minutos.",
        places: { cliente: [60, 60], link: [185, 60, "lilas"], api: [310, 60, "lilas"], storage: [300, 200] },
        links: [
          { from: "api", to: "link", tone: "lilas" },
          { from: "link", to: "cliente", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Com o link, o cliente envia direto. A API fica livre.",
        places: { cliente: [60, 60], arquivo: [165, 140, "verde"], api: [310, 60], storage: [300, 200, "verde"] },
        links: [
          { from: "cliente", to: "arquivo", tone: "verde" },
          { from: "arquivo", to: "storage", tone: "verde" },
        ],
      },
    ],
  },
  "refresh-token-roubado": {
    title: "um token roubado, com validade longa ou com renovação",
    pieces: {
      pessoa: { label: "Ana", width: 56 },
      ladrao: { label: "Ladrão", width: 76 },
      longo: { label: "JWT de 30 dias", width: 122 },
      refresh: { label: "Refresh já usado", width: 134 },
      novo: { label: "Refresh novo", width: 108 },
      api: { label: "API", width: 60 },
    },
    frames: [
      {
        good: false,
        caption: "Um token só, que vale 30 dias. O ladrão copia.",
        places: { pessoa: [50, 60], ladrao: [60, 190, "erro"], longo: [180, 125, "erro"], api: [310, 125] },
        links: [
          { from: "ladrao", to: "longo", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "Ele entra como a Ana pelo mês inteiro. A API não percebe.",
        places: { pessoa: [50, 60], ladrao: [60, 190, "erro"], longo: [180, 125, "erro"], api: [310, 125, "erro"] },
        links: [
          { from: "longo", to: "api", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com refresh rotativo, a Ana usa o dela e recebe um novo.",
        places: { pessoa: [50, 60, "verde"], novo: [180, 60, "verde"], refresh: [180, 190], ladrao: [60, 190], api: [310, 125, "lilas"] },
        links: [
          { from: "api", to: "novo", tone: "verde" },
          { from: "novo", to: "pessoa", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "O ladrão usa a cópia antiga. A API nota o reuso e cancela tudo.",
        places: { pessoa: [50, 60], novo: [180, 60, "erro"], refresh: [180, 190, "erro"], ladrao: [60, 190, "erro"], api: [310, 125, "verde"] },
        links: [
          { from: "refresh", to: "api", tone: "erro" },
          { from: "api", to: "novo", tone: "erro" },
        ],
      },
    ],
  },
  "acesso-por-recurso": {
    title: "a Ana pede o pedido 42, que é do Beto",
    pieces: {
      ana: { label: "Ana", width: 56 },
      url: { label: "GET /orders/42", width: 126 },
      guard: { label: "Está logada?", width: 112 },
      policy: { label: "O pedido é dela?", width: 136 },
      pedido: { label: "Pedido do Beto", width: 122 },
    },
    frames: [
      {
        good: false,
        caption: "A Ana troca o número na URL e pede o pedido 42.",
        places: { ana: [50, 50], url: [180, 50, "erro"], guard: [180, 125], pedido: [180, 205] },
        links: [
          { from: "ana", to: "url", tone: "erro" },
          { from: "url", to: "guard", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O guard só pergunta se ela está logada. O pedido do Beto aparece.",
        places: { ana: [50, 50], url: [180, 50], guard: [180, 125, "verde"], pedido: [180, 205, "erro"] },
        links: [
          { from: "url", to: "guard", tone: "neutro" },
          { from: "guard", to: "pedido", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora há uma segunda pergunta, feita com o pedido em mãos.",
        places: { ana: [50, 50], url: [180, 50], guard: [90, 125, "verde"], policy: [260, 125, "lilas"], pedido: [260, 205] },
        links: [
          { from: "url", to: "guard", tone: "neutro" },
          { from: "guard", to: "policy", tone: "verde" },
          { from: "pedido", to: "policy", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Não é dela: a resposta é 404, como se o pedido não existisse.",
        places: { ana: [50, 50, "erro"], url: [180, 50], guard: [90, 125], policy: [260, 125, "verde"], pedido: [260, 205, "verde"] },
        links: [
          { from: "policy", to: "url", tone: "erro" },
          { from: "url", to: "ana", tone: "erro", label: "404" },
        ],
      },
    ],
  },
  "identidade-da-carga": {
    title: "como a API consegue a senha do banco",
    pieces: {
      api: { label: "API", width: 60 },
      chave: { label: "Senha no .env", width: 118 },
      ladrao: { label: "Ladrão", width: 76 },
      papel: { label: "IAM Role", width: 88 },
      cofre: { label: "Cofre", width: 72 },
      banco: { label: "Banco", width: 72 },
    },
    frames: [
      {
        good: false,
        caption: "A senha do banco mora em um arquivo, ao lado do código.",
        places: { api: [55, 60], chave: [180, 60, "erro"], banco: [305, 60], ladrao: [180, 190] },
        links: [
          { from: "api", to: "chave", tone: "neutro" },
          { from: "chave", to: "banco", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Alguém copia o arquivo e entra no banco, de qualquer lugar.",
        places: { api: [55, 60], chave: [180, 60, "erro"], banco: [305, 60, "erro"], ladrao: [180, 190, "erro"] },
        links: [
          { from: "chave", to: "ladrao", tone: "erro" },
          { from: "ladrao", to: "banco", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com o cofre, a nuvem reconhece a própria API. Não há chave fixa.",
        places: { api: [55, 60, "verde"], papel: [55, 190, "lilas"], cofre: [200, 190, "lilas"], banco: [305, 60] },
        links: [
          { from: "papel", to: "api", tone: "lilas" },
          { from: "papel", to: "cofre", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O cofre entrega a senha só para ela, e anota quem leu.",
        places: { api: [55, 60, "verde"], papel: [55, 190], cofre: [200, 190, "verde"], banco: [305, 60, "verde"] },
        links: [
          { from: "cofre", to: "api", tone: "verde" },
          { from: "api", to: "banco", tone: "verde" },
        ],
      },
    ],
  },
  "ssrf": {
    title: "a prévia de um link que aponta para dentro da rede",
    pieces: {
      mau: { label: "Atacante", width: 86 },
      url: { label: "http://169.254.169.254", width: 176 },
      api: { label: "API", width: 60 },
      checa: { label: "IP é público?", width: 116 },
      meta: { label: "Chaves da nuvem", width: 134 },
    },
    frames: [
      {
        good: false,
        caption: "O atacante pede a prévia de um link. O endereço é interno.",
        places: { mau: [65, 45, "erro"], url: [180, 110, "erro"], api: [55, 190], meta: [270, 190] },
        links: [
          { from: "mau", to: "url", tone: "erro" },
          { from: "url", to: "api", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "A API está dentro da rede e alcança o que ele não alcançaria.",
        places: { mau: [65, 45], url: [180, 110], api: [55, 190, "erro"], meta: [270, 190, "erro"] },
        links: [
          { from: "api", to: "meta", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora a API descobre o IP e o confere antes de conectar.",
        places: { mau: [65, 45], url: [220, 45, "erro"], api: [55, 140, "lilas"], checa: [220, 140, "lilas"], meta: [270, 210] },
        links: [
          { from: "url", to: "checa", tone: "erro" },
          { from: "api", to: "checa", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "É interno: a API recusa e nem abre a conexão.",
        places: { mau: [65, 45, "erro"], url: [220, 45], api: [55, 140, "verde"], checa: [220, 140, "verde"], meta: [270, 210, "verde"] },
        links: [
          { from: "checa", to: "api", tone: "verde" },
          { from: "api", to: "mau", tone: "erro", label: "400" },
        ],
      },
    ],
  },
  "auditoria-na-transacao": {
    title: "um reembolso e o seu registro na auditoria",
    pieces: {
      service: { label: "refund()", width: 88 },
      tx: { label: "Transação", width: 94 },
      pedido: { label: "Pedido reembolsado", width: 158 },
      trilha: { label: "Quem, o quê, quando", width: 160 },
    },
    frames: [
      {
        good: false,
        caption: "Duas gravações separadas. A primeira já vale.",
        places: { service: [180, 45], pedido: [92, 140, "verde"], trilha: [268, 140] },
        links: [
          { from: "service", to: "pedido", tone: "verde" },
        ],
      },
      {
        good: false,
        caption: "A segunda falha. O dinheiro saiu, e ninguém sabe quem autorizou.",
        places: { service: [180, 45], pedido: [92, 140, "erro"], trilha: [268, 140, "erro"] },
        links: [
          { from: "service", to: "trilha", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Na mesma transação, as duas gravações andam juntas.",
        places: { service: [180, 45], tx: [180, 115, "lilas"], pedido: [92, 195, "verde"], trilha: [268, 195, "verde"] },
        links: [
          { from: "service", to: "tx", tone: "lilas" },
          { from: "tx", to: "pedido", tone: "verde" },
          { from: "tx", to: "trilha", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "Se uma falha, a outra é desfeita. Não existe ação sem autor.",
        places: { service: [180, 45], tx: [180, 115, "verde"], pedido: [92, 195, "neutro"], trilha: [268, 195, "erro"] },
        links: [
          { from: "trilha", to: "tx", tone: "erro" },
          { from: "tx", to: "pedido", tone: "verde" },
        ],
      },
    ],
  },
  "limite-por-conta": {
    title: "um robô com três IPs tenta a senha da mesma conta",
    pieces: {
      a: { label: "IP 1", width: 60 },
      b: { label: "IP 2", width: 60 },
      c: { label: "IP 3", width: 60 },
      ip: { label: "5 por IP", width: 84 },
      conta: { label: "5 por conta + IP", width: 134 },
      total: { label: "50 por conta", width: 110 },
      login: { label: "Conta da Ana", width: 112 },
    },
    frames: [
      {
        good: false,
        caption: "O limite é por IP. O robô troca de endereço a cada cinco tentativas.",
        places: { a: [50, 55, "erro"], b: [50, 125, "erro"], c: [50, 195, "erro"], ip: [165, 125], login: [290, 125] },
        links: [
          { from: "a", to: "ip", tone: "erro" },
          { from: "b", to: "ip", tone: "erro" },
          { from: "c", to: "ip", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "Cada IP parece inocente. Somados, eles tentam sem parar.",
        places: { a: [50, 55], b: [50, 125], c: [50, 195], ip: [165, 125, "erro"], login: [290, 125, "erro"] },
        links: [
          { from: "ip", to: "login", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora a conta também é contada. O limite curto junta conta e IP.",
        places: { a: [50, 55, "erro"], b: [50, 125, "erro"], c: [50, 195, "erro"], conta: [180, 65, "lilas"], total: [180, 185, "lilas"], login: [295, 125] },
        links: [
          { from: "a", to: "conta", tone: "erro" },
          { from: "b", to: "total", tone: "erro" },
          { from: "c", to: "total", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O limite maior soma todos os IPs e segura o ataque espalhado.",
        places: { a: [50, 55], b: [50, 125, "erro"], c: [50, 195, "erro"], conta: [180, 65], total: [180, 185, "verde"], login: [295, 125, "verde"] },
        links: [
          { from: "b", to: "total", tone: "erro" },
          { from: "c", to: "total", tone: "erro" },
        ],
      },
    ],
  },
  "correlacao-de-logs": {
    title: "três linhas de log da mesma requisição",
    pieces: {
      login: { label: "login ok", width: 86 },
      negado: { label: "acesso negado", width: 118 },
      erro: { label: "erro 500", width: 84 },
      id1: { label: "req 7f3c · login ok", width: 156 },
      id2: { label: "req 7f3c · negado", width: 142 },
      id3: { label: "req 7f3c · erro 500", width: 156 },
      busca: { label: "Busca: 7f3c", width: 108 },
      quem: { label: "De quem é?", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Três linhas, no meio de milhares. São da mesma pessoa?",
        places: { login: [80, 60], negado: [180, 125, "erro"], erro: [280, 195, "erro"], quem: [280, 60] },
        links: [],
      },
      {
        good: false,
        caption: "Não há nada em comum entre elas. A investigação para aqui.",
        places: { login: [80, 60], negado: [180, 125], erro: [280, 195], quem: [280, 60, "erro"] },
        links: [
          { from: "quem", to: "negado", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com o request id, toda linha da mesma requisição leva a mesma marca.",
        places: { id1: [250, 60, "lilas"], id2: [250, 125, "lilas"], id3: [250, 190, "lilas"], busca: [75, 125] },
        links: [],
      },
      {
        good: true,
        caption: "Uma busca mostra a história completa, na ordem.",
        places: { id1: [250, 60, "verde"], id2: [250, 125, "verde"], id3: [250, 190, "verde"], busca: [75, 125, "verde"] },
        links: [
          { from: "busca", to: "id1", tone: "verde" },
          { from: "busca", to: "id2", tone: "verde" },
          { from: "busca", to: "id3", tone: "verde" },
        ],
      },
    ],
  },
  "evento-perdido": {
    title: "um pedido pago e o aviso que precisa chegar à nota fiscal",
    pieces: {
      ped: { label: "Pedido: pago", width: 116 },
      ev: { label: "order.paid", width: 98 },
      nota: { label: "Nota fiscal", width: 104 },
      box: { label: "Outbox: order.paid", width: 150 },
      pub: { label: "Publicador", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "O pedido foi salvo. O aviso está só na memória.",
        places: { ped: [80, 70, "lilas"], ev: [180, 150], nota: [290, 215] },
        links: [
          { from: "ped", to: "ev", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O processo caiu antes de avisar. A nota nunca sai, e ninguém percebe.",
        places: { ped: [80, 70, "verde"], ev: [180, 150, "erro"], nota: [290, 215, "erro"] },
        links: [],
      },
      {
        good: true,
        caption: "Com o outbox, o pedido e o aviso são salvos na mesma transação.",
        places: { ped: [80, 70, "lilas"], box: [260, 70, "lilas"], pub: [260, 140], nota: [260, 215] },
        links: [
          { from: "ped", to: "box", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Se o processo cair, o publicador lê a linha quando voltar. A nota sai.",
        places: { ped: [80, 70, "verde"], box: [260, 70, "verde"], pub: [260, 140, "verde"], nota: [260, 215, "verde"] },
        links: [
          { from: "ped", to: "box", tone: "verde" },
          { from: "box", to: "pub", tone: "verde" },
          { from: "pub", to: "nota", tone: "verde" },
        ],
      },
    ],
  },
  "cron-em-tres-replicas": {
    title: "três réplicas da API e uma tarefa às 2h",
    pieces: {
      r1: { label: "Réplica 1", width: 88 },
      r2: { label: "Réplica 2", width: 88 },
      r3: { label: "Réplica 3", width: 88 },
      n1: { label: "Nota nº 1", width: 88 },
      n2: { label: "Nota nº 1", width: 88 },
      n3: { label: "Nota nº 1", width: 88 },
      lock: { label: "Lock", width: 64 },
    },
    frames: [
      {
        good: false,
        caption: "São 2h. O alarme toca nas três réplicas ao mesmo tempo.",
        places: { r1: [75, 60, "lilas"], r2: [75, 125, "lilas"], r3: [75, 190, "lilas"] },
        links: [],
      },
      {
        good: false,
        caption: "Cada uma emite a nota. O cliente recebe três cobranças.",
        places: { r1: [75, 60], r2: [75, 125], r3: [75, 190], n1: [285, 60, "erro"], n2: [285, 125, "erro"], n3: [285, 190, "erro"] },
        links: [
          { from: "r1", to: "n1", tone: "erro" },
          { from: "r2", to: "n2", tone: "erro" },
          { from: "r3", to: "n3", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora, antes de executar, cada réplica pede a mesma trava.",
        places: { r1: [65, 60], r2: [65, 125], r3: [65, 190], lock: [190, 125, "lilas"] },
        links: [
          { from: "r1", to: "lock", tone: "neutro" },
          { from: "r2", to: "lock", tone: "lilas" },
          { from: "r3", to: "lock", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Só a réplica 2 conseguiu. As outras pulam, e sai uma nota.",
        places: { r1: [65, 60], r2: [65, 125, "verde"], r3: [65, 190], lock: [190, 125, "verde"], n2: [300, 125, "verde"] },
        links: [
          { from: "r2", to: "lock", tone: "verde" },
          { from: "lock", to: "n2", tone: "verde" },
        ],
      },
    ],
  },
  "webhook-repetido": {
    title: "um provedor de pagamento que reenvia o mesmo aviso",
    pieces: {
      prov: { label: "Provedor", width: 88 },
      api: { label: "API", width: 64 },
      saldo: { label: "Crédito: R$ 100", width: 130 },
      dobro: { label: "Crédito: R$ 200", width: 130 },
      id: { label: "evt_1 já visto", width: 124 },
    },
    frames: [
      {
        good: false,
        caption: "O pagamento é creditado, mas a resposta se perde no caminho.",
        places: { prov: [65, 75], api: [200, 75], saldo: [265, 185, "verde"] },
        links: [
          { from: "prov", to: "api", tone: "lilas" },
          { from: "api", to: "saldo", tone: "verde" },
        ],
      },
      {
        good: false,
        caption: "Sem resposta, o provedor reenvia. A API credita de novo.",
        places: { prov: [65, 75], api: [200, 75], dobro: [265, 185, "erro"] },
        links: [
          { from: "prov", to: "api", tone: "erro" },
          { from: "api", to: "dobro", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora a API grava o id do evento junto com o crédito.",
        places: { prov: [65, 75], api: [200, 75], id: [90, 185, "lilas"], saldo: [265, 185, "verde"] },
        links: [
          { from: "prov", to: "api", tone: "lilas" },
          { from: "api", to: "id", tone: "lilas" },
          { from: "api", to: "saldo", tone: "verde" },
        ],
      },
      {
        good: true,
        caption: "O reenvio encontra o id. Nada muda, e a API responde 200.",
        places: { prov: [65, 75, "verde"], api: [200, 75, "verde"], id: [90, 185, "verde"], saldo: [265, 185, "verde"] },
        links: [
          { from: "api", to: "prov", tone: "verde" },
          { from: "api", to: "id", tone: "verde" },
        ],
      },
    ],
  },
  "tempestade-de-retentativas": {
    title: "três clientes tentando de novo depois de uma falha",
    pieces: {
      a: { label: "Cliente A", width: 86 },
      b: { label: "Cliente B", width: 86 },
      c: { label: "Cliente C", width: 86 },
      api: { label: "API de frete", width: 108 },
      ta: { label: "espera 0,1 s", width: 104 },
      tb: { label: "espera 0,4 s", width: 104 },
      tc: { label: "espera 0,9 s", width: 104 },
    },
    frames: [
      {
        good: false,
        caption: "A API falha, e os três clientes recebem o erro juntos.",
        places: { a: [70, 60], b: [70, 125], c: [70, 190], api: [280, 125, "erro"] },
        links: [
          { from: "api", to: "a", tone: "erro" },
          { from: "api", to: "b", tone: "erro" },
          { from: "api", to: "c", tone: "erro" },
        ],
      },
      {
        good: false,
        caption: "Os três insistem no mesmo instante, e a derrubam de novo.",
        places: { a: [70, 60, "erro"], b: [70, 125, "erro"], c: [70, 190, "erro"], api: [280, 125, "erro"] },
        links: [
          { from: "a", to: "api", tone: "erro" },
          { from: "b", to: "api", tone: "erro" },
          { from: "c", to: "api", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com backoff e jitter, cada um espera um tempo sorteado.",
        places: { a: [60, 60], b: [60, 125], c: [60, 190], ta: [180, 60, "lilas"], tb: [180, 125, "lilas"], tc: [180, 190, "lilas"], api: [298, 125] },
        links: [],
      },
      {
        good: true,
        caption: "As chamadas chegam separadas, e a API consegue se recuperar.",
        places: { a: [70, 60, "verde"], b: [70, 125], c: [70, 190], api: [280, 125, "verde"] },
        links: [
          { from: "a", to: "api", tone: "verde" },
        ],
      },
    ],
  },
  "perguntar-ou-ouvir": {
    title: "um navegador esperando o resultado de um pedido",
    pieces: {
      nav: { label: "Navegador", width: 98 },
      api: { label: "API", width: 64 },
      p1: { label: "Já saiu?", width: 80 },
      p2: { label: "E agora?", width: 82 },
      p3: { label: "E agora?", width: 82 },
      n: { label: "Saiu!", width: 64 },
    },
    frames: [
      {
        good: false,
        caption: "No polling, o navegador pergunta de tempos em tempos.",
        places: { nav: [70, 125], api: [300, 125], p1: [190, 60] },
        links: [
          { from: "nav", to: "api", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Quase toda pergunta volta sem novidade, e a resposta certa demora.",
        places: { nav: [70, 125], api: [300, 125, "erro"], p1: [190, 50, "erro"], p2: [190, 88, "erro"], p3: [190, 200, "erro"] },
        links: [
          { from: "nav", to: "api", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "No SSE, ele abre uma conexão e escuta.",
        places: { nav: [70, 125, "lilas"], api: [300, 125, "lilas"] },
        links: [
          { from: "nav", to: "api", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Quando algo acontece, a API envia na hora, pela mesma conexão.",
        places: { nav: [70, 125, "verde"], api: [300, 125, "verde"], n: [185, 75, "verde"] },
        links: [
          { from: "api", to: "nav", tone: "verde" },
        ],
      },
    ],
  },
  "direcao-das-dependencias": {
    title: "as regras do pedido e o banco de dados",
    pieces: {
      regra: { label: "Regras do pedido", width: 132 },
      orm: { label: "TypeORM", width: 80 },
      novo: { label: "Prisma", width: 70 },
      port: { label: "OrdersRepository", width: 134 },
    },
    frames: [
      {
        good: false,
        caption: "A regra importa o TypeORM direto. A seta aponta para fora.",
        places: { regra: [180, 70], orm: [180, 195, "lilas"] },
        links: [
          { from: "regra", to: "orm", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Trocar o ORM agora obriga a mexer nas regras do negócio.",
        places: { regra: [180, 70, "erro"], orm: [90, 195, "erro"], novo: [270, 195] },
        links: [
          { from: "regra", to: "orm", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com um contrato no meio, é o ORM que aponta para dentro.",
        places: { regra: [180, 50, "lilas"], port: [180, 120, "lilas"], orm: [180, 205] },
        links: [
          { from: "regra", to: "port", tone: "lilas" },
          { from: "orm", to: "port", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Trocar o ORM é escrever outra peça. As regras nem percebem.",
        places: { regra: [180, 50, "verde"], port: [180, 120, "verde"], orm: [80, 205], novo: [270, 205, "verde"] },
        links: [
          { from: "regra", to: "port", tone: "verde" },
          { from: "novo", to: "port", tone: "verde" },
        ],
      },
    ],
  },
  "leitura-e-escrita-separadas": {
    title: "um pedido sendo gravado e listado",
    pieces: {
      tela: { label: "Tela", width: 58 },
      form: { label: "Checkout", width: 84 },
      serv: { label: "OrdersService", width: 120 },
      cmd: { label: "Command + regras", width: 144 },
      qry: { label: "Query + SQL", width: 106 },
      db: { label: "Banco", width: 64 },
    },
    frames: [
      {
        good: false,
        caption: "Um service só atende quem grava e quem lista.",
        places: { form: [65, 70], tela: [65, 180], serv: [190, 125, "lilas"], db: [310, 125] },
        links: [
          { from: "form", to: "serv", tone: "neutro" },
          { from: "tela", to: "serv", tone: "neutro" },
          { from: "serv", to: "db", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "A lista carrega entidades, relações e regras que não usa. Fica lenta.",
        places: { form: [65, 70], tela: [65, 180, "erro"], serv: [190, 125, "erro"], db: [310, 125] },
        links: [
          { from: "tela", to: "serv", tone: "erro" },
          { from: "serv", to: "db", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora são dois caminhos. Quem grava passa pelas regras.",
        places: { form: [60, 70, "lilas"], cmd: [190, 70, "lilas"], tela: [60, 180], qry: [190, 180], db: [315, 125] },
        links: [
          { from: "form", to: "cmd", tone: "lilas" },
          { from: "cmd", to: "db", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Quem lista vai direto ao SQL, e recebe só o que mostra.",
        places: { form: [60, 70], cmd: [190, 70], tela: [60, 180, "verde"], qry: [190, 180, "verde"], db: [315, 125, "verde"] },
        links: [
          { from: "tela", to: "qry", tone: "verde" },
          { from: "qry", to: "db", tone: "verde" },
        ],
      },
    ],
  },
  "transacao-com-chamada-externa": {
    title: "um pagamento no meio de uma transação do banco",
    pieces: {
      tx: { label: "Transação aberta", width: 134 },
      card: { label: "Cartão cobrado", width: 120 },
      ped: { label: "Pedido: aberto", width: 118 },
      paying: { label: "Pedido: pagando", width: 128 },
      pago: { label: "Pedido: pago", width: 108 },
    },
    frames: [
      {
        good: false,
        caption: "A cobrança acontece com a transação ainda aberta.",
        places: { tx: [180, 60, "lilas"], ped: [95, 180], card: [270, 180, "verde"] },
        links: [
          { from: "tx", to: "card", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O commit falha, e o banco volta atrás. O cartão, não.",
        places: { tx: [180, 60, "erro"], ped: [95, 180, "erro"], card: [270, 180, "erro"] },
        links: [
          { from: "tx", to: "ped", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Melhor: grave “pagando” e feche a transação antes de cobrar.",
        places: { paying: [90, 120, "lilas"], card: [270, 120, "lilas"] },
        links: [
          { from: "paying", to: "card", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Depois da resposta, confirme. Se cair no meio, dá para retomar.",
        places: { paying: [90, 75], card: [270, 75, "verde"], pago: [270, 185, "verde"] },
        links: [
          { from: "paying", to: "card", tone: "verde" },
          { from: "card", to: "pago", tone: "verde" },
        ],
      },
    ],
  },
  "publicadores-concorrentes": {
    title: "duas réplicas lendo a mesma tabela de outbox",
    pieces: {
      p1: { label: "Publicador 1", width: 104 },
      p2: { label: "Publicador 2", width: 104 },
      m1: { label: "Msg 1", width: 62 },
      m2: { label: "Msg 2", width: 62 },
      brk: { label: "Broker", width: 70 },
    },
    frames: [
      {
        good: false,
        caption: "Dois publicadores procuram mensagens pendentes ao mesmo tempo.",
        places: { p1: [75, 70, "lilas"], p2: [75, 180, "lilas"], m1: [200, 70], m2: [200, 180], brk: [310, 125] },
        links: [
          { from: "p1", to: "m1", tone: "neutro" },
          { from: "p2", to: "m1", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Os dois leram a Msg 1, e ela sai em dobro.",
        places: { p1: [75, 70, "erro"], p2: [75, 180, "erro"], m1: [200, 70, "erro"], m2: [200, 180], brk: [310, 125, "erro"] },
        links: [
          { from: "p1", to: "m1", tone: "erro" },
          { from: "p2", to: "m1", tone: "erro" },
          { from: "m1", to: "brk", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com SKIP LOCKED, o primeiro trava a Msg 1.",
        places: { p1: [75, 70, "lilas"], p2: [75, 180], m1: [200, 70, "lilas"], m2: [200, 180], brk: [310, 125] },
        links: [
          { from: "p1", to: "m1", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O segundo pula a travada e pega a próxima. Cada uma sai uma vez.",
        places: { p1: [75, 70, "verde"], p2: [75, 180, "verde"], m1: [200, 70, "verde"], m2: [200, 180, "verde"], brk: [310, 125, "verde"] },
        links: [
          { from: "p1", to: "m1", tone: "verde" },
          { from: "p2", to: "m2", tone: "verde" },
          { from: "m1", to: "brk", tone: "verde" },
          { from: "m2", to: "brk", tone: "verde" },
        ],
      },
    ],
  },
  "chave-em-cada-etapa": {
    title: "uma cobrança que passa pela API, pela fila e pelo provedor",
    pieces: {
      api: { label: "API", width: 56 },
      fila: { label: "Fila", width: 58 },
      prov: { label: "Provedor", width: 84 },
      c1: { label: "Cobrança 1", width: 94 },
      c2: { label: "Cobrança 2", width: 94 },
      k: { label: "chave: pagamento 7", width: 150 },
    },
    frames: [
      {
        good: false,
        caption: "A API recusa o clique repetido. Parece resolvido.",
        places: { api: [60, 70, "verde"], fila: [180, 70], prov: [300, 70] },
        links: [
          { from: "api", to: "fila", tone: "verde" },
          { from: "fila", to: "prov", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Mas a fila entregou duas vezes, e o provedor cobrou duas.",
        places: { api: [60, 70], fila: [180, 70, "erro"], prov: [300, 70, "erro"], c1: [170, 190, "erro"], c2: [300, 190, "erro"] },
        links: [
          { from: "fila", to: "prov", tone: "erro" },
          { from: "prov", to: "c1", tone: "erro" },
          { from: "prov", to: "c2", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora uma chave nasce no início e acompanha a operação.",
        places: { api: [60, 70, "lilas"], fila: [180, 70, "lilas"], prov: [300, 70, "lilas"], k: [180, 145, "lilas"] },
        links: [
          { from: "api", to: "fila", tone: "lilas" },
          { from: "fila", to: "prov", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "A segunda entrega traz a mesma chave. O provedor devolve a mesma cobrança.",
        places: { api: [60, 70, "verde"], fila: [180, 70, "verde"], prov: [300, 70, "verde"], k: [120, 190, "verde"], c1: [300, 190, "verde"] },
        links: [
          { from: "api", to: "fila", tone: "verde" },
          { from: "fila", to: "prov", tone: "verde" },
          { from: "prov", to: "c1", tone: "verde" },
        ],
      },
    ],
  },
  "saga-com-compensacao": {
    title: "um pedido que passa por três serviços",
    pieces: {
      pag: { label: "Pagamento", width: 96 },
      est: { label: "Estoque", width: 78 },
      ent: { label: "Entrega", width: 78 },
      reemb: { label: "Reembolso", width: 96 },
      lib: { label: "Reserva liberada", width: 130 },
    },
    frames: [
      {
        good: false,
        caption: "O cartão foi cobrado, e o estoque, reservado.",
        places: { pag: [65, 80, "verde"], est: [185, 80, "verde"], ent: [300, 80] },
        links: [
          { from: "pag", to: "est", tone: "verde" },
        ],
      },
      {
        good: false,
        caption: "A entrega falhou. Sem saga, o cliente pagou e não recebe nada.",
        places: { pag: [65, 80, "erro"], est: [185, 80, "erro"], ent: [300, 80, "erro"] },
        links: [
          { from: "pag", to: "est", tone: "neutro" },
          { from: "est", to: "ent", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com a saga, a falha dispara o caminho de volta: libera o estoque.",
        places: { pag: [65, 80], est: [185, 80], ent: [300, 80, "erro"], lib: [240, 190, "lilas"] },
        links: [
          { from: "ent", to: "lib", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Depois, reembolsa o cartão. Tudo desfeito, na ordem inversa.",
        places: { pag: [65, 80], est: [185, 80], ent: [300, 80, "erro"], lib: [240, 190, "verde"], reemb: [75, 190, "verde"] },
        links: [
          { from: "ent", to: "lib", tone: "verde" },
          { from: "lib", to: "reemb", tone: "verde" },
        ],
      },
    ],
  },
  "modelo-contaminado": {
    title: "o status de pagamento de um provedor externo",
    pieces: {
      prov: { label: "Provedor: txn_st", width: 132 },
      acl: { label: "ACL", width: 54 },
      serv: { label: "Service", width: 76 },
      banco: { label: "Banco", width: 66 },
      tela: { label: "Tela", width: 56 },
    },
    frames: [
      {
        good: false,
        caption: "O campo txn_st do provedor entra no service, no banco e na tela.",
        places: { prov: [85, 125, "lilas"], serv: [290, 60, "lilas"], banco: [290, 125, "lilas"], tela: [290, 190, "lilas"] },
        links: [
          { from: "prov", to: "serv", tone: "neutro" },
          { from: "prov", to: "banco", tone: "neutro" },
          { from: "prov", to: "tela", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O provedor muda o nome do campo. Quebra tudo de uma vez.",
        places: { prov: [85, 125, "erro"], serv: [290, 60, "erro"], banco: [290, 125, "erro"], tela: [290, 190, "erro"] },
        links: [
          { from: "prov", to: "serv", tone: "erro" },
          { from: "prov", to: "banco", tone: "erro" },
          { from: "prov", to: "tela", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com a ACL no meio, só ela conhece o txn_st.",
        places: { prov: [80, 125], acl: [195, 125, "lilas"], serv: [300, 60], banco: [300, 125], tela: [300, 190] },
        links: [
          { from: "prov", to: "acl", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Se o provedor mudar, a ACL muda. O resto continua igual.",
        places: { prov: [80, 125, "erro"], acl: [195, 125, "verde"], serv: [300, 60, "verde"], banco: [300, 125, "verde"], tela: [300, 190, "verde"] },
        links: [
          { from: "prov", to: "acl", tone: "neutro" },
          { from: "acl", to: "serv", tone: "verde" },
          { from: "acl", to: "banco", tone: "verde" },
          { from: "acl", to: "tela", tone: "verde" },
        ],
      },
    ],
  },
  "event-loop-bloqueado": {
    title: "três requisições em um único event loop",
    pieces: {
      r1: { label: "Relatório", width: 84 },
      r2: { label: "Login", width: 60 },
      r3: { label: "Pedido", width: 64 },
      loop: { label: "Event loop", width: 92 },
      wk: { label: "Worker thread", width: 112 },
    },
    frames: [
      {
        good: false,
        caption: "Três requisições dividem a mesma thread.",
        places: { r1: [70, 55], r2: [70, 125], r3: [70, 195], loop: [240, 125, "lilas"] },
        links: [
          { from: "r1", to: "loop", tone: "neutro" },
          { from: "r2", to: "loop", tone: "neutro" },
          { from: "r3", to: "loop", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O relatório ocupa a CPU por 300 ms. Os outros dois ficam parados.",
        places: { r1: [70, 55, "erro"], r2: [70, 125, "erro"], r3: [70, 195, "erro"], loop: [240, 125, "erro"] },
        links: [
          { from: "r1", to: "loop", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O cálculo pesado vai para outra thread.",
        places: { r1: [70, 55, "lilas"], r2: [70, 125], r3: [70, 195], loop: [230, 125], wk: [270, 40, "lilas"] },
        links: [
          { from: "r1", to: "wk", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O event loop fica livre, e o login responde na hora.",
        places: { r1: [70, 55], r2: [70, 125, "verde"], r3: [70, 195, "verde"], loop: [230, 125, "verde"], wk: [270, 40, "verde"] },
        links: [
          { from: "r1", to: "wk", tone: "neutro" },
          { from: "r2", to: "loop", tone: "verde" },
          { from: "r3", to: "loop", tone: "verde" },
        ],
      },
    ],
  },
  "memoria-que-nao-volta": {
    title: "os objetos que um serviço guarda na memória",
    pieces: {
      svc: { label: "Service", width: 76 },
      map: { label: "Map sem limite", width: 116 },
      lru: { label: "LRU: até 5 mil", width: 116 },
      m: { label: "Heap: 80 MB", width: 104 },
      g: { label: "Heap: 1,9 GB", width: 108 },
    },
    frames: [
      {
        good: false,
        caption: "Cada requisição guarda um objeto no Map do service.",
        places: { svc: [75, 80, "lilas"], map: [240, 80, "lilas"], m: [240, 190] },
        links: [
          { from: "svc", to: "map", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Ninguém apaga. A memória cresce até o processo morrer.",
        places: { svc: [75, 80], map: [240, 80, "erro"], g: [240, 190, "erro"] },
        links: [
          { from: "svc", to: "map", tone: "erro" },
          { from: "map", to: "g", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora a lista tem um teto.",
        places: { svc: [75, 80], lru: [240, 80, "lilas"], m: [240, 190] },
        links: [
          { from: "svc", to: "lru", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Entrou um novo, saiu o mais antigo. O consumo estabiliza.",
        places: { svc: [75, 80], lru: [240, 80, "verde"], m: [240, 190, "verde"] },
        links: [
          { from: "svc", to: "lru", tone: "verde" },
          { from: "lru", to: "m", tone: "verde" },
        ],
      },
    ],
  },
  "fila-que-so-cresce": {
    title: "mil pedidos por segundo para quem processa cem",
    pieces: {
      in: { label: "1.000/s", width: 70 },
      q: { label: "Fila: 900", width: 86 },
      q2: { label: "Fila: 54 mil", width: 102 },
      w: { label: "100/s", width: 58 },
      lim: { label: "Limite", width: 66 },
      no: { label: "503: tente já já", width: 132 },
    },
    frames: [
      {
        good: false,
        caption: "Chegam mil por segundo. Saem cem.",
        places: { in: [60, 100, "lilas"], q: [180, 100], w: [305, 100] },
        links: [
          { from: "in", to: "q", tone: "neutro" },
          { from: "q", to: "w", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Um minuto depois, são 54 mil esperando. Todos estouram o tempo.",
        places: { in: [60, 100], q2: [180, 100, "erro"], w: [305, 100] },
        links: [
          { from: "in", to: "q2", tone: "erro" },
          { from: "q2", to: "w", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Um limite na entrada deixa passar só o que cabe.",
        places: { in: [60, 100], lim: [180, 100, "lilas"], w: [305, 100] },
        links: [
          { from: "in", to: "lim", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Quem entrou é atendido no tempo certo. O resto sabe que deve voltar depois.",
        places: { in: [60, 100], lim: [180, 100, "verde"], w: [305, 100, "verde"], no: [180, 200] },
        links: [
          { from: "in", to: "lim", tone: "neutro" },
          { from: "lim", to: "w", tone: "verde" },
          { from: "lim", to: "no", tone: "neutro" },
        ],
      },
    ],
  },
  "replicas-esgotam-o-banco": {
    title: "réplicas da API abrindo conexões no mesmo banco",
    pieces: {
      a: { label: "5 pods × 20", width: 96 },
      b: { label: "+5 pods × 20", width: 104 },
      pb: { label: "PgBouncer", width: 88 },
      db: { label: "Banco: até 100", width: 116 },
    },
    frames: [
      {
        good: false,
        caption: "Cinco pods com pool de 20 usam as 100 conexões do banco.",
        places: { a: [75, 70, "lilas"], db: [270, 125] },
        links: [
          { from: "a", to: "db", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "A carga sobe, e entram mais cinco. O banco recusa todo mundo.",
        places: { a: [75, 70, "erro"], b: [75, 180, "erro"], db: [270, 125, "erro"] },
        links: [
          { from: "a", to: "db", tone: "erro" },
          { from: "b", to: "db", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Um PgBouncer no meio recebe as 200 conexões.",
        places: { a: [65, 70], b: [65, 180], pb: [165, 125, "lilas"], db: [297, 125] },
        links: [
          { from: "a", to: "pb", tone: "lilas" },
          { from: "b", to: "pb", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "E usa só 50 no banco, uma transação de cada vez.",
        places: { a: [65, 70, "verde"], b: [65, 180, "verde"], pb: [165, 125, "verde"], db: [297, 125, "verde"] },
        links: [
          { from: "a", to: "pb", tone: "neutro" },
          { from: "b", to: "pb", tone: "neutro" },
          { from: "pb", to: "db", tone: "verde" },
        ],
      },
    ],
  },
  "resposta-que-pesa": {
    title: "uma lista de mil itens a caminho do cliente",
    pieces: {
      db: { label: "Banco: 4 ms", width: 98 },
      ct: { label: "Transformar: 2,5 ms", width: 154 },
      mp: { label: "map: 0,06 ms", width: 106 },
      out: { label: "400 por segundo", width: 122 },
      out2: { label: "O banco é o limite", width: 148 },
    },
    frames: [
      {
        good: false,
        caption: "O banco responde rápido. Falta preparar mil itens.",
        places: { db: [75, 80, "lilas"], ct: [250, 80] },
        links: [
          { from: "db", to: "ct", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Cada resposta prende a CPU por 2,5 ms. O processo não passa de 400 por segundo.",
        places: { db: [75, 80], ct: [250, 80, "erro"], out: [250, 190, "erro"] },
        links: [
          { from: "db", to: "ct", tone: "neutro" },
          { from: "ct", to: "out", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Nesta rota, uma função simples escolhe os campos.",
        places: { db: [75, 80], mp: [250, 80, "lilas"] },
        links: [
          { from: "db", to: "mp", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O mesmo resultado, 40 vezes mais leve. A CPU deixou de ser o gargalo.",
        places: { db: [75, 80], mp: [250, 80, "verde"], out2: [250, 190, "verde"] },
        links: [
          { from: "db", to: "mp", tone: "verde" },
          { from: "mp", to: "out2", tone: "verde" },
        ],
      },
    ],
  },
  "cache-stampede": {
    title: "quinhentas requisições quando um item vence",
    pieces: {
      r: { label: "500 requisições", width: 124 },
      c: { label: "Cache: venceu", width: 112 },
      c2: { label: "Cache", width: 62 },
      db: { label: "Banco", width: 66 },
    },
    frames: [
      {
        good: false,
        caption: "O produto mais visto do site acaba de vencer no cache.",
        places: { r: [85, 70], c: [265, 70, "lilas"], db: [265, 190] },
        links: [
          { from: "r", to: "c", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "As 500 não acham nada e vão todas ao banco, juntas.",
        places: { r: [85, 70, "erro"], c: [265, 70, "erro"], db: [265, 190, "erro"] },
        links: [
          { from: "r", to: "c", tone: "erro" },
          { from: "r", to: "db", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora só a primeira busca. As outras 499 esperam por ela.",
        places: { r: [85, 70], c2: [265, 70, "lilas"], db: [265, 190, "lilas"] },
        links: [
          { from: "r", to: "c2", tone: "neutro" },
          { from: "c2", to: "db", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Uma consulta, 500 respostas.",
        places: { r: [85, 70, "verde"], c2: [265, 70, "verde"], db: [265, 190] },
        links: [
          { from: "c2", to: "r", tone: "verde" },
        ],
      },
    ],
  },
  "compartimentos-do-navio": {
    title: "relatórios e login na mesma API",
    pieces: {
      rel: { label: "20 relatórios", width: 108 },
      log: { label: "Login", width: 60 },
      con: { label: "Conexões", width: 82 },
      c1: { label: "Relatórios: até 2", width: 140 },
      c2: { label: "Todo o resto", width: 100 },
    },
    frames: [
      {
        good: false,
        caption: "Relatórios e login usam as mesmas conexões.",
        places: { rel: [75, 70], log: [75, 180], con: [265, 125, "lilas"] },
        links: [
          { from: "rel", to: "con", tone: "neutro" },
          { from: "log", to: "con", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Vinte relatórios ocupam todas. Ninguém consegue entrar no sistema.",
        places: { rel: [75, 70, "erro"], log: [75, 180, "erro"], con: [265, 125, "erro"] },
        links: [
          { from: "rel", to: "con", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Cada um ganha o seu compartimento.",
        places: { rel: [75, 70], log: [75, 180], c1: [265, 70, "lilas"], c2: [265, 180, "lilas"] },
        links: [
          { from: "rel", to: "c1", tone: "lilas" },
          { from: "log", to: "c2", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Os relatórios esperam a vez. O login nem percebe.",
        places: { rel: [75, 70], log: [75, 180, "verde"], c1: [265, 70], c2: [265, 180, "verde"] },
        links: [
          { from: "rel", to: "c1", tone: "neutro" },
          { from: "log", to: "c2", tone: "verde" },
        ],
      },
    ],
  },
  "rollout-gradual": {
    title: "um checkout novo chegando aos usuários",
    pieces: {
      u: { label: "Usuários", width: 80 },
      v1: { label: "Checkout antigo", width: 122 },
      v2: { label: "Checkout novo", width: 112 },
      fl: { label: "Flag", width: 50 },
    },
    frames: [
      {
        good: false,
        caption: "Deploy feito. Todos recebem a versão nova de uma vez.",
        places: { u: [65, 125], v2: [270, 125, "lilas"] },
        links: [
          { from: "u", to: "v2", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Ela tem um erro. Todos são afetados até sair outro deploy.",
        places: { u: [65, 125, "erro"], v2: [270, 125, "erro"] },
        links: [
          { from: "u", to: "v2", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Com a flag, 5% vão para a nova. O resto continua como estava.",
        places: { u: [60, 125], fl: [155, 125, "lilas"], v1: [280, 65, "verde"], v2: [280, 185, "lilas"] },
        links: [
          { from: "u", to: "fl", tone: "neutro" },
          { from: "fl", to: "v1", tone: "verde" },
          { from: "fl", to: "v2", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Deu erro? A flag volta para 0%. Em segundos, sem deploy.",
        places: { u: [60, 125], fl: [155, 125, "verde"], v1: [280, 65, "verde"], v2: [280, 185] },
        links: [
          { from: "u", to: "fl", tone: "neutro" },
          { from: "fl", to: "v1", tone: "verde" },
        ],
      },
    ],
  },
  "linhas-misturadas": {
    title: "os logs de duas requisições simultâneas",
    pieces: {
      a: { label: "Ana", width: 50 },
      b: { label: "Bruno", width: 56 },
      l1: { label: "pedido criado", width: 110 },
      l2: { label: "cobrança falhou", width: 126 },
      l3: { label: "pedido criado ", width: 117 },
      l4: { label: "cobrança ok", width: 96 },
    },
    frames: [
      {
        good: false,
        caption: "Ana e Bruno compram ao mesmo tempo. Quatro linhas de log.",
        places: { a: [60, 80], b: [60, 180], l1: [250, 45], l2: [250, 100], l3: [250, 155], l4: [250, 210] },
        links: [],
      },
      {
        good: false,
        caption: "Uma cobrança falhou. De quem? As linhas não dizem.",
        places: { a: [60, 80, "erro"], b: [60, 180, "erro"], l1: [250, 45], l2: [250, 100, "erro"], l3: [250, 155], l4: [250, 210] },
        links: [
          { from: "a", to: "l2", tone: "erro" },
          { from: "b", to: "l2", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Cada requisição recebe um id, e toda linha sai com ele.",
        places: { a: [60, 80, "lilas"], b: [60, 180], l1: [250, 45, "lilas"], l2: [250, 155], l3: [250, 210], l4: [250, 100, "lilas"] },
        links: [
          { from: "a", to: "l1", tone: "lilas" },
          { from: "a", to: "l4", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Filtrou pelo id do Bruno: está ali a história inteira.",
        places: { a: [60, 80], b: [60, 180, "verde"], l1: [250, 45], l2: [250, 155, "verde"], l3: [250, 210, "verde"], l4: [250, 100] },
        links: [
          { from: "b", to: "l3", tone: "verde" },
          { from: "b", to: "l2", tone: "verde" },
        ],
      },
    ],
  },
  "media-esconde-a-cauda": {
    title: "cem respostas da mesma rota",
    pieces: {
      r: { label: "98 em 50 ms", width: 96 },
      c: { label: "2 em 4 s", width: 76 },
      m: { label: "Média: 129 ms", width: 112 },
      p: { label: "p99: 4 s", width: 74 },
    },
    frames: [
      {
        good: false,
        caption: "Cem respostas: 98 rápidas, e 2 que levaram 4 segundos.",
        places: { r: [90, 80], c: [270, 80] },
        links: [],
      },
      {
        good: false,
        caption: "A média diz 129 ms. Parece ótimo, e ninguém investiga.",
        places: { r: [90, 80], c: [270, 80, "erro"], m: [180, 190, "erro"] },
        links: [
          { from: "r", to: "m", tone: "neutro" },
          { from: "c", to: "m", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "O histograma guarda quantas caíram em cada faixa.",
        places: { r: [90, 80, "lilas"], c: [270, 80, "lilas"] },
        links: [],
      },
      {
        good: true,
        caption: "O p99 aponta para a cauda: alguém está esperando 4 segundos.",
        places: { r: [90, 80], c: [270, 80, "verde"], p: [270, 190, "verde"] },
        links: [
          { from: "c", to: "p", tone: "verde" },
        ],
      },
    ],
  },
  "onde-foi-o-tempo": {
    title: "uma compra que levou 1,8 segundo",
    pieces: {
      req: { label: "POST /orders: 1,8 s", width: 156 },
      api: { label: "Service: 40 ms", width: 118 },
      db: { label: "Banco: 12 ms", width: 100 },
      pay: { label: "Pagamento: 1,7 s", width: 132 },
      q: { label: "?", width: 34 },
    },
    frames: [
      {
        good: false,
        caption: "O cliente reclama que a compra demora.",
        places: { req: [180, 60, "lilas"] },
        links: [],
      },
      {
        good: false,
        caption: "O log só confirma: 1,8 segundo. O time palpita que é o banco.",
        places: { req: [180, 60, "erro"], q: [180, 170, "erro"] },
        links: [
          { from: "req", to: "q", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O trace abre a requisição em trechos.",
        places: { req: [180, 50, "lilas"], api: [70, 130], db: [180, 195], pay: [285, 130] },
        links: [
          { from: "req", to: "api", tone: "lilas" },
          { from: "req", to: "db", tone: "lilas" },
          { from: "req", to: "pay", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Está ali. O banco levou 12 ms. O problema é o pagamento.",
        places: { req: [180, 50], api: [70, 130], db: [180, 195], pay: [285, 130, "verde"] },
        links: [
          { from: "req", to: "pay", tone: "verde" },
        ],
      },
    ],
  },
  "liveness-com-banco": {
    title: "três pods quando o banco oscila",
    pieces: {
      db: { label: "Banco", width: 66 },
      p1: { label: "Pod 1", width: 56 },
      p2: { label: "Pod 2", width: 56 },
      p3: { label: "Pod 3", width: 56 },
      k: { label: "Reinicia todos", width: 118 },
      b: { label: "Sem tráfego novo", width: 134 },
    },
    frames: [
      {
        good: false,
        caption: "O liveness dos três pods consulta o banco.",
        places: { db: [180, 50, "lilas"], p1: [70, 130], p2: [180, 130], p3: [290, 130] },
        links: [
          { from: "p1", to: "db", tone: "neutro" },
          { from: "p2", to: "db", tone: "neutro" },
          { from: "p3", to: "db", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "O banco oscila por 10 segundos. O Kubernetes reinicia todos de uma vez.",
        places: { db: [180, 50, "erro"], p1: [70, 130, "erro"], p2: [180, 130, "erro"], p3: [290, 130, "erro"], k: [180, 210, "erro"] },
        links: [
          { from: "k", to: "p1", tone: "erro" },
          { from: "k", to: "p2", tone: "erro" },
          { from: "k", to: "p3", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora só o readiness olha o banco. Eles saem do balanceador e continuam vivos.",
        places: { db: [180, 50], p1: [70, 130, "verde"], p2: [180, 130, "verde"], p3: [290, 130, "verde"], b: [180, 210] },
        links: [],
      },
      {
        good: true,
        caption: "O banco volta, e em segundos os três atendem de novo.",
        places: { db: [180, 50, "verde"], p1: [70, 130, "verde"], p2: [180, 130, "verde"], p3: [290, 130, "verde"] },
        links: [
          { from: "p1", to: "db", tone: "verde" },
          { from: "p2", to: "db", tone: "verde" },
          { from: "p3", to: "db", tone: "verde" },
        ],
      },
    ],
  },
  "alerta-que-ninguem-ouve": {
    title: "os alertas que chegam ao plantão",
    pieces: {
      cpu: { label: "CPU 80%", width: 74 },
      mem: { label: "Memória 70%", width: 100 },
      err: { label: "Checkout falhando", width: 140 },
      on: { label: "Plantão", width: 70 },
      pan: { label: "Painel", width: 60 },
    },
    frames: [
      {
        good: false,
        caption: "Tudo vira alerta. O plantão recebe quarenta por dia.",
        places: { cpu: [80, 50], mem: [80, 120], err: [80, 195], on: [285, 120, "lilas"] },
        links: [
          { from: "cpu", to: "on", tone: "neutro" },
          { from: "mem", to: "on", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Hoje um deles é de verdade. Ninguém olhou.",
        places: { cpu: [80, 50], mem: [80, 120], err: [80, 195, "erro"], on: [285, 120, "erro"] },
        links: [
          { from: "cpu", to: "on", tone: "neutro" },
          { from: "mem", to: "on", tone: "neutro" },
          { from: "err", to: "on", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "CPU e memória vão para o painel. Não interrompem ninguém.",
        places: { cpu: [80, 50], mem: [80, 120], err: [80, 195], on: [285, 195], pan: [285, 85, "lilas"] },
        links: [
          { from: "cpu", to: "pan", tone: "lilas" },
          { from: "mem", to: "pan", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Só toca quando o cliente é afetado. E, quando toca, alguém vai.",
        places: { cpu: [80, 50], mem: [80, 120], err: [80, 195, "verde"], on: [285, 195, "verde"], pan: [285, 85] },
        links: [
          { from: "err", to: "on", tone: "verde" },
        ],
      },
    ],
  },
  "mitigar-antes-de-entender": {
    title: "quinze minutos de um incidente",
    pieces: {
      al: { label: "14:02 alerta", width: 102 },
      in: { label: "Lendo o código", width: 116 },
      cl: { label: "Clientes sem comprar", width: 164 },
      rb: { label: "14:09 rollback", width: 116 },
      ok: { label: "14:12 no ar", width: 92 },
      pm: { label: "Amanhã: a causa", width: 122 },
    },
    frames: [
      {
        good: false,
        caption: "O alerta toca. Houve um deploy há sete minutos.",
        places: { al: [180, 60, "lilas"] },
        links: [],
      },
      {
        good: false,
        caption: "O time abre o código para entender. Enquanto isso, ninguém compra.",
        places: { al: [180, 45], in: [180, 120, "erro"], cl: [180, 200, "erro"] },
        links: [
          { from: "al", to: "in", tone: "neutro" },
          { from: "in", to: "cl", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Primeiro, volte a versão. Não é preciso saber o motivo.",
        places: { al: [80, 60], rb: [265, 60, "lilas"] },
        links: [
          { from: "al", to: "rb", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Em três minutos está no ar. A causa se procura com calma.",
        places: { al: [80, 60], rb: [265, 60], ok: [265, 130, "verde"], pm: [265, 205] },
        links: [
          { from: "al", to: "rb", tone: "neutro" },
          { from: "rb", to: "ok", tone: "verde" },
          { from: "ok", to: "pm", tone: "neutro" },
        ],
      },
    ],
  },
  "mesma-imagem": {
    title: "a mesma aplicação em homologação e produção",
    pieces: {
      c: { label: "Código", width: 62 },
      i1: { label: "Build teste", width: 92 },
      i2: { label: "Build produção", width: 116 },
      i: { label: "Imagem 1.4.2", width: 106 },
      h: { label: "Homologação", width: 100 },
      p: { label: "Produção", width: 78 },
    },
    frames: [
      {
        good: false,
        caption: "Cada ambiente tem o próprio build.",
        places: { c: [50, 125], i1: [165, 65, "lilas"], i2: [165, 185, "lilas"], h: [300, 65], p: [300, 185] },
        links: [
          { from: "c", to: "i1", tone: "neutro" },
          { from: "c", to: "i2", tone: "neutro" },
          { from: "i1", to: "h", tone: "neutro" },
          { from: "i2", to: "p", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Os testes passaram em um. Quem foi para o ar é o outro.",
        places: { c: [50, 125], i1: [165, 65, "verde"], i2: [165, 185, "erro"], h: [300, 65, "verde"], p: [300, 185, "erro"] },
        links: [
          { from: "i1", to: "h", tone: "verde" },
          { from: "i2", to: "p", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora é uma imagem só, testada em homologação.",
        places: { c: [50, 125], i: [165, 125, "lilas"], h: [300, 65, "lilas"], p: [300, 185] },
        links: [
          { from: "c", to: "i", tone: "neutro" },
          { from: "i", to: "h", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "A mesma imagem sobe em produção. Só as variáveis mudam.",
        places: { c: [50, 125], i: [165, 125, "verde"], h: [300, 65, "verde"], p: [300, 185, "verde"] },
        links: [
          { from: "i", to: "h", tone: "verde" },
          { from: "i", to: "p", tone: "verde" },
        ],
      },
    ],
  },
  "canary-decide-sozinho": {
    title: "uma versão nova recebendo tráfego",
    pieces: {
      u: { label: "Clientes", width: 74 },
      v1: { label: "v1: 0,1% de erro", width: 134 },
      v2: { label: "v2", width: 38 },
      v2e: { label: "v2: 5% de erro", width: 116 },
    },
    frames: [
      {
        good: false,
        caption: "A v2 entra no lugar da v1 para todo mundo.",
        places: { u: [65, 125], v2: [270, 125, "lilas"] },
        links: [
          { from: "u", to: "v2", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Ela tem um erro. Todos os clientes descobrem juntos.",
        places: { u: [65, 125, "erro"], v2e: [270, 125, "erro"] },
        links: [
          { from: "u", to: "v2e", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "No canary, 5% vão para a v2. As métricas são comparadas.",
        places: { u: [60, 125], v1: [265, 65, "verde"], v2: [265, 185, "lilas"] },
        links: [
          { from: "u", to: "v1", tone: "verde" },
          { from: "u", to: "v2", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "A v2 erra mais que a v1. O tráfego volta, e quase ninguém percebeu.",
        places: { u: [60, 125, "verde"], v1: [265, 65, "verde"], v2e: [265, 185] },
        links: [
          { from: "u", to: "v1", tone: "verde" },
        ],
      },
    ],
  },
  "teste-que-so-testa-o-mock": {
    title: "um teste do estorno de um pedido",
    pieces: {
      t: { label: "Teste", width: 56 },
      m: { label: "Tudo é mock", width: 98 },
      r: { label: "Regra: 7 dias", width: 109 },
      f: { label: "Pagamento fake", width: 122 },
      ok: { label: "Verde, com defeito", width: 147 },
      no: { label: "Vermelho", width: 76 },
    },
    frames: [
      {
        good: false,
        caption: "O teste troca tudo por mock, até a regra.",
        places: { t: [60, 80, "lilas"], m: [230, 80, "lilas"] },
        links: [
          { from: "t", to: "m", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Alguém quebra a regra. O teste continua verde.",
        places: { t: [60, 80], m: [230, 80, "erro"], ok: [230, 190, "erro"] },
        links: [
          { from: "t", to: "m", tone: "neutro" },
          { from: "m", to: "ok", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora a regra roda de verdade. Só o pagamento é de mentira.",
        places: { t: [60, 80], r: [200, 80, "lilas"], f: [200, 190] },
        links: [
          { from: "t", to: "r", tone: "lilas" },
          { from: "r", to: "f", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Quebrou a regra? O teste acusa na hora.",
        places: { t: [50, 80], r: [170, 80], f: [170, 190], no: [295, 80, "verde"] },
        links: [
          { from: "t", to: "r", tone: "neutro" },
          { from: "r", to: "f", tone: "neutro" },
          { from: "r", to: "no", tone: "verde" },
        ],
      },
    ],
  },
  "mock-nao-tem-constraint": {
    title: "dez compras da mesma peça",
    pieces: {
      c: { label: "10 compras", width: 88 },
      m: { label: "Map em memória", width: 122 },
      db: { label: "Postgres real", width: 108 },
      ok: { label: "Teste verde", width: 92 },
      p: { label: "Produção: −7", width: 104 },
      s: { label: "3 vendidas, 7 recusadas", width: 185 },
    },
    frames: [
      {
        good: false,
        caption: "O teste usa um Map no lugar do banco. Tudo passa.",
        places: { c: [65, 80], m: [230, 80, "lilas"], ok: [230, 190, "verde"] },
        links: [
          { from: "c", to: "m", tone: "neutro" },
          { from: "m", to: "ok", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Em produção, dez compras juntas. O estoque fica negativo.",
        places: { c: [65, 80, "erro"], m: [230, 80], p: [230, 190, "erro"] },
        links: [
          { from: "c", to: "p", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O teste sobe um Postgres de verdade, em um container.",
        places: { c: [65, 80], db: [230, 80, "lilas"] },
        links: [
          { from: "c", to: "db", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Agora ele prova que só três passam, mesmo com dez ao mesmo tempo.",
        places: { c: [65, 80], db: [230, 80, "verde"], s: [230, 190, "verde"] },
        links: [
          { from: "c", to: "db", tone: "neutro" },
          { from: "db", to: "s", tone: "verde" },
        ],
      },
    ],
  },
  "pecas-certas-montagem-errada": {
    title: "uma rota que alguém esqueceu de proteger",
    pieces: {
      r: { label: "Requisição", width: 86 },
      g: { label: "Guard: ok", width: 80 },
      c: { label: "Controller: ok", width: 117 },
      d: { label: "Dados", width: 56 },
    },
    frames: [
      {
        good: false,
        caption: "Guard e controller têm testes, e os dois passam.",
        places: { r: [60, 125], g: [175, 60, "verde"], c: [270, 125, "verde"], d: [270, 205] },
        links: [],
      },
      {
        good: false,
        caption: "Mas ninguém ligou um ao outro. A rota está aberta.",
        places: { r: [60, 125, "erro"], g: [175, 60], c: [270, 125, "erro"], d: [270, 205, "erro"] },
        links: [
          { from: "r", to: "c", tone: "erro" },
          { from: "c", to: "d", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O teste E2E entra pela porta da frente, sem login, e acusa.",
        places: { r: [60, 125, "lilas"], g: [175, 60], c: [270, 125, "lilas"], d: [270, 205] },
        links: [
          { from: "r", to: "c", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Com o guard ligado, a requisição para nele: 401.",
        places: { r: [60, 125], g: [175, 60, "verde"], c: [270, 125], d: [270, 205] },
        links: [
          { from: "r", to: "g", tone: "verde" },
        ],
      },
    ],
  },
  "campo-renomeado": {
    title: "o aplicativo e a API",
    pieces: {
      app: { label: "App: lê total", width: 109 },
      api: { label: "API: total", width: 86 },
      api2: { label: "API: amount", width: 96 },
      k: { label: "Contrato", width: 74 },
    },
    frames: [
      {
        good: false,
        caption: "O aplicativo lê o campo total. A API devolve total.",
        places: { app: [80, 80], api: [270, 80, "lilas"] },
        links: [
          { from: "app", to: "api", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "A API renomeia. Os testes dos dois passam, e juntos eles quebram.",
        places: { app: [80, 80, "erro"], api2: [270, 80, "erro"] },
        links: [
          { from: "app", to: "api2", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O aplicativo registra o que usa em um contrato.",
        places: { app: [80, 80, "lilas"], api2: [270, 80], k: [175, 190, "lilas"] },
        links: [
          { from: "app", to: "k", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "A API confere antes de publicar. A mudança não passa.",
        places: { app: [80, 80, "verde"], api2: [270, 80, "erro"], k: [175, 190, "verde"] },
        links: [
          { from: "app", to: "k", tone: "neutro" },
          { from: "k", to: "api2", tone: "verde" },
        ],
      },
    ],
  },
  "piramide-invertida": {
    title: "o tempo que os testes levam",
    pieces: {
      e: { label: "300 E2E", width: 74 },
      u: { label: "20 unitários", width: 100 },
      t: { label: "40 minutos", width: 90 },
      u2: { label: "900 unitários", width: 108 },
      i: { label: "120 integração", width: 116 },
      e2: { label: "15 E2E", width: 66 },
      t2: { label: "4 minutos", width: 82 },
    },
    frames: [
      {
        good: false,
        caption: "Quase tudo é E2E. Quase nada é unitário.",
        places: { e: [110, 70, "lilas"], u: [110, 180] },
        links: [],
      },
      {
        good: false,
        caption: "Leva 40 minutos, falha às vezes, e ninguém sabe o motivo.",
        places: { e: [110, 70, "erro"], u: [110, 180], t: [275, 70, "erro"] },
        links: [
          { from: "e", to: "t", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Cada teste desce para o nível mais barato que prova o mesmo.",
        places: { e2: [110, 55], i: [110, 125, "lilas"], u2: [110, 195, "lilas"] },
        links: [],
      },
      {
        good: true,
        caption: "Quatro minutos. E a falha aponta a linha.",
        places: { e2: [110, 55, "verde"], i: [110, 125, "verde"], u2: [110, 195, "verde"], t2: [275, 125, "verde"] },
        links: [
          { from: "i", to: "t2", tone: "verde" },
        ],
      },
    ],
  },
  "revisao-sobre-aspas": {
    title: "os comentários de uma revisão de código",
    pieces: {
      pr: { label: "Pull request", width: 102 },
      a: { label: "Use aspas simples", width: 140 },
      b: { label: "Falta um espaço", width: 124 },
      d: { label: "Pagamento em dobro", width: 146 },
      r: { label: "Revisor", width: 68 },
      m: { label: "Prettier + ESLint", width: 140 },
    },
    frames: [
      {
        good: false,
        caption: "Doze comentários na revisão. Todos sobre aspas e espaços.",
        places: { pr: [70, 125, "lilas"], a: [260, 80], b: [260, 170] },
        links: [
          { from: "pr", to: "a", tone: "neutro" },
          { from: "pr", to: "b", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Enquanto isso, um defeito de verdade passou sem ninguém ver.",
        places: { pr: [70, 125], a: [260, 50], b: [260, 120], d: [260, 200, "erro"] },
        links: [
          { from: "pr", to: "d", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O estilo vira tarefa da máquina, antes da revisão.",
        places: { pr: [70, 80], m: [255, 80, "lilas"] },
        links: [
          { from: "pr", to: "m", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Sobra atenção para o que importa.",
        places: { pr: [70, 80], m: [255, 80, "verde"], r: [70, 195, "verde"], d: [250, 195, "verde"] },
        links: [
          { from: "m", to: "pr", tone: "neutro" },
          { from: "pr", to: "r", tone: "neutro" },
          { from: "r", to: "d", tone: "verde" },
        ],
      },
    ],
  },
  "dependencia-da-dependencia": {
    title: "o que vem junto com um pacote",
    pieces: {
      app: { label: "Sua API", width: 70 },
      p: { label: "Pacote A", width: 76 },
      q: { label: "Pacote B", width: 76 },
      f: { label: "Falha conhecida", width: 124 },
      s: { label: "Scan no CI", width: 86 },
    },
    frames: [
      {
        good: false,
        caption: "Você instalou um pacote. Ele trouxe outros junto.",
        places: { app: [60, 80, "lilas"], p: [180, 80], q: [300, 80] },
        links: [
          { from: "app", to: "p", tone: "neutro" },
          { from: "p", to: "q", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Um deles tem uma falha publicada. Você nem sabia que ele existia.",
        places: { app: [60, 80, "erro"], p: [180, 80, "erro"], q: [300, 80, "erro"], f: [280, 180, "erro"] },
        links: [
          { from: "app", to: "p", tone: "erro" },
          { from: "p", to: "q", tone: "erro" },
          { from: "q", to: "f", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O scan lê a árvore inteira, a cada mudança.",
        places: { app: [60, 80], p: [180, 80], q: [300, 80], s: [180, 190, "lilas"] },
        links: [
          { from: "s", to: "app", tone: "lilas" },
          { from: "s", to: "p", tone: "lilas" },
          { from: "s", to: "q", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "A versão corrigida entra antes de alguém explorar.",
        places: { app: [60, 80, "verde"], p: [180, 80, "verde"], q: [300, 80, "verde"], s: [180, 190, "verde"] },
        links: [
          { from: "app", to: "p", tone: "verde" },
          { from: "p", to: "q", tone: "verde" },
        ],
      },
    ],
  },
  "etiqueta-e-leitor": {
    title: "uma rota marcada com @Permissions",
    pieces: {
      u: { label: "Visitante", width: 80 },
      r: { label: "@Permissions", width: 108 },
      m: { label: "refund()", width: 74 },
      g: { label: "Guard", width: 58 },
      no: { label: "403", width: 44 },
    },
    frames: [
      {
        good: false,
        caption: "A rota tem a etiqueta. Parece protegida.",
        places: { u: [60, 125], r: [260, 65, "lilas"], m: [260, 125] },
        links: [],
      },
      {
        good: false,
        caption: "Mas ninguém lê a etiqueta. O visitante entra.",
        places: { u: [60, 125, "erro"], r: [260, 65], m: [260, 125, "erro"] },
        links: [
          { from: "u", to: "m", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O guard é quem lê, e compara com o usuário.",
        places: { u: [55, 125], g: [155, 125, "lilas"], r: [275, 65, "lilas"], m: [275, 125] },
        links: [
          { from: "u", to: "g", tone: "neutro" },
          { from: "g", to: "r", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Não tem a permissão? Para ali mesmo.",
        places: { u: [55, 125], g: [155, 125, "verde"], r: [275, 65], m: [275, 125], no: [155, 205, "verde"] },
        links: [
          { from: "u", to: "g", tone: "neutro" },
          { from: "g", to: "no", tone: "verde" },
        ],
      },
    ],
  },
  "um-guard-varias-etiquetas": {
    title: "três rotas com regras parecidas",
    pieces: {
      a: { label: "Rota A", width: 60 },
      b: { label: "Rota B", width: 60 },
      c: { label: "Rota C", width: 60 },
      ga: { label: "AdminGuard", width: 96 },
      gb: { label: "FinanceGuard", width: 108 },
      gc: { label: "SupportGuard", width: 108 },
      g: { label: "PermissionsGuard", width: 132 },
    },
    frames: [
      {
        good: false,
        caption: "Cada rota ganhou o seu guard, copiado do anterior.",
        places: { a: [60, 60], b: [60, 125], c: [60, 190], ga: [260, 60, "lilas"], gb: [260, 125, "lilas"], gc: [260, 190, "lilas"] },
        links: [
          { from: "a", to: "ga", tone: "neutro" },
          { from: "b", to: "gb", tone: "neutro" },
          { from: "c", to: "gc", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Um defeito foi corrigido em dois. O terceiro ficou para trás.",
        places: { a: [60, 60], b: [60, 125], c: [60, 190, "erro"], ga: [260, 60], gb: [260, 125], gc: [260, 190, "erro"] },
        links: [
          { from: "a", to: "ga", tone: "neutro" },
          { from: "b", to: "gb", tone: "neutro" },
          { from: "c", to: "gc", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Um guard só, e cada rota diz do que precisa.",
        places: { a: [60, 60], b: [60, 125], c: [60, 190], g: [260, 125, "lilas"] },
        links: [
          { from: "a", to: "g", tone: "lilas" },
          { from: "b", to: "g", tone: "lilas" },
          { from: "c", to: "g", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Corrigiu uma vez, corrigiu nas três.",
        places: { a: [60, 60, "verde"], b: [60, 125, "verde"], c: [60, 190, "verde"], g: [260, 125, "verde"] },
        links: [
          { from: "a", to: "g", tone: "verde" },
          { from: "b", to: "g", tone: "verde" },
          { from: "c", to: "g", tone: "verde" },
        ],
      },
    ],
  },
  "modulo-com-configuracao": {
    title: "um módulo de SMS em dois projetos",
    pieces: {
      a: { label: "Loja", width: 50 },
      b: { label: "Clínica", width: 66 },
      m1: { label: "SMS: chave da loja", width: 146 },
      m2: { label: "SMS: cópia", width: 92 },
      m: { label: "SmsModule", width: 90 },
    },
    frames: [
      {
        good: false,
        caption: "O módulo de SMS nasceu na loja, com a chave dela dentro.",
        places: { a: [60, 70], m1: [250, 70, "lilas"] },
        links: [
          { from: "a", to: "m1", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "A clínica precisa de SMS. Copia o módulo e troca a chave.",
        places: { a: [60, 70], m1: [250, 70, "erro"], b: [60, 180], m2: [250, 180, "erro"] },
        links: [
          { from: "a", to: "m1", tone: "neutro" },
          { from: "b", to: "m2", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O módulo deixa de saber a chave. Ela chega de fora.",
        places: { a: [60, 70], b: [60, 180], m: [260, 125, "lilas"] },
        links: [
          { from: "a", to: "m", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Um módulo só, e cada projeto passa a sua configuração.",
        places: { a: [60, 70, "verde"], b: [60, 180, "verde"], m: [260, 125, "verde"] },
        links: [
          { from: "a", to: "m", tone: "verde" },
          { from: "b", to: "m", tone: "verde" },
        ],
      },
    ],
  },
  "token-e-implementacao": {
    title: "um service que cobra o cliente",
    pieces: {
      s: { label: "OrdersService", width: 112 },
      st: { label: "Stripe", width: 60 },
      t: { label: "PaymentGateway", width: 124 },
      sb: { label: "Sandbox", width: 70 },
    },
    frames: [
      {
        good: false,
        caption: "O service cria o Stripe com new.",
        places: { s: [80, 125], st: [270, 125, "lilas"] },
        links: [
          { from: "s", to: "st", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Nos testes, ele cobra um cartão de verdade.",
        places: { s: [80, 125, "erro"], st: [270, 125, "erro"] },
        links: [
          { from: "s", to: "st", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Agora ele pede pelo token. O container decide o que entregar.",
        places: { s: [80, 55], t: [80, 140, "lilas"], st: [280, 85], sb: [280, 195] },
        links: [
          { from: "s", to: "t", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Em teste, o Sandbox. Em produção, o Stripe. O service não muda.",
        places: { s: [80, 55, "verde"], t: [80, 140, "verde"], st: [280, 85], sb: [280, 195, "verde"] },
        links: [
          { from: "s", to: "t", tone: "verde" },
          { from: "t", to: "sb", tone: "verde" },
        ],
      },
    ],
  },
  "registro-automatico": {
    title: "tarefas administrativas espalhadas pelo sistema",
    pieces: {
      a: { label: "Relatórios", width: 86 },
      b: { label: "Sessões", width: 70 },
      c: { label: "Catálogo", width: 74 },
      r: { label: "Registro", width: 74 },
    },
    frames: [
      {
        good: false,
        caption: "Cada tarefa nova precisa ser incluída na lista, à mão.",
        places: { a: [70, 60], b: [70, 125], c: [70, 190], r: [270, 125, "lilas"] },
        links: [
          { from: "a", to: "r", tone: "neutro" },
          { from: "b", to: "r", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Alguém criou a do catálogo e esqueceu a lista. Ela nunca roda.",
        places: { a: [70, 60], b: [70, 125], c: [70, 190, "erro"], r: [270, 125, "erro"] },
        links: [
          { from: "a", to: "r", tone: "neutro" },
          { from: "b", to: "r", tone: "neutro" },
        ],
      },
      {
        good: true,
        caption: "Ao iniciar, o registro sai procurando quem tem a etiqueta.",
        places: { a: [70, 60], b: [70, 125], c: [70, 190], r: [270, 125, "lilas"] },
        links: [
          { from: "r", to: "a", tone: "lilas" },
          { from: "r", to: "b", tone: "lilas" },
          { from: "r", to: "c", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Achou as três. A próxima entra sozinha.",
        places: { a: [70, 60, "verde"], b: [70, 125, "verde"], c: [70, 190, "verde"], r: [270, 125, "verde"] },
        links: [
          { from: "a", to: "r", tone: "verde" },
          { from: "b", to: "r", tone: "verde" },
          { from: "c", to: "r", tone: "verde" },
        ],
      },
    ],
  },
  "singleton-com-usuario": {
    title: "duas requisições no mesmo service",
    pieces: {
      a: { label: "Ana", width: 50 },
      b: { label: "Bruno", width: 56 },
      s: { label: "this.user", width: 80 },
      ca: { label: "Contexto da Ana", width: 128 },
      cb: { label: "Contexto do Bruno", width: 140 },
      v: { label: "Bruno", width: 56 },
    },
    frames: [
      {
        good: false,
        caption: "A requisição da Ana guarda o usuário no service.",
        places: { a: [60, 70, "lilas"], b: [60, 180], s: [240, 125, "lilas"] },
        links: [
          { from: "a", to: "s", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Bruno chega no meio e sobrescreve. A Ana recebe os dados dele.",
        places: { a: [60, 70, "erro"], b: [60, 180], s: [240, 125, "erro"], v: [240, 210, "erro"] },
        links: [
          { from: "b", to: "s", tone: "erro" },
          { from: "s", to: "a", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Cada requisição ganha o seu contexto.",
        places: { a: [60, 70], b: [60, 180], ca: [245, 70, "lilas"], cb: [245, 180, "lilas"] },
        links: [
          { from: "a", to: "ca", tone: "lilas" },
          { from: "b", to: "cb", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O service continua um só, e cada um vê apenas o que é seu.",
        places: { a: [60, 70, "verde"], b: [60, 180, "verde"], ca: [245, 70, "verde"], cb: [245, 180, "verde"] },
        links: [
          { from: "ca", to: "a", tone: "verde" },
          { from: "cb", to: "b", tone: "verde" },
        ],
      },
    ],
  },
  "troca-antes-de-ligar": {
    title: "um teste que monta a aplicação",
    pieces: {
      t: { label: "Teste", width: 56 },
      app: { label: "AppModule", width: 92 },
      pay: { label: "Pagamento real", width: 120 },
      fk: { label: "Pagamento fake", width: 122 },
      ok: { label: "Montou", width: 64 },
    },
    frames: [
      {
        good: false,
        caption: "O teste monta a aplicação inteira.",
        places: { t: [50, 80, "lilas"], app: [170, 80, "lilas"], pay: [270, 190] },
        links: [
          { from: "t", to: "app", tone: "neutro" },
          { from: "app", to: "pay", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Junto vem o pagamento real. O teste liga para fora.",
        places: { t: [50, 80, "erro"], app: [170, 80], pay: [270, 190, "erro"] },
        links: [
          { from: "t", to: "app", tone: "neutro" },
          { from: "app", to: "pay", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "Antes de ligar, o overrideProvider troca só essa peça.",
        places: { t: [50, 80, "lilas"], app: [170, 80], fk: [270, 190, "lilas"] },
        links: [
          { from: "t", to: "app", tone: "neutro" },
          { from: "app", to: "fk", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "O resto é o de verdade. Se montou aqui, monta no deploy.",
        places: { t: [50, 80], app: [170, 80, "verde"], fk: [270, 190, "verde"], ok: [295, 80, "verde"] },
        links: [
          { from: "t", to: "app", tone: "neutro" },
          { from: "app", to: "fk", tone: "neutro" },
          { from: "app", to: "ok", tone: "verde" },
        ],
      },
    ],
  },
  "adapter-no-meio": {
    title: "um controller e o servidor HTTP",
    pieces: {
      c: { label: "Controller", width: 84 },
      ex: { label: "Express", width: 68 },
      fa: { label: "Fastify", width: 64 },
      ad: { label: "Adapter", width: 70 },
    },
    frames: [
      {
        good: false,
        caption: "O controller usa o @Res() do Express direto.",
        places: { c: [80, 125], ex: [280, 125, "lilas"] },
        links: [
          { from: "c", to: "ex", tone: "neutro" },
        ],
      },
      {
        good: false,
        caption: "Trocou para o Fastify. O res é outro, e o controller quebra.",
        places: { c: [80, 125, "erro"], ex: [280, 70], fa: [280, 185, "erro"] },
        links: [
          { from: "c", to: "fa", tone: "erro" },
        ],
      },
      {
        good: true,
        caption: "O controller só devolve um valor. Quem responde é o adapter.",
        places: { c: [60, 125], ad: [175, 125, "lilas"], ex: [290, 70], fa: [290, 185] },
        links: [
          { from: "c", to: "ad", tone: "lilas" },
        ],
      },
      {
        good: true,
        caption: "Trocar o servidor é trocar uma linha no main.ts.",
        places: { c: [60, 125, "verde"], ad: [175, 125, "verde"], ex: [290, 70], fa: [290, 185, "verde"] },
        links: [
          { from: "c", to: "ad", tone: "verde" },
          { from: "ad", to: "fa", tone: "verde" },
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
