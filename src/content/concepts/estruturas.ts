import type { Concept } from "../types";

export const listasEncadeadas: Concept = {
  slug: "listas-encadeadas",
  title: "Listas encadeadas",
  domain: "fundamentos-da-programacao",
  aliases: ["Linked list", "Lista ligada", "Lista encadeada"],
  keywords: ["estruturas de dados", "nó", "ponteiro", "referência", "null", "sequência"],
  summary: "Sequências em que cada elemento guarda um valor e a referência para o próximo.",
  visual: "lista-encadeada",
  visualCaption:
    "Inserir 15 entre 10 e 20 altera só duas referências. Nenhum outro elemento sai do lugar.",
  whatItIs: [
    "Uma lista encadeada é formada por nós. Cada nó guarda um valor e uma referência para o nó seguinte. O último aponta para `null`.",
    "O programa guarda a referência do primeiro nó, chamado de cabeça. A partir dele é possível alcançar todos os outros.",
  ],
  problem: [
    "Em um array, os elementos ficam lado a lado na memória. Inserir no início obriga a deslocar todos os seguintes. Na lista encadeada, os nós podem estar em qualquer lugar, e inserir exige apenas religar referências.",
  ],
  howItWorks: [
    "Para percorrer, comece na cabeça e siga a referência `proximo` até encontrar `null`.",
    "Para inserir depois de um nó, faça o novo nó apontar para o seguinte.",
    "Em seguida, faça o nó atual apontar para o novo.",
    "Para remover, faça o nó anterior apontar para o que vem depois do removido.",
  ],
  whenToUse: [
    "Há muitas inserções e remoções no início ou em nós cuja referência você já tem.",
    "É preciso implementar filas, pilhas ou listas de adjacência em grafos.",
    "O tamanho varia bastante e não convém realocar um bloco contíguo.",
  ],
  limitations: [
    "Não há acesso direto por índice. Chegar ao elemento k exige passar por k nós, custo O(n).",
    "Cada nó ocupa memória extra para a referência.",
    "Os nós ficam espalhados na memória, e percorrê-los costuma ser mais lento do que percorrer um array do mesmo tamanho.",
  ],
  example: {
    intro: "Monte a lista 10 → 20 → 30 e insira 15 depois do primeiro nó.",
    samples: [
      {
        language: "TypeScript",
        code: `interface No {
  valor: number;
  proximo: No | null;
}

function inserirDepois(no: No, valor: number): void {
  no.proximo = { valor, proximo: no.proximo };
}

function paraTexto(cabeca: No | null): string {
  const partes: string[] = [];
  for (let no = cabeca; no !== null; no = no.proximo) {
    partes.push(String(no.valor));
  }
  return [...partes, "null"].join(" -> ");
}

const cabeca: No = {
  valor: 10,
  proximo: { valor: 20, proximo: { valor: 30, proximo: null } },
};

inserirDepois(cabeca, 15);
console.log(paraTexto(cabeca));`,
      },
    ],
    result: "10 -> 15 -> 20 -> 30 -> null",
    explanation:
      "O novo nó recebe primeiro a referência para 20. Só então o nó 10 passa a apontar para ele. A inserção tem custo O(1), pois não depende do tamanho da lista.",
  },
  commonMistake: {
    title: "Perder o restante da lista ao inserir",
    description:
      "Se o nó atual for religado antes de o novo guardar o próximo, a referência para o restante se perde. Nesse trecho, o novo nó acaba apontando para si mesmo.",
    sample: {
      language: "TypeScript",
      code: `// Errado: a referência para 20 foi sobrescrita
no.proximo = novo;
novo.proximo = no.proximo; // agora é o próprio "novo"`,
    },
  },
  related: ["arvores-binarias-de-busca", "complexidade-big-o", "lacos-de-repeticao"],
};

export const arvoresBinarias: Concept = {
  slug: "arvores-binarias-de-busca",
  title: "Árvores binárias de busca",
  domain: "fundamentos-da-programacao",
  aliases: ["BST", "ABB", "Binary search tree", "Árvore binária", "Árvore"],
  keywords: ["estruturas de dados", "nó", "raiz", "folha", "balanceamento", "em ordem"],
  summary: "Árvores em que valores menores ficam à esquerda de cada nó e maiores, à direita.",
  visual: "arvore-binaria",
  visualCaption:
    "Caminho da busca por 6: menor que 8, vai à esquerda; maior que 3, vai à direita; encontrado em três comparações.",
  whatItIs: [
    "Uma árvore binária de busca é formada por nós com até dois filhos. Para todo nó, os valores da subárvore esquerda são menores que o dele, e os da direita são maiores.",
    "O primeiro nó é a raiz. Os nós sem filhos são as folhas. Neste artigo, os valores não se repetem.",
  ],
  problem: [
    "Um array ordenado permite buscas rápidas, mas inserir nele exige deslocar elementos. A lista encadeada insere fácil, mas busca devagar. A árvore procura manter as duas operações rápidas.",
  ],
  howItWorks: [
    "Compare o valor procurado com o da raiz.",
    "Se for igual, a busca terminou.",
    "Se for menor, repita na subárvore esquerda. Se for maior, na direita.",
    "Ao chegar a um lugar vazio, o valor não existe. É nesse lugar que ele seria inserido.",
  ],
  whenToUse: [
    "Os dados mudam com frequência e precisam continuar ordenados.",
    "São comuns as consultas por intervalo, menor valor ou próximo valor.",
    "Você precisa listar tudo em ordem: visitar esquerda, nó e direita produz a sequência crescente.",
  ],
  limitations: [
    "O custo depende da altura. Uma árvore equilibrada tem altura O(log n), mas inserir valores já ordenados em uma árvore simples gera uma fila de altura n.",
    "Árvores AVL e rubro-negras evitam essa degradação com rotações, ao custo de mais complexidade.",
    "Para buscar apenas por igualdade, uma tabela hash costuma ser mais rápida.",
  ],
  example: {
    intro: "Insira sete valores e procure um que existe e outro que não existe.",
    samples: [
      {
        language: "TypeScript",
        code: `interface No {
  valor: number;
  esquerda: No | null;
  direita: No | null;
}

function inserir(no: No | null, valor: number): No {
  if (no === null) return { valor, esquerda: null, direita: null };
  if (valor < no.valor) no.esquerda = inserir(no.esquerda, valor);
  else if (valor > no.valor) no.direita = inserir(no.direita, valor);
  return no;
}

function contem(no: No | null, valor: number): boolean {
  if (no === null) return false;
  if (valor === no.valor) return true;
  return contem(valor < no.valor ? no.esquerda : no.direita, valor);
}

let raiz: No | null = null;
for (const valor of [8, 3, 12, 1, 6, 10, 14]) {
  raiz = inserir(raiz, valor);
}

console.log(contem(raiz, 6));
console.log(contem(raiz, 7));`,
      },
    ],
    result: "true\nfalse",
    explanation:
      "A busca por 6 passa por 8, 3 e 6. A busca por 7 segue o mesmo caminho, tenta ir à direita de 6 e encontra um lugar vazio.",
  },
  commonMistake: {
    title: "Verificar a regra apenas entre pai e filho",
    description:
      "A regra vale para toda a subárvore. Se 9 fosse filho direito de 6, seria maior que o pai, mas estaria à esquerda de 8 e quebraria a busca. Ao validar uma árvore, carregue os limites mínimo e máximo herdados dos ancestrais.",
  },
  related: ["listas-encadeadas", "busca-binaria", "indices"],
};
