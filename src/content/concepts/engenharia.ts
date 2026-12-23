import type { Concept } from "../types";

export const idempotencia: Concept = {
  slug: "idempotencia",
  title: "Idempotência",
  domain: "arquitetura-de-software",
  aliases: ["Idempotente", "Idempotency", "Chave de idempotência"],
  keywords: ["sistemas distribuídos", "retentativa", "retry", "duplicata", "falha de rede", "pagamento", "pelo menos uma vez"],
  summary: "Garante que repetir uma operação tenha o mesmo efeito de executá-la uma única vez.",
  visual: "idempotencia",
  visualCaption:
    "A primeira resposta se perde. O cliente repete com a mesma chave, e o servidor devolve o resultado guardado sem cobrar de novo.",
  whatItIs: [
    "Uma operação é idempotente quando executá-la várias vezes deixa o sistema no mesmo estado que executá-la uma vez. “Definir o status como pago” é idempotente. “Somar 10 ao saldo” não é.",
  ],
  problem: [
    "Quando uma requisição expira, o cliente não sabe se ela falhou antes ou depois de ser processada. Desistir pode perder a operação, e repetir pode cobrar duas vezes. Com idempotência, repetir é seguro.",
  ],
  howItWorks: [
    "O cliente gera uma chave única para a intenção, por exemplo, pagar o pedido 42.",
    "Ele envia a mesma chave em todas as tentativas dessa intenção.",
    "O servidor registra a chave junto com o efeito da operação, de forma atômica.",
    "Se a chave já existir, o servidor devolve o resultado guardado e não executa outra vez.",
  ],
  whenToUse: [
    "Pagamentos, pedidos e qualquer operação que não pode ser duplicada.",
    "Consumidores de mensagens com entrega “pelo menos uma vez”.",
    "Tarefas automáticas que podem ser reiniciadas no meio.",
  ],
  limitations: [
    "É preciso guardar as chaves e definir por quanto tempo elas valem.",
    "Verificar e gravar a chave deve ser atômico. Caso contrário, duas requisições simultâneas passam pela verificação.",
    "A resposta pode variar e a operação continuar idempotente. O que importa é o efeito no estado.",
  ],
  example: {
    intro: "Um serviço de cobrança guarda o resultado de cada chave. O exemplo usa memória. Em produção, use um armazenamento durável com restrição de unicidade.",
    samples: [
      {
        language: "TypeScript",
        code: `const processadas = new Map<string, string>();
let totalCobrado = 0;

function cobrar(chave: string, valor: number): string {
  const anterior = processadas.get(chave);
  if (anterior !== undefined) return anterior;

  totalCobrado += valor;
  const recibo = \`recibo-\${processadas.size + 1}\`;
  processadas.set(chave, recibo);
  return recibo;
}

console.log(cobrar("pedido-42", 150));
console.log(cobrar("pedido-42", 150)); // nova tentativa
console.log(totalCobrado);`,
      },
    ],
    result: "recibo-1\nrecibo-1\n150",
    explanation:
      "A segunda chamada encontra a chave e devolve o mesmo recibo. O total cobrado continua em 150.",
  },
  commonMistake: {
    title: "Gerar uma chave nova a cada tentativa",
    description:
      "Se a chave é criada dentro da função que repete a requisição, cada tentativa parece uma operação inédita. Gere a chave uma vez, antes da primeira tentativa, e reutilize-a.",
    sample: {
      language: "TypeScript",
      code: `// Errado: cada volta do laço usa outra chave
for (let i = 0; i < 3; i++) {
  await cobrar(crypto.randomUUID(), 150);
}`,
    },
  },
  related: ["arquitetura-orientada-a-eventos", "http", "programacao-funcional"],
};
