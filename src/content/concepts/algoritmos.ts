import type { Concept } from "../types";

export const buscaBinaria: Concept = {
  slug: "busca-binaria",
  title: "Busca binária",
  domain: "engenharia-de-performance",
  aliases: ["Binary search", "Pesquisa binária"],
  keywords: ["algoritmos", "ordenado", "metade", "logarítmico", "índice", "O(log n)"],
  summary: "Encontra um valor em uma lista ordenada descartando metade das possibilidades a cada passo.",
  visual: "busca-binaria",
  visualCaption: "Escolha um alvo e avance para ver qual parte da lista é descartada em cada comparação.",
  whatItIs: [
    "A busca binária procura um valor em uma lista ordenada comparando-o com o elemento central. O resultado da comparação indica em qual metade ele pode estar.",
  ],
  problem: [
    "Uma busca sequencial pode precisar olhar todos os elementos. Em um milhão de itens, são até um milhão de comparações. A busca binária resolve o mesmo caso em no máximo 20, porque 2²⁰ passa de um milhão.",
  ],
  howItWorks: [
    "Defina o intervalo de busca com `esquerda` no primeiro índice e `direita` no último.",
    "Calcule o meio como `esquerda + piso((direita - esquerda) / 2)`.",
    "Se o elemento do meio for o alvo, devolva o índice.",
    "Se for menor que o alvo, descarte o meio e tudo à esquerda dele. Se for maior, descarte o meio e tudo à direita.",
    "Repita enquanto `esquerda <= direita`. Se o intervalo ficar vazio, o alvo não está na lista.",
  ],
  whenToUse: [
    "Os dados estão ordenados e permitem acesso direto por índice.",
    "Haverá muitas buscas na mesma lista, o que compensa o custo de ordená-la.",
    "É preciso achar o ponto em que uma condição passa de falsa a verdadeira, como a primeira versão com defeito.",
  ],
  limitations: [
    "Não funciona em listas fora de ordem.",
    "Em listas encadeadas perde a vantagem, pois chegar ao meio exige percorrer os nós.",
    "Se houver valores repetidos, esta versão devolve um dos índices, sem garantir que seja o primeiro.",
    "Para uma única busca em uma lista desordenada, a sequencial custa menos do que ordenar antes.",
  ],
  example: {
    intro: "Procure 23, que está na lista, e 40, que não está. A função devolve o índice ou -1.",
    samples: [
      {
        language: "TypeScript",
        code: `function buscaBinaria(lista: number[], alvo: number): number {
  let esquerda = 0;
  let direita = lista.length - 1;

  while (esquerda <= direita) {
    const meio = esquerda + Math.floor((direita - esquerda) / 2);

    if (lista[meio] === alvo) return meio;
    if (lista[meio] < alvo) esquerda = meio + 1;
    else direita = meio - 1;
  }

  return -1;
}

const lista = [2, 5, 8, 12, 16, 23, 38, 42, 56, 72, 91];
console.log(buscaBinaria(lista, 23));
console.log(buscaBinaria(lista, 40));`,
      },
      {
        language: "Python",
        code: `def busca_binaria(lista: list[int], alvo: int) -> int:
    esquerda = 0
    direita = len(lista) - 1

    while esquerda <= direita:
        meio = esquerda + (direita - esquerda) // 2

        if lista[meio] == alvo:
            return meio
        if lista[meio] < alvo:
            esquerda = meio + 1
        else:
            direita = meio - 1

    return -1


lista = [2, 5, 8, 12, 16, 23, 38, 42, 56, 72, 91]
print(busca_binaria(lista, 23))
print(busca_binaria(lista, 40))`,
      },
      {
        language: "C++",
        code: `#include <iostream>
#include <vector>

int buscaBinaria(const std::vector<int>& lista, int alvo) {
  int esquerda = 0;
  int direita = static_cast<int>(lista.size()) - 1;

  while (esquerda <= direita) {
    int meio = esquerda + (direita - esquerda) / 2;

    if (lista[meio] == alvo) return meio;
    if (lista[meio] < alvo) esquerda = meio + 1;
    else direita = meio - 1;
  }

  return -1;
}

int main() {
  const std::vector<int> lista{2, 5, 8, 12, 16, 23, 38, 42, 56, 72, 91};
  std::cout << buscaBinaria(lista, 23) << '\\n';
  std::cout << buscaBinaria(lista, 40) << '\\n';
}`,
      },
    ],
    result: "5\n-1",
    explanation:
      "O primeiro meio é o índice 5, que contém 23, então a busca termina em uma comparação. Para 40, os índices visitados são 5, 8, 6 e 7. Depois disso o intervalo fica vazio.",
  },
  commonMistake: {
    title: "Manter o meio dentro do intervalo",
    description:
      "O elemento central já foi comparado. Se a atualização não o excluir, um intervalo de um ou dois elementos pode nunca diminuir, e o laço fica infinito. Use `meio + 1` e `meio - 1`.",
    sample: {
      language: "TypeScript",
      code: `// Errado: com esquerda = 3 e direita = 4, meio é sempre 3
if (lista[meio] < alvo) esquerda = meio;`,
    },
  },
  related: ["complexidade-big-o", "arvores-binarias-de-busca", "indices"],
};

