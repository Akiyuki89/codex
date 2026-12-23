import type { ConceptMap } from "../types";

export const matematica = {
  "logica-booleana": {
    slug: "logica-booleana",
    title: "Lógica booleana",
    domain: "variantes-do-programador",
    track: "matematica",
    aliases: ["Álgebra booleana", "Leis de De Morgan", "Tabela-verdade"],
    keywords: ["verdadeiro", "falso", "e", "ou", "não", "negação", "começar"],
    summary: "As regras para combinar e negar afirmações que só podem ser verdadeiras ou falsas.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "E (`&&`)", items: ["Verdadeiro só se as duas forem"] },
        { title: "OU (`||`)", items: ["Verdadeiro se pelo menos uma for"] },
        { title: "NÃO (`!`)", items: ["Inverte o valor"] },
      ],
    },
    visualCaption: "Com essas três operações, dá para montar qualquer condição.",
    whatItIs: ["Lógica booleana é a parte da matemática que trabalha com dois valores: verdadeiro e falso. Toda condição de um `if` é uma expressão booleana."],
    problem: ["Condições com várias partes são fáceis de errar, sobretudo ao negar. As regras permitem simplificar uma expressão com a certeza de que o significado não mudou."],
    howItWorks: [
      "Uma tabela-verdade lista o resultado para cada combinação de entradas.",
      "Negar um E troca-o por OU e nega cada parte: `!(a && b)` equivale a `!a || !b`.",
      "Negar um OU troca-o por E: `!(a || b)` equivale a `!a && !b`.",
      "Essas duas equivalências são as leis de De Morgan.",
    ],
    whenToUse: ["Para simplificar condições longas.", "Em filtros de busca, consultas SQL e regras de permissão."],
    limitations: ["Em JavaScript, `&&` e `||` devolvem um dos operandos, que pode não ser um booleano.", "Em SQL existe um terceiro valor, o desconhecido, que aparece nas comparações com `NULL`."],
    example: {
      intro: "Confira a primeira lei de De Morgan em todas as combinações.",
      samples: [{ language: "TypeScript", code: `for (const a of [true, false]) {
  for (const b of [true, false]) {
    console.log(a, b, "|", !(a && b), !a || !b);
  }
}` }],
      result: "true true | false false\ntrue false | true true\nfalse true | true true\nfalse false | true true",
      explanation: "As duas últimas colunas são iguais em todas as linhas. Como não há outra combinação possível, as expressões são equivalentes.",
    },
    commonMistake: {
      title: "Negar uma comparação pela metade",
      description: "O contrário de `idade > 18` não é `idade < 18`. Falta o caso em que os valores são iguais.",
      sample: { language: "TypeScript", code: `const maior = idade > 18;
const naoMaior = idade <= 18; // inclui o 18` },
    },
    related: ["condicionais", "potencias-e-logaritmos", "select-e-filtros"],
  },
  "potencias-e-logaritmos": {
    slug: "potencias-e-logaritmos",
    title: "Potências e logaritmos",
    domain: "variantes-do-programador",
    track: "matematica",
    aliases: ["Logaritmo", "Potência", "Exponencial", "log2"],
    keywords: ["base 2", "expoente", "crescimento", "dividir pela metade", "bits"],
    summary: "A potência multiplica várias vezes. O logaritmo conta quantas vezes foi preciso multiplicar.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Potência", items: ["2¹⁰ = 1024", "Dobrar 10 vezes, a partir de 1"] },
        { title: "Logaritmo", items: ["log₂ 1024 = 10", "Quantas vezes dobrar para chegar a 1024"] },
      ],
    },
    visualCaption: "Uma operação desfaz a outra.",
    whatItIs: ["O logaritmo de um número em uma base é o expoente que leva a base até aquele número. Na computação, a base mais comum é 2."],
    problem: ["Muitos algoritmos dividem o problema pela metade a cada passo. O logaritmo responde quantos passos isso leva e explica por que eles continuam rápidos com muitos dados."],
    howItWorks: [
      "Com n bits, é possível representar 2ⁿ valores: 8 bits dão 256.",
      "Dividir 1024 pela metade até chegar a 1 leva 10 passos.",
      "Dobrar a entrada acrescenta só um passo.",
      "`Math.log2(n)` calcula o logaritmo de base 2.",
    ],
    whenToUse: ["Para entender algoritmos como a busca binária.", "Em gráficos com valores de tamanhos muito diferentes."],
    limitations: ["Só existe logaritmo real de números positivos.", "O computador guarda resultados aproximados. Arredonde com cuidado antes de comparar."],
    example: {
      intro: "Conte as divisões e compare com o logaritmo.",
      samples: [{ language: "TypeScript", code: `function divisoes(n: number): number {
  let vezes = 0;
  while (n > 1) {
    n = Math.ceil(n / 2);
    vezes += 1;
  }
  return vezes;
}

for (const n of [8, 1024, 1_000_000]) {
  console.log(n, divisoes(n), Math.ceil(Math.log2(n)));
}` }],
      result: "8 3 3\n1024 10 10\n1000000 20 20",
      explanation: "De mil para um milhão de itens, a quantidade cresce mil vezes, e o número de passos apenas dobra.",
    },
    commonMistake: {
      title: "Trocar a base e comparar o resultado exato",
      description: "`Math.log(1000) / Math.log(10)` dá 2.9999999999999996, e não 3. Use `Math.log2` ou `Math.log10` quando a base for uma dessas.",
    },
    related: ["busca-binaria", "complexidade-big-o", "probabilidade"],
  },
  probabilidade: {
    slug: "probabilidade",
    title: "Probabilidade",
    domain: "variantes-do-programador",
    track: "matematica",
    aliases: ["Eventos independentes", "Chance"],
    keywords: ["estatística", "acaso", "falha", "disponibilidade", "risco"],
    summary: "Um número entre 0 e 1 que mede a chance de algo acontecer.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Uma requisição", detail: "1% de chance de ser lenta." },
        { title: "Nenhuma lenta em 100", detail: "0,99 multiplicado 100 vezes: 36,6%." },
        { title: "Pelo menos uma", detail: "O que falta para 100%: 63,4%." },
      ],
    },
    visualCaption: "Um caso raro se torna comum quando se repete muitas vezes.",
    whatItIs: ["Probabilidade 0 indica algo impossível, e 1, algo certo. Dois eventos são independentes quando um não muda a chance do outro."],
    problem: ["A intuição engana. Uma falha de 1% parece desprezível, mas atinge a maioria das pessoas quando uma tela depende de cem chamadas."],
    howItWorks: [
      "A chance de algo não acontecer é 1 menos a chance de acontecer.",
      "Para dois eventos independentes acontecerem juntos, multiplique as chances.",
      "Para “pelo menos um”, calcule a chance de nenhum e subtraia de 1.",
    ],
    whenToUse: ["Para estimar disponibilidade quando há várias dependências.", "Em testes A/B, jogos e simulações."],
    limitations: ["A multiplicação direta só vale para eventos independentes. Servidores no mesmo local podem falhar juntos.", "A probabilidade descreve muitas repetições e não garante o próximo resultado."],
    example: {
      intro: "Calcule dois casos comuns em sistemas. Os números são ilustrativos.",
      samples: [{ language: "TypeScript", code: `const peloMenosUma = 1 - 0.99 ** 100;
console.log((peloMenosUma * 100).toFixed(1) + "%");

const tresServicos = 0.999 ** 3;
console.log((tresServicos * 100).toFixed(1) + "%");` }],
      result: "63.4%\n99.7%",
      explanation: "Na primeira conta, 100 chamadas têm 1% de chance de lentidão cada uma. Na segunda, um sistema precisa de três serviços, cada um disponível 99,9% do tempo.",
    },
    commonMistake: {
      title: "Achar que o acaso compensa",
      description: "Depois de cinco caras seguidas, a chance de coroa continua sendo de 50%. A moeda não guarda memória dos lançamentos anteriores.",
    },
    related: ["percentis-de-latencia", "potencias-e-logaritmos", "metricas-de-anuncios"],
  },
} satisfies ConceptMap;
