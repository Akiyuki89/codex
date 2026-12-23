import type { Concept } from "../types";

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
