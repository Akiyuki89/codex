import type { Concept } from "../types";

export const condicionais: Concept = {
  slug: "condicionais",
  title: "Condicionais",
  domain: "fundamentos-da-programacao",
  track: "javascript",
  aliases: ["if", "if else", "switch", "Estrutura condicional"],
  keywords: ["lógica de programação", "decisão", "booleano", "desvio", "senão", "comparação"],
  summary: "Executam um trecho ou outro conforme uma condição seja verdadeira ou falsa.",
  visual: "fluxo-condicional",
  visualCaption:
    "A condição x > 0 tem duas saídas. Só um dos caminhos é executado, e os dois terminam no mesmo ponto.",
  whatItIs: [
    "Uma condicional avalia uma expressão e escolhe qual trecho de código executar. Em JavaScript, as formas mais comuns são `if`, `else if`, `else` e `switch`.",
  ],
  problem: [
    "Sem decisões, um programa faria sempre a mesma coisa. A condicional permite reagir aos dados: cobrar frete só abaixo de um valor, recusar uma senha errada, tratar uma lista vazia.",
  ],
  howItWorks: [
    "O programa avalia a condição e obtém verdadeiro ou falso.",
    "Se for verdadeira, executa o bloco do `if` e ignora os demais.",
    "Se for falsa, testa o próximo `else if`, na ordem em que foi escrito.",
    "Se nenhuma condição for verdadeira, executa o `else`, quando ele existe.",
    "A execução continua na primeira linha depois de toda a estrutura.",
  ],
  whenToUse: [
    "O resultado depende de um dado conhecido apenas durante a execução.",
    "É preciso validar uma entrada antes de seguir.",
    "Existem poucos caminhos, com regras fáceis de ler em sequência.",
  ],
  limitations: [
    "Muitos níveis aninhados dificultam a leitura e os testes. Retornos antecipados costumam simplificar.",
    "Quando cada caso é um comportamento que muda com frequência, uma tabela de opções ou o padrão Strategy pode ser mais fácil de manter.",
  ],
  example: {
    intro: "Uma loja dá frete grátis a partir de R$ 200 e cobra menos de quem é cliente do clube.",
    samples: [
      {
        language: "JavaScript",
        code: `function calcularFrete(total, clube) {
  if (total >= 200) {
    return 0;
  } else if (clube) {
    return 10;
  } else {
    return 25;
  }
}

console.log(calcularFrete(250, false));
console.log(calcularFrete(80, true));
console.log(calcularFrete(80, false));`,
      },
    ],
    result: "0\n10\n25",
    explanation:
      "Na primeira chamada, `total >= 200` já é verdadeira, e as outras condições nem são avaliadas. Nas demais, a decisão passa para `clube`.",
  },
  commonMistake: {
    title: "Colocar a condição mais ampla primeiro",
    description:
      "As condições são testadas em ordem. Aqui, uma nota 9 satisfaz `nota >= 6` e nunca chega ao segundo teste. Comece pela condição mais restritiva.",
    sample: {
      language: "JavaScript",
      code: `// Errado: "Excelente" nunca é alcançado
if (nota >= 6) conceito = "Aprovado";
else if (nota >= 9) conceito = "Excelente";`,
    },
  },
  related: ["lacos-de-repeticao", "strategy", "busca-binaria"],
};

export const lacos: Concept = {
  slug: "lacos-de-repeticao",
  title: "Laços de repetição",
  domain: "fundamentos-da-programacao",
  track: "javascript",
  aliases: ["Loop", "Loops", "for", "while", "Laço"],
  keywords: ["lógica de programação", "iteração", "repetição", "contador", "percorrer", "break"],
  summary: "Repetem um trecho de código enquanto uma condição for verdadeira ou houver itens a percorrer.",
  visual: "fluxo-laco",
  visualCaption:
    "A condição é testada antes de cada volta. Quando i < 3 deixa de ser verdadeira, o laço termina.",
  whatItIs: [
    "Um laço executa o mesmo bloco várias vezes. Cada execução do bloco se chama iteração.",
    "O `while` repete enquanto uma condição valer. O `for` reúne início, condição e atualização em uma linha. O `for...of` percorre os itens de uma coleção.",
  ],
  problem: [
    "Processar mil pedidos copiando mil vezes o mesmo código é inviável, e a quantidade nem sempre é conhecida ao escrever o programa. O laço descreve o trabalho uma vez e o aplica a quantos itens existirem.",
  ],
  howItWorks: [
    "Uma variável de controle recebe o valor inicial.",
    "A condição é avaliada. Se for falsa, o laço termina.",
    "Se for verdadeira, o corpo do laço é executado.",
    "A variável de controle é atualizada, e a condição é testada de novo.",
  ],
  whenToUse: [
    "Percorrer todos os itens de uma coleção.",
    "Repetir uma tentativa até obter sucesso ou atingir um limite.",
    "Acumular um resultado, como uma soma ou contagem.",
  ],
  limitations: [
    "Laços aninhados multiplicam o trabalho. Dois laços sobre a mesma lista de n itens fazem n² iterações.",
    "Se a condição nunca se tornar falsa, o programa fica preso em um laço infinito.",
    "Para transformar ou filtrar listas, `map` e `filter` costumam expressar melhor a intenção.",
  ],
  example: {
    intro: "Some apenas os valores positivos de uma lista de lançamentos.",
    samples: [
      {
        language: "JavaScript",
        code: `const lancamentos = [120, -40, 60, -15];
let entradas = 0;

for (const valor of lancamentos) {
  if (valor > 0) {
    entradas += valor;
  }
}

console.log(entradas);`,
      },
    ],
    result: "180",
    explanation:
      "O corpo é executado quatro vezes, uma por lançamento. Só 120 e 60 passam na condição, então a soma é 180.",
  },
  commonMistake: {
    title: "Errar o limite por uma unidade",
    description:
      "Os índices de um array de tamanho n vão de 0 a n - 1. Com `<=`, a última iteração lê uma posição inexistente e recebe `undefined`. Use `<` ou prefira `for...of`.",
    sample: {
      language: "JavaScript",
      code: `// Errado: lê itens[itens.length], que não existe
for (let i = 0; i <= itens.length; i++) {
  console.log(itens[i]);
}`,
    },
  },
  related: ["condicionais", "complexidade-big-o", "programacao-funcional"],
};
