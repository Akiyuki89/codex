import type { ConceptMap } from "../types";

export const javascript = {
  "variaveis-e-tipos": {
    slug: "variaveis-e-tipos",
    title: "Variáveis e tipos",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Variável", "const", "Tipos primitivos", "typeof"],
    keywords: ["let", "string", "number", "boolean", "undefined", "null", "declaração", "começar"],
    summary: "Uma variável dá nome a um valor. O tipo diz o que esse valor é e o que dá para fazer com ele.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Texto (string)", items: ["`\"Ana\"`", "Nomes, endereços, códigos"] },
        { title: "Número (number)", items: ["`19.9`", "Preços, quantidades"] },
        { title: "Booleano (boolean)", items: ["`true` ou `false`", "Respostas de sim ou não"] },
      ],
    },
    visualCaption: "Três tipos resolvem a maior parte dos primeiros programas.",
    whatItIs: [
      "Uma variável é um nome ligado a um valor. Em JavaScript, `const` cria um nome que não pode receber outro valor, e `let` cria um que pode.",
      "Todo valor tem um tipo. Além de texto, número e booleano, existem `undefined`, que indica ausência de valor, e `null`, usado para dizer “vazio” de propósito.",
    ],
    problem: ["Um programa precisa lembrar dados entre uma linha e outra. Sem nomes, seria preciso repetir cada valor, e ninguém saberia o que `0.1` significa no meio de uma conta."],
    howItWorks: [
      "A linha `const preco = 50` calcula o lado direito e o liga ao nome da esquerda.",
      "Depois disso, usar `preco` equivale a usar o valor.",
      "O tipo pertence ao valor, e você não precisa declará-lo.",
      "`typeof` informa o tipo de um valor.",
    ],
    whenToUse: ["Use `const` por padrão.", "Use `let` quando o valor precisar mudar, como em um contador.", "Dê nomes que expliquem o dado: `precoFinal`, e não `x`."],
    limitations: ["O JavaScript converte tipos sozinho em algumas operações, e o resultado pode surpreender.", "Números decimais têm precisão limitada: `0.1 + 0.2` não é exatamente `0.3`.", "`var` é a forma antiga de declarar e tem regras diferentes. Evite em código novo."],
    example: {
      intro: "Calcule o valor de uma compra e veja o tipo de cada dado.",
      samples: [{ language: "JavaScript", code: `const produto = "Caderno";
const preco = 20;
let quantidade = 2;

quantidade = quantidade + 1;
const total = preco * quantidade;

console.log(produto, total);
console.log(typeof produto, typeof total, typeof (total > 50));` }],
      result: "Caderno 60\nstring number boolean",
      explanation: "`quantidade` usa `let` porque muda. A comparação `total > 50` produz um booleano.",
    },
    commonMistake: {
      title: "Somar um texto com um número",
      description: "O operador `+` junta textos. Se um dos lados for texto, o outro é convertido. Valores digitados em formulários chegam como texto: converta-os com `Number`.",
      sample: { language: "JavaScript", code: `console.log("10" + 5);         // "105"
console.log(Number("10") + 5); // 15` },
    },
    related: ["condicionais", "funcoes", "tipos-basicos"],
  },
  funcoes: {
    slug: "funcoes",
    title: "Funções",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Função", "Arrow function", "Parâmetro", "return"],
    keywords: ["argumento", "retorno", "chamada", "reutilizar", "callback"],
    summary: "Um trecho de código com nome, que recebe dados, faz um trabalho e devolve um resultado.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Entrada", detail: "Os argumentos: `100` e `10`." },
        { title: "Função", detail: "Executa o cálculo do desconto." },
        { title: "Saída", detail: "O `return` devolve `90`." },
      ],
    },
    visualCaption: "Quem chama a função só precisa saber o que entra e o que sai.",
    whatItIs: ["Uma função agrupa instruções sob um nome. Os parâmetros são os nomes dos dados que ela espera, e os argumentos são os valores passados na chamada."],
    problem: ["Copiar o mesmo cálculo em vários lugares obriga a corrigir todos quando a regra muda. Com uma função, a regra fica em um lugar só e ganha um nome que explica o que faz."],
    howItWorks: [
      "A declaração descreve o trabalho, mas não o executa.",
      "A chamada, com parênteses, executa o corpo com os argumentos recebidos.",
      "`return` encerra a função e entrega o resultado.",
      "Sem `return`, o resultado é `undefined`.",
    ],
    whenToUse: ["Um cálculo ou passo que se repete.", "Um trecho que merece um nome para ficar claro.", "Uma regra que você quer testar sozinha."],
    limitations: ["Funções longas, que fazem várias coisas, são difíceis de reaproveitar. Divida-as.", "Uma função que altera dados de fora dela é mais difícil de prever."],
    example: {
      intro: "Escreva uma função de desconto e a mesma ideia em forma de seta.",
      samples: [{ language: "JavaScript", code: `function aplicarDesconto(preco, porcentagem = 10) {
  return preco - (preco * porcentagem) / 100;
}

const dobrar = (numero) => numero * 2;

console.log(aplicarDesconto(100));
console.log(aplicarDesconto(100, 25));
console.log(dobrar(aplicarDesconto(100)));` }],
      result: "90\n75\n180",
      explanation: "Na primeira chamada, a porcentagem usa o valor padrão, 10. Na última, o resultado de uma função vira a entrada da outra.",
    },
    commonMistake: {
      title: "Confundir mostrar com devolver",
      description: "`console.log` escreve na tela, mas não entrega o valor a quem chamou. Para usar o resultado depois, é preciso `return`.",
      sample: { language: "JavaScript", code: `function somar(a, b) {
  console.log(a + b); // mostra 5, mas devolve undefined
}
const total = somar(2, 3); // total é undefined` },
    },
    related: ["variaveis-e-tipos", "escopo-e-closures", "programacao-funcional"],
  },
  "arrays-e-objetos": {
    slug: "arrays-e-objetos",
    title: "Arrays e objetos",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Array", "Objeto", "Vetor", "Propriedade"],
    keywords: ["lista", "índice", "chave", "map", "filter", "push", "coleção", "referência"],
    summary: "Arrays guardam valores em ordem. Objetos guardam valores identificados por nomes.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Array", items: ["`[\"Ana\", \"Rui\"]`", "Acesso pela posição: `nomes[0]`"] },
        { title: "Objeto", items: ["`{ nome: \"Ana\", idade: 30 }`", "Acesso pelo nome: `pessoa.idade`"] },
      ],
    },
    visualCaption: "Um array responde “qual é o primeiro?”. Um objeto responde “qual é a idade?”.",
    whatItIs: ["Um array é uma lista ordenada, com posições que começam em 0. Um objeto reúne propriedades, cada uma com nome e valor. Os dois podem conter outros arrays e objetos."],
    problem: ["Uma variável para cada dado não funciona quando há cem produtos ou quando cada produto tem nome, preço e estoque. As duas estruturas mantêm juntos os dados que pertencem ao mesmo assunto."],
    howItWorks: [
      "`lista.push(valor)` acrescenta um item ao fim do array.",
      "`lista.length` informa a quantidade de itens.",
      "`filter` cria um array com os itens que atendem a uma condição.",
      "`map` cria um array transformando cada item.",
    ],
    whenToUse: ["Array: vários itens do mesmo tipo, como produtos.", "Objeto: várias características de uma coisa só.", "Array de objetos: o formato mais comum para listas de dados."],
    limitations: ["Procurar um item em um array exige percorrê-lo.", "`const` impede trocar o array inteiro, mas não impede alterar o conteúdo.", "Ler uma posição ou propriedade inexistente devolve `undefined`, sem erro."],
    example: {
      intro: "Filtre os produtos em estoque e pegue só os nomes.",
      samples: [{ language: "JavaScript", code: `const produtos = [
  { nome: "Caderno", estoque: 12 },
  { nome: "Caneta", estoque: 0 },
];
produtos.push({ nome: "Régua", estoque: 5 });

const disponiveis = produtos.filter((produto) => produto.estoque > 0);
const nomes = disponiveis.map((produto) => produto.nome);

console.log(produtos.length);
console.log(produtos[0].nome);
console.log(nomes.join(", "));` }],
      result: "3\nCaderno\nCaderno, Régua",
      explanation: "`filter` e `map` devolvem arrays novos e não alteram `produtos`.",
    },
    commonMistake: {
      title: "Achar que a atribuição copia o objeto",
      description: "As duas variáveis passam a apontar para o mesmo objeto. Para copiar o primeiro nível, use `{ ...original }` ou `[...lista]`.",
      sample: { language: "JavaScript", code: `const original = { preco: 10 };
const mesma = original;
mesma.preco = 99;
console.log(original.preco); // 99

const copia = { ...original };` },
    },
    related: ["lacos-de-repeticao", "funcoes", "listas-encadeadas"],
  },
  "escopo-e-closures": {
    slug: "escopo-e-closures",
    title: "Escopo e closures",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Closure", "Escopo", "let e const"],
    keywords: ["variável", "função", "bloco", "var", "ambiente léxico"],
    summary: "Escopo define onde um nome existe. Closure é a função que continua acessando o escopo em que nasceu.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Função externa", detail: "Declara `total` e devolve outra função." },
        { title: "Retorno", detail: "A externa termina, mas `total` ainda é usado." },
        { title: "Closure", detail: "A função devolvida lê e altera o mesmo `total`." },
      ],
    },
    visualCaption: "A variável sobrevive enquanto houver uma função que dependa dela.",
    whatItIs: [
      "Escopo é a região do código em que um nome pode ser usado. Em JavaScript, `let` e `const` valem dentro do bloco `{ }` em que foram declaradas.",
      "Closure é a combinação de uma função com as variáveis do lugar em que ela foi criada. A função guarda acesso às variáveis, não uma cópia dos valores.",
    ],
    problem: ["Permite manter estado privado sem variáveis globais e entregar a outra parte do programa uma função que já conhece os dados de que precisa."],
    howItWorks: [
      "Ao encontrar um nome, o motor procura no escopo atual e depois nos escopos externos.",
      "O escopo externo é decidido por onde a função foi escrita, não por onde é chamada.",
      "Cada chamada da função externa cria um novo conjunto de variáveis.",
      "As variáveis continuam na memória enquanto alguma função puder acessá-las.",
    ],
    whenToUse: ["Criar funções configuradas, como um multiplicador.", "Guardar estado privado em um contador ou cache.", "Escrever callbacks que usam dados do contexto."],
    limitations: ["Uma closure de vida longa pode manter objetos grandes na memória.", "Quando há muitas operações sobre o mesmo estado, uma classe pode ficar mais clara."],
    example: {
      intro: "Dois contadores criados pela mesma função não compartilham o total.",
      samples: [{ language: "JavaScript", code: `function criarContador() {
  let total = 0;
  return () => {
    total += 1;
    return total;
  };
}

const visitas = criarContador();
const vendas = criarContador();

console.log(visitas());
console.log(visitas());
console.log(vendas());` }],
      result: "1\n2\n1",
      explanation: "Cada chamada de `criarContador` cria outra variável `total`. Nada fora da função consegue alterá-la diretamente.",
    },
    commonMistake: {
      title: "Usar var em um laço com callbacks",
      description: "`var` tem escopo de função, então todos os callbacks compartilham a mesma variável e veem o valor final. Com `let`, cada volta do laço tem a sua.",
      sample: { language: "JavaScript", code: `// Imprime 3, 3, 3
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}` },
    },
    related: ["event-loop", "programacao-funcional", "lacos-de-repeticao"],
  },
  "event-loop": {
    slug: "event-loop",
    title: "Event loop",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Laço de eventos", "Loop de eventos"],
    keywords: ["assíncrono", "microtarefa", "setTimeout", "pilha de chamadas", "bloqueio"],
    summary: "Mecanismo que decide quando cada callback roda, já que o JavaScript executa um trecho por vez.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Código síncrono", detail: "Roda até o fim, sem interrupção." },
        { title: "Microtarefas", detail: "Callbacks de promises. A fila é esvaziada." },
        { title: "Próxima tarefa", detail: "Um temporizador, clique ou resposta de rede." },
      ],
    },
    visualCaption: "Depois de cada tarefa, todas as microtarefas rodam antes da tarefa seguinte.",
    whatItIs: ["O event loop coordena a execução em JavaScript. O código roda em uma única linha de execução, e as operações demoradas avisam quando terminam colocando um callback em uma fila."],
    problem: ["Se o programa parasse a cada resposta de rede, a página congelaria. O event loop permite iniciar uma operação, seguir trabalhando e tratar o resultado quando ele chegar."],
    howItWorks: [
      "O código síncrono atual roda até a pilha de chamadas ficar vazia.",
      "Todas as microtarefas pendentes são executadas, inclusive as criadas nesse momento.",
      "O ambiente pode atualizar a tela, no caso do navegador.",
      "A próxima tarefa da fila é executada, e o ciclo se repete.",
    ],
    whenToUse: ["Entender por que algo aparece fora da ordem do código.", "Investigar uma interface que trava.", "Dividir um cálculo longo em partes."],
    limitations: ["Um cálculo pesado bloqueia tudo. Para isso existem Web Workers e worker threads.", "`setTimeout(fn, 0)` não significa execução imediata, só o mais cedo possível.", "O Node.js divide as tarefas em fases, com detalhes diferentes dos navegadores."],
    example: {
      intro: "Observe a ordem entre código síncrono, promise e temporizador.",
      samples: [{ language: "JavaScript", code: `console.log("início");

setTimeout(() => console.log("temporizador"), 0);
Promise.resolve().then(() => console.log("promise"));

console.log("fim");` }],
      result: "início\nfim\npromise\ntemporizador",
      explanation: "Os dois textos síncronos saem primeiro. A microtarefa da promise passa na frente do temporizador, mesmo tendo sido agendada depois.",
    },
    commonMistake: {
      title: "Achar que async torna um cálculo não bloqueante",
      description: "Uma função `async` com um laço pesado continua ocupando a única linha de execução. `async` ajuda a esperar operações externas, não a dividir processamento.",
    },
    related: ["promises-e-async-await", "escopo-e-closures", "servidor-http-no-node"],
  },
  "promises-e-async-await": {
    slug: "promises-e-async-await",
    title: "Promises e async/await",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Promise", "async await", "Promessas"],
    keywords: ["assíncrono", "then", "catch", "Promise.all", "try"],
    summary: "Representam um resultado que ainda vai chegar e permitem escrever a espera como código em sequência.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Pendente", items: ["A operação está em andamento."] },
        { title: "Cumprida", items: ["Tem um valor.", "`await` devolve esse valor."] },
        { title: "Rejeitada", items: ["Tem um motivo.", "`await` lança esse erro."] },
      ],
    },
    visualCaption: "Uma promise sai de pendente uma única vez. Depois disso, o estado não muda.",
    whatItIs: ["Uma promise é um objeto que representa a conclusão futura de uma operação. `async` e `await` são uma sintaxe para usá-la: a função pausa no `await` e continua quando o resultado chega, sem bloquear o restante do programa."],
    problem: ["Encadear operações com callbacks aninhados dificulta ler o fluxo e tratar erros. Com promises, a sequência fica linear e um só `try/catch` cobre várias etapas."],
    howItWorks: [
      "Uma função assíncrona devolve sempre uma promise.",
      "`await` suspende apenas aquela função até a promise ser resolvida.",
      "Se a promise for rejeitada, `await` lança o erro no mesmo ponto.",
      "`Promise.all` espera várias operações ao mesmo tempo e falha se uma falhar. `Promise.allSettled` espera todas.",
    ],
    whenToUse: ["Requisições de rede, leitura de arquivos e consultas ao banco.", "Operações independentes que podem correr juntas, com `Promise.all`."],
    limitations: ["Uma promise não pode ser cancelada diretamente. Muitas APIs aceitam `AbortSignal` para isso.", "Uma rejeição sem tratamento pode encerrar o processo no Node.js.", "Disparar milhares de operações de uma vez pode sobrecarregar o destino."],
    example: {
      intro: "Duas buscas independentes são iniciadas juntas.",
      samples: [{ language: "JavaScript", code: `const esperar = (ms) =>
  new Promise((resolver) => setTimeout(resolver, ms));

async function buscarPreco() {
  await esperar(10);
  return 100;
}

async function buscarFrete() {
  await esperar(5);
  return 20;
}

const [preco, frete] = await Promise.all([buscarPreco(), buscarFrete()]);
console.log(preco + frete);` }],
      result: "120",
      explanation: "A espera total acompanha a operação mais lenta, e não a soma das duas. O resultado mantém a ordem do array, mesmo que o frete chegue antes.",
    },
    commonMistake: {
      title: "Esperar em sequência sem necessidade",
      description: "Se uma operação não depende da outra, dois `await` seguidos somam os tempos. Inicie as duas e espere com `Promise.all`.",
      sample: { language: "JavaScript", code: `// A segunda busca só começa quando a primeira termina
const preco = await buscarPreco();
const frete = await buscarFrete();` },
    },
    related: ["event-loop", "circuit-breaker", "http"],
  },
  "modulos-es": {
    slug: "modulos-es",
    title: "Módulos ES",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["ESM", "import e export", "ES Modules"],
    keywords: ["CommonJS", "require", "pacote", "bundler", "tree shaking"],
    summary: "Forma padronizada de dividir o código em arquivos que exportam e importam nomes.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "preco.js", detail: "Exporta `comDesconto`. O restante fica privado." },
        { title: "carrinho.js", detail: "Importa `comDesconto` pelo caminho." },
        { title: "Execução", detail: "As dependências são carregadas antes de quem as usa." },
      ],
    },
    visualCaption: "Cada arquivo tem o próprio escopo e escolhe o que torna público.",
    whatItIs: ["Um módulo é um arquivo com escopo próprio. Ele torna nomes públicos com `export` e usa os de outros arquivos com `import`."],
    problem: ["Antes dos módulos, scripts compartilhavam o escopo global: dois arquivos com o mesmo nome de variável entravam em conflito, e a ordem de carregamento era mantida à mão."],
    howItWorks: [
      "O ambiente lê os `import` e descobre o grafo de dependências.",
      "Cada módulo é avaliado uma vez, e as importações seguintes usam a mesma instância.",
      "As importações são ligações vivas: refletem mudanças feitas pelo módulo de origem, mas são somente leitura para quem importa.",
      "`import()` carrega um módulo sob demanda e devolve uma promise.",
    ],
    whenToUse: ["Em qualquer projeto novo, no navegador ou no Node.js.", "Para adiar código pouco usado, com `import()`."],
    limitations: ["Pacotes antigos usam CommonJS (`require`), e a mistura exige atenção.", "Dependências circulares podem expor um nome antes de ele ser inicializado.", "No navegador, módulos precisam ser servidos por HTTP, não abertos como arquivo local."],
    example: {
      intro: "Dois arquivos: um exporta uma função, o outro a utiliza.",
      samples: [{ language: "JavaScript", external: true, code: `// preco.js
const DESCONTO = 0.1; // privado deste arquivo

export function comDesconto(valor) {
  return valor - valor * DESCONTO;
}

// carrinho.js
import { comDesconto } from "./preco.js";

console.log(comDesconto(200));` }],
      result: "180",
      explanation: "`DESCONTO` não pode ser acessado em `carrinho.js`, porque não foi exportado.",
    },
    commonMistake: {
      title: "Omitir a extensão no caminho",
      description: "No navegador e no Node.js, um import relativo precisa do nome completo do arquivo. Sem a extensão ele só funciona quando um bundler resolve o caminho por você.",
      sample: { language: "JavaScript", code: `// Falha no navegador e no Node.js sem bundler
import { comDesconto } from "./preco";` },
    },
    related: ["escopo-e-closures", "modulos-do-nestjs", "server-components"],
  },
  "bubble-sort": {
    slug: "bubble-sort",
    title: "Bubble Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Bubblesort", "Ordenação por bolha", "Ordenação por flutuação"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "troca", "swap", "O(n²)", "adjacentes"],
    summary: "Compara vizinhos e troca os que estão fora de ordem, até uma volta inteira passar sem trocas.",
    authored: true,
    related: ["complexidade-big-o", "selection-sort", "lacos-de-repeticao"],
  },
  "selection-sort": {
    slug: "selection-sort",
    title: "Selection Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Selectionsort", "Ordenação por seleção"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "menor elemento", "troca", "in-place", "O(n²)"],
    summary: "Procura o menor valor que ainda está fora de ordem e o leva para o fim da parte já ordenada.",
    authored: true,
    related: ["complexidade-big-o", "bubble-sort", "insertion-sort"],
  },
  "insertion-sort": {
    slug: "insertion-sort",
    title: "Insertion Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Insertionsort", "Ordenação por inserção"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "key", "deslocamento", "estável", "in-place", "O(n²)"],
    summary: "Pega um valor por vez e o insere na posição correta da parte que já está ordenada.",
    authored: true,
    related: ["complexidade-big-o", "shell-sort", "selection-sort"],
  },
  "shell-sort": {
    slug: "shell-sort",
    title: "Shell Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Shellsort", "Ordenação por incrementos"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "incremento", "intervalo", "gap", "Knuth", "Ciura", "in-place"],
    summary: "Melhora o Insertion Sort: compara primeiro valores distantes e termina com os vizinhos.",
    authored: true,
    related: ["insertion-sort", "complexidade-big-o", "quick-sort"],
  },
  "merge-sort": {
    slug: "merge-sort",
    title: "Merge Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Mergesort", "Ordenação por mistura", "Ordenação por intercalação"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "divisão e conquista", "recursão", "estável", "mesclagem", "O(n log n)"],
    summary: "Divide a lista até sobrar um valor em cada parte e junta as partes já em ordem.",
    authored: true,
    related: ["quick-sort", "complexidade-big-o", "funcoes"],
  },
  "quick-sort": {
    slug: "quick-sort",
    title: "Quick Sort",
    domain: "fundamentos-da-programacao",
    track: "javascript",
    aliases: ["Quicksort", "Ordenação rápida"],
    keywords: ["ordenação", "ordenar", "algoritmo", "sort", "divisão e conquista", "recursão", "pivot", "pivô", "particionamento", "O(n log n)"],
    summary: "Escolhe um pivot, separa menores e maiores em volta dele e repete em cada lado.",
    authored: true,
    related: ["merge-sort", "complexidade-big-o", "funcoes"],
  },
} satisfies ConceptMap;
