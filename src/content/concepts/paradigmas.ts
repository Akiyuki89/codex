import type { Concept } from "../types";

export const poo: Concept = {
  slug: "programacao-orientada-a-objetos",
  title: "Programação orientada a objetos",
  domain: "fundamentos-da-programacao",
  aliases: ["POO", "OOP", "OO", "Orientação a objetos", "Object-oriented programming"],
  keywords: ["paradigmas", "classe", "objeto", "encapsulamento", "herança", "polimorfismo", "método", "abstração"],
  summary: "Organiza o programa em objetos que reúnem dados e as operações permitidas sobre eles.",
  visual: "objetos",
  visualCaption:
    "A classe Conta descreve a estrutura. Cada objeto criado a partir dela tem o próprio saldo.",
  whatItIs: [
    "Na programação orientada a objetos, um objeto combina estado (dados) e comportamento (métodos). Em muitas linguagens, uma classe serve de molde para criar objetos.",
    "Quatro ideias aparecem com frequência: encapsulamento, abstração, herança e polimorfismo.",
  ],
  problem: [
    "Quando qualquer parte do programa pode alterar qualquer dado, fica difícil garantir regras como “o saldo nunca é negativo”. O objeto protege seu estado e concentra as regras em um só lugar.",
  ],
  howItWorks: [
    "Encapsulamento: o objeto esconde seu estado interno e expõe operações controladas.",
    "Abstração: quem usa o objeto conhece o que ele faz, não como faz.",
    "Polimorfismo: objetos diferentes respondem à mesma chamada, cada um a seu modo.",
    "Herança: uma classe reaproveita e especializa outra. A composição, em que um objeto usa outro, costuma ser mais flexível.",
  ],
  whenToUse: [
    "O domínio tem entidades com estado e regras próprias, como contas, pedidos e reservas.",
    "Várias implementações precisam atender ao mesmo contrato.",
    "É importante impedir que o estado fique inválido.",
  ],
  limitations: [
    "Hierarquias profundas de herança acoplam as classes e tornam as mudanças arriscadas.",
    "Estado mutável compartilhado entre objetos dificulta testes e concorrência.",
    "Para simples transformações de dados, funções costumam bastar.",
  ],
  example: {
    intro: "Uma conta que só permite saques cobertos pelo saldo.",
    samples: [
      {
        language: "TypeScript",
        code: `class Conta {
  #saldo = 0;

  get saldo(): number {
    return this.#saldo;
  }

  depositar(valor: number): void {
    if (valor <= 0) throw new Error("Valor inválido");
    this.#saldo += valor;
  }

  sacar(valor: number): boolean {
    if (valor <= 0 || valor > this.#saldo) return false;
    this.#saldo -= valor;
    return true;
  }
}

const conta = new Conta();
conta.depositar(100);
console.log(conta.sacar(30));
console.log(conta.sacar(500));
console.log(conta.saldo);`,
      },
    ],
    result: "true\nfalse\n70",
    explanation:
      "O campo `#saldo` é privado e só muda por `depositar` e `sacar`. O saque de 500 é recusado, e o saldo continua em 70.",
  },
  commonMistake: {
    title: "Usar herança só para reaproveitar código",
    description:
      "Herança afirma que a subclasse pode substituir a classe base em qualquer uso. Uma `Pilha` que herda de `Array` ganha de brinde métodos que furam a regra da pilha. Prefira que ela tenha um array interno.",
    sample: {
      language: "TypeScript",
      code: `// Errado: nada impede pilha.splice(0, 1) ou pilha[3] = 9
class Pilha extends Array<number> {}`,
    },
  },
  related: ["strategy", "programacao-funcional", "condicionais"],
};

export const funcional: Concept = {
  slug: "programacao-funcional",
  title: "Programação funcional",
  domain: "fundamentos-da-programacao",
  aliases: ["FP", "Functional programming", "Funcional"],
  keywords: ["paradigmas", "função pura", "imutabilidade", "map", "filter", "reduce", "lambda", "composição"],
  summary: "Constrói programas compondo funções, de preferência puras, sobre dados que não são alterados.",
  visual: "pipeline-funcional",
  visualCaption:
    "Cada etapa recebe uma lista e devolve um valor novo. A lista original continua igual.",
  whatItIs: [
    "Na programação funcional, a unidade básica é a função, que pode ser guardada em variáveis e passada para outras funções.",
    "Uma função pura devolve sempre o mesmo resultado para os mesmos argumentos e não produz efeitos colaterais, como alterar uma variável externa ou gravar um arquivo.",
  ],
  problem: [
    "Quando uma função altera dados compartilhados, entender o resultado exige saber tudo o que foi executado antes. Funções puras podem ser lidas e testadas isoladamente.",
  ],
  howItWorks: [
    "Dados são tratados como imutáveis: em vez de alterar, cria-se uma nova versão.",
    "Funções pequenas transformam uma entrada em uma saída.",
    "Funções de ordem superior, como `map`, `filter` e `reduce`, recebem outras funções.",
    "Os efeitos, como acesso a rede e tela, ficam concentrados nas bordas do programa.",
  ],
  whenToUse: [
    "Transformar, filtrar e agregar coleções.",
    "Implementar regras de cálculo que precisam de testes simples.",
    "Processar dados em paralelo sem disputar estado compartilhado.",
  ],
  limitations: [
    "Todo programa útil tem efeitos. O objetivo é isolá-los, não eliminá-los.",
    "Criar cópias tem custo. Em volumes grandes, pode ser necessário usar estruturas persistentes ou mutação local.",
    "Encadeamentos longos e abstrações demais prejudicam a leitura.",
  ],
  example: {
    intro: "Calcule o total dos pedidos pagos sem alterar a lista original.",
    samples: [
      {
        language: "TypeScript",
        code: `interface Pedido {
  valor: number;
  pago: boolean;
}

const pedidos: readonly Pedido[] = [
  { valor: 50, pago: true },
  { valor: 80, pago: false },
  { valor: 30, pago: true },
];

const total = pedidos
  .filter((pedido) => pedido.pago)
  .map((pedido) => pedido.valor)
  .reduce((soma, valor) => soma + valor, 0);

console.log(total);
console.log(pedidos.length);`,
      },
    ],
    result: "80\n3",
    explanation:
      "O `filter` mantém dois pedidos, o `map` extrai 50 e 30, e o `reduce` soma. A lista original ainda tem três itens.",
  },
  commonMistake: {
    title: "Alterar a entrada sem perceber",
    description:
      "Em JavaScript, `sort` ordena o próprio array. Quem chamou a função descobre que sua lista mudou de ordem. Use `toSorted` ou copie antes de ordenar.",
    sample: {
      language: "TypeScript",
      code: `// Errado: modifica o array recebido
const maiores = (notas: number[]) => notas.sort((a, b) => b - a);

// Certo: devolve um novo array
const maioresPuro = (notas: number[]) => [...notas].sort((a, b) => b - a);`,
    },
  },
  related: ["programacao-orientada-a-objetos", "lacos-de-repeticao", "idempotencia"],
};