export const bigO: Concept = {
  slug: "complexidade-big-o",
  title: "Complexidade Big O",
  domain: "engenharia-de-performance",
  aliases: ["Big-O", "Big O", "Notação O", "Complexidade de algoritmos", "Complexidade assintótica"],
  keywords: ["algoritmos", "eficiência", "crescimento", "O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "custo", "desempenho"],
  summary: "Descreve como o custo de um algoritmo cresce quando a entrada aumenta.",
  visual: "big-o",
  visualCaption:
    "As curvas ilustram ordens de crescimento. Elas contam operações hipotéticas e não medem o tempo real de execução.",
  whatItIs: [
    "A notação O descreve um limite superior para o crescimento de uma função. Em programação, ela resume como o número de operações ou a memória aumentam conforme o tamanho n da entrada.",
    "Constantes e termos menores são ignorados. Um algoritmo que faz 3n + 10 operações é O(n), porque para n grande é o termo n que determina o crescimento.",
  ],
  problem: [
    "Medir com cronômetro depende da máquina, da linguagem e dos dados do teste. A notação permite comparar estratégias antes de implementá-las e prever o que acontece quando a entrada fica dez ou mil vezes maior.",
  ],
  howItWorks: [
    "Escolha o que representa n, como a quantidade de itens da lista.",
    "Conte quantas vezes a operação principal se repete em função de n.",
    "Mantenha o termo que cresce mais rápido e descarte as constantes.",
    "Diga qual caso está analisando: pior, médio ou melhor. A notação sozinha não informa isso.",
  ],
  whenToUse: [
    "Comparar algoritmos ou estruturas de dados para o mesmo problema.",
    "Avaliar se uma solução continuará viável quando os dados crescerem.",
    "Explicar por que um trecho ficou lento com mais registros.",
  ],
  limitations: [
    "Não informa tempo em segundos. Dois algoritmos O(n) podem ter velocidades muito diferentes.",
    "Para entradas pequenas, as constantes ignoradas podem pesar mais do que a ordem de crescimento.",
    "Não mostra efeitos de cache, rede ou disco. Para decisões finais, meça com dados reais.",
  ],
  example: {
    intro: "Conte as operações de duas formas de procurar valores repetidos em uma lista de 1.000 itens diferentes.",
    samples: [
      {
        language: "TypeScript",
        code: `function comparandoPares(itens: number[]): number {
  let operacoes = 0;
  for (let i = 0; i < itens.length; i++) {
    for (let j = i + 1; j < itens.length; j++) {
      operacoes++;
      if (itens[i] === itens[j]) return operacoes;
    }
  }
  return operacoes;
}

function usandoConjunto(itens: number[]): number {
  const vistos = new Set<number>();
  let operacoes = 0;
  for (const item of itens) {
    operacoes++;
    if (vistos.has(item)) return operacoes;
    vistos.add(item);
  }
  return operacoes;
}

const itens = Array.from({ length: 1000 }, (_, i) => i);
console.log(comparandoPares(itens));
console.log(usandoConjunto(itens));`,
      },
    ],
    result: "499500\n1000",
    explanation:
      "Comparar todos os pares faz n(n - 1)/2 operações, portanto O(n²). O conjunto faz uma consulta por item, que custa O(1) em média, e o total esperado é O(n). A troca é usar mais memória.",
  },
  commonMistake: {
    title: "Tratar O(n) como sinônimo de rápido",
    description:
      "A notação compara crescimento, não velocidade absoluta. Um algoritmo O(n²) pode vencer um O(n log n) com 20 itens. Também é errado contar só os laços visíveis: `includes` dentro de um `for` percorre a lista a cada volta e resulta em O(n²).",
    sample: {
      language: "TypeScript",
      code: `// Parece um laço só, mas includes também percorre a lista: O(n²)
for (const item of itens) {
  if (!unicos.includes(item)) unicos.push(item);
}`,
    },
  },
  related: ["busca-binaria", "lacos-de-repeticao", "indices"],
};
