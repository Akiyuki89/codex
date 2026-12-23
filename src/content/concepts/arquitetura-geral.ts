import type { ConceptMap } from "../types";

export const arquiteturaGeral = {
  "arquitetura-em-camadas": {
    slug: "arquitetura-em-camadas",
    title: "Arquitetura em camadas",
    domain: "arquitetura-de-software",
    aliases: ["Layered architecture", "Camadas", "Separação de responsabilidades"],
    keywords: ["controlador", "serviço", "repositório", "domínio", "Clean Architecture", "hexagonal"],
    summary: "Separa entrada, regras de negócio e acesso a dados, com dependências em uma só direção.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Entrada", detail: "Traduz HTTP em uma chamada." },
        { title: "Negócio", detail: "Decide, sem saber de HTTP nem de SQL." },
        { title: "Dados", detail: "Busca e grava." },
      ],
    },
    visualCaption: "A regra fica no centro e pode ser testada sem servidor nem banco.",
    whatItIs: ["A arquitetura em camadas agrupa o código por responsabilidade. Uma divisão comum tem apresentação, negócio e dados. Variações como a hexagonal fazem a regra de negócio definir interfaces que as bordas implementam."],
    problem: ["Quando uma rota lê a requisição, calcula o desconto e monta o SQL no mesmo lugar, não dá para testar o cálculo sozinho nem usá-lo em outro ponto."],
    howItWorks: [
      "A entrada valida o formato e chama a camada de negócio.",
      "O negócio aplica as regras e pede dados por uma interface.",
      "A camada de dados implementa essa interface.",
      "A resposta volta, e a entrada a converte no formato do cliente.",
    ],
    whenToUse: ["Aplicações com regras que precisam de testes.", "Sistemas em que a mesma regra atende a uma API e a uma tarefa agendada."],
    limitations: ["Em um cadastro simples, camadas que só repassam chamadas são burocracia.", "Dividir pastas por camada espalha cada funcionalidade. Agrupar por assunto e usar camadas dentro dele costuma escalar melhor."],
    example: {
      intro: "A regra de desconto depende de uma interface, não do banco.",
      samples: [{ language: "TypeScript", code: `interface RepositorioDeClientes {
  totalDeCompras(id: number): number;
}

function calcularDesconto(repositorio: RepositorioDeClientes, id: number): number {
  return repositorio.totalDeCompras(id) >= 10 ? 0.1 : 0;
}

const emMemoria: RepositorioDeClientes = {
  totalDeCompras: (id) => (id === 1 ? 12 : 3),
};

console.log(calcularDesconto(emMemoria, 1));
console.log(calcularDesconto(emMemoria, 2));` }],
      result: "0.1\n0",
      explanation: "A versão em memória serve ao teste. Em produção, outra implementação consultaria o banco, sem mudar a regra.",
    },
    commonMistake: {
      title: "Deixar detalhes de HTTP entrarem na regra",
      description: "Uma função de negócio que recebe o objeto da requisição ou devolve o status 404 só funciona dentro do servidor web. Receba valores simples e deixe a entrada traduzir o resultado.",
    },
    related: ["injecao-de-dependencia", "modulos-do-nestjs", "monolito-e-microsservicos"],
  },
  "circuit-breaker": {
    slug: "circuit-breaker",
    title: "Circuit breaker",
    domain: "arquitetura-de-software",
    aliases: ["Disjuntor", "Padrão circuit breaker"],
    keywords: ["resiliência", "falha em cascata", "timeout", "retentativa", "sistemas distribuídos"],
    summary: "Interrompe temporariamente as chamadas a um serviço que está falhando.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Fechado", detail: "As chamadas passam, e as falhas são contadas." },
        { title: "Aberto", detail: "Falha na hora, sem chamar o serviço." },
        { title: "Meio aberto", detail: "Um teste decide se fecha ou abre de novo." },
      ],
    },
    visualCaption: "Como em um disjuntor elétrico, aberto significa que nada passa.",
    whatItIs: ["Circuit breaker é um padrão que envolve chamadas a outro serviço e acompanha as falhas. Passado um limite, ele responde com erro imediatamente por um tempo, sem insistir."],
    problem: ["Se um serviço lento prende todas as conexões de quem o chama, a falha se espalha. Insistir também impede que ele se recupere. O disjuntor corta a sobrecarga e libera recursos."],
    howItWorks: [
      "Fechado: as chamadas passam, e as falhas são contadas.",
      "Ao atingir o limite, abre e recusa novas chamadas.",
      "Depois de um intervalo, fica meio aberto e permite um teste.",
      "Se o teste funcionar, fecha. Se falhar, abre de novo.",
    ],
    whenToUse: ["Chamadas a serviços externos ou a outros microsserviços.", "Quando existe uma alternativa, como um valor em cache."],
    limitations: ["Não substitui tempo limite: sem ele, uma chamada pendurada nunca conta como falha.", "Limites mal ajustados abrem por pouca coisa ou tarde demais.", "Cada instância costuma ter o próprio estado."],
    example: {
      intro: "Uma versão mínima que abre depois de duas falhas seguidas.",
      samples: [{ language: "TypeScript", code: `class Disjuntor {
  #falhas = 0;
  #abertoAte = 0;

  constructor(private limite: number, private pausaMs: number) {}

  async executar<T>(acao: () => Promise<T>, agora = Date.now()): Promise<T> {
    if (agora < this.#abertoAte) throw new Error("circuito aberto");
    try {
      const resultado = await acao();
      this.#falhas = 0;
      return resultado;
    } catch (erro) {
      this.#falhas += 1;
      if (this.#falhas >= this.limite) this.#abertoAte = agora + this.pausaMs;
      throw erro;
    }
  }
}

const disjuntor = new Disjuntor(2, 1000);
const comFalha = async () => {
  throw new Error("serviço fora do ar");
};
const normal = async () => "ok";

for (const [acao, instante] of [
  [comFalha, 0],
  [comFalha, 10],
  [normal, 20],
  [normal, 2000],
] as const) {
  try {
    console.log(await disjuntor.executar<string>(acao, instante));
  } catch (erro) {
    console.log((erro as Error).message);
  }
}` }],
      result: "serviço fora do ar\nserviço fora do ar\ncircuito aberto\nok",
      explanation: "A terceira chamada é recusada sem tentar, embora o serviço já tivesse voltado. Depois da pausa, uma tentativa funciona e zera a contagem. Em produção, prefira uma biblioteca mantida.",
    },
    commonMistake: {
      title: "Contar erros do cliente como falha do serviço",
      description: "Uma resposta 400 ou 404 indica problema no pedido, não no serviço. Conte tempo esgotado, falha de conexão e erros 5xx.",
    },
    related: ["idempotencia", "promises-e-async-await", "monolito-e-microsservicos"],
  },
} satisfies ConceptMap;
