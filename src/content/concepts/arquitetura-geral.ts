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
} satisfies ConceptMap;
