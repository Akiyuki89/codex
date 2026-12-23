import type { Concept } from "../types";

export const eventos: Concept = {
  slug: "arquitetura-orientada-a-eventos",
  title: "Arquitetura orientada a eventos",
  domain: "arquitetura-de-software",
  aliases: ["EDA", "Event-Driven Architecture", "Event driven", "Orientada a eventos"],
  keywords: ["evento", "broker", "publicação", "assinatura", "pub/sub", "fila", "tópico", "assíncrono", "mensageria", "Kafka", "RabbitMQ"],
  summary: "Componentes publicam fatos que aconteceram, e os interessados reagem sem que o produtor os conheça.",
  visual: "eventos",
  visualCaption:
    "Simulação local de publicação e assinatura. Cada assinatura recebe a própria cópia do evento.",
  whatItIs: [
    "Um evento registra algo que já aconteceu, como `PedidoCriado`. Nessa arquitetura, um produtor publica o evento em um broker, e cada consumidor inscrito o recebe e decide o que fazer.",
    "O produtor não sabe quantos consumidores existem nem espera que eles terminem.",
  ],
  problem: [
    "Se o serviço de pedidos chamasse diretamente notificações e estoque, precisaria conhecer cada um e esperar por eles. Uma falha no envio de e-mail poderia impedir a venda. Com eventos, o pedido é registrado e as reações acontecem depois, cada uma no seu ritmo.",
  ],
  howItWorks: [
    "O serviço de pedidos grava o pedido e publica `PedidoCriado` em um tópico.",
    "O broker guarda o evento e identifica as assinaturas do tópico.",
    "Cada assinatura recebe uma cópia: uma para notificações, outra para estoque.",
    "Cada consumidor processa e confirma o recebimento. Sem confirmação, o broker pode entregar de novo.",
  ],
  whenToUse: [
    "Vários componentes precisam reagir ao mesmo acontecimento.",
    "A reação pode acontecer alguns instantes depois.",
    "É preciso absorver picos, deixando o trabalho acumular no broker até ser processado.",
  ],
  limitations: [
    "Os dados ficam consistentes com atraso. O estoque pode levar um tempo para refletir o pedido.",
    "É comum a entrega ser “pelo menos uma vez”. O consumidor pode receber duplicatas e deve ser idempotente.",
    "Seguir um fluxo entre vários serviços exige rastreamento e bons registros.",
    "O broker passa a ser uma peça crítica para operar e monitorar.",
    "Se quem chama precisa da resposta na hora, uma requisição direta é mais simples.",
  ],
  example: {
    intro: "Um broker mínimo em memória, com duas assinaturas para o mesmo evento. Um broker real também persiste e reentrega as mensagens.",
    samples: [
      {
        language: "TypeScript",
        code: `interface PedidoCriado {
  pedidoId: number;
}

type Consumidor = (evento: PedidoCriado) => void;

class Broker {
  #assinaturas: Consumidor[] = [];

  assinar(consumidor: Consumidor): void {
    this.#assinaturas.push(consumidor);
  }

  publicar(evento: PedidoCriado): void {
    for (const entregar of this.#assinaturas) {
      entregar({ ...evento });
    }
  }
}

const broker = new Broker();
broker.assinar((e) => console.log(\`Notificações: avisar pedido \${e.pedidoId}\`));
broker.assinar((e) => console.log(\`Estoque: reservar pedido \${e.pedidoId}\`));

broker.publicar({ pedidoId: 42 });`,
      },
    ],
    result: "Notificações: avisar pedido 42\nEstoque: reservar pedido 42",
    explanation:
      "O código que publica não menciona nenhum consumidor. Para incluir um serviço de faturamento, bastaria uma nova assinatura. Aqui a entrega é síncrona, para manter o exemplo curto.",
  },
  commonMistake: {
    title: "Colocar consumidores diferentes na mesma fila",
    description:
      "Em uma fila com consumidores concorrentes, cada mensagem vai para apenas um deles. Se notificações e estoque dividirem a mesma fila, cada um verá só parte dos pedidos. Dê uma assinatura independente a cada finalidade e use concorrência apenas entre instâncias do mesmo serviço.",
  },
  related: ["idempotencia", "api-gateway", "http"],
};

export const apiGateway: Concept = {
  slug: "api-gateway",
  title: "API Gateway",
  domain: "arquitetura-de-software",
  aliases: ["Gateway", "Gateway de API"],
  keywords: ["roteamento", "microsserviços", "autenticação", "rate limit", "proxy reverso", "entrada única"],
  summary: "Ponto de entrada único que recebe as requisições dos clientes e as encaminha aos serviços certos.",
  visual: "gateway",
  visualCaption: "O cliente conhece um só endereço. O gateway decide qual serviço atende cada rota.",
  whatItIs: [
    "Um API Gateway é um componente posicionado entre os clientes e os serviços internos. Ele recebe cada requisição, aplica regras comuns e a encaminha ao serviço responsável.",
  ],
  problem: [
    "Sem ele, o aplicativo precisa conhecer o endereço de cada serviço, e cada serviço precisa repetir tarefas como validar credenciais e limitar requisições. Qualquer reorganização interna afeta os clientes.",
  ],
  howItWorks: [
    "O cliente envia a requisição ao endereço público do gateway.",
    "O gateway aplica políticas comuns, como autenticação e limite de requisições.",
    "Ele compara o caminho com a tabela de rotas e escolhe o serviço.",
    "A requisição é encaminhada, e a resposta volta ao cliente pelo mesmo caminho.",
  ],
  whenToUse: [
    "Vários serviços precisam ser expostos por um endereço só.",
    "Há políticas comuns a aplicar de forma uniforme.",
    "A organização interna muda com frequência e não deve afetar os clientes.",
  ],
  limitations: [
    "Acrescenta um salto de rede e, portanto, latência.",
    "Pode se tornar um ponto único de falha. Exige mais de uma instância e monitoramento.",
    "Em uma aplicação com um só serviço, costuma ser complexidade sem retorno.",
  ],
  example: {
    intro: "A decisão central de um gateway: escolher o serviço pelo prefixo do caminho.",
    samples: [
      {
        language: "TypeScript",
        code: `const rotas = [
  { prefixo: "/pedidos", servico: "http://pedidos.interno" },
  { prefixo: "/clientes", servico: "http://clientes.interno" },
];

function encaminhar(caminho: string): string {
  const rota = rotas.find(
    ({ prefixo }) => caminho === prefixo || caminho.startsWith(prefixo + "/"),
  );
  return rota ? rota.servico + caminho : "404 Not Found";
}

console.log(encaminhar("/pedidos/42"));
console.log(encaminhar("/pagamentos/7"));`,
      },
    ],
    result: "http://pedidos.interno/pedidos/42\n404 Not Found",
    explanation:
      "O caminho `/pedidos/42` corresponde à primeira rota. Não há rota para pagamentos, então o próprio gateway responde 404 sem acionar nenhum serviço.",
  },
  commonMistake: {
    title: "Colocar regra de negócio no gateway",
    description:
      "Calcular desconto ou validar estoque no gateway faz cada mudança de produto depender dele, e o componente vira um gargalo para todas as equipes. Mantenha ali só o que é comum a todas as rotas. Cada serviço também continua responsável por autorizar o acesso aos próprios dados.",
  },
  related: ["http", "arquitetura-orientada-a-eventos", "conteineres"],
};
