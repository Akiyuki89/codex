import type { ConceptMap } from "../types";

export const typescript = {
  "tipos-basicos": {
    slug: "tipos-basicos",
    title: "Tipos básicos no TypeScript",
    domain: "fundamentos-da-programacao",
    track: "typescript",
    aliases: ["Anotação de tipo", "Inferência de tipos", "tsc"],
    keywords: ["string", "number", "boolean", "array", "opcional", "compilador", "strict", "começar"],
    summary: "Anotações que dizem quais valores uma variável, um parâmetro ou um retorno aceita.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Você escreve", detail: "`preco: number`" },
        { title: "O compilador confere", detail: "Aponta usos incompatíveis." },
        { title: "O JavaScript roda", detail: "Sem os tipos, que foram apagados." },
      ],
    },
    visualCaption: "A conferência acontece antes da execução, no editor e na compilação.",
    whatItIs: ["Uma anotação de tipo vem depois do nome, com dois-pontos: `nome: string`. O TypeScript também infere tipos: em `const total = 10`, ele já sabe que é um número."],
    problem: ["Em JavaScript, passar um texto onde se esperava um número só causa problema quando a linha roda, às vezes longe da origem. Com tipos, o editor mostra o engano na hora."],
    howItWorks: [
      "Anote os parâmetros das funções. O restante costuma ser inferido.",
      "`string[]` descreve um array de textos.",
      "`?` marca um parâmetro ou uma propriedade opcional.",
      "`tsc` verifica o projeto e gera o JavaScript.",
    ],
    whenToUse: ["Projetos que vão crescer ou ter mais de uma pessoa.", "Com `strict` ligado desde o início, porque ligar depois dá mais trabalho."],
    limitations: ["Os tipos não existem na execução e não validam o que vem de fora.", "O código precisa ser compilado ou ter os tipos removidos antes de rodar no navegador."],
    example: {
      intro: "Tipos em parâmetros, em um retorno, em um array e em um valor opcional.",
      samples: [{ language: "TypeScript", code: `function formatarPreco(valor: number, moeda?: string): string {
  return \`\${moeda ?? "R$"} \${valor.toFixed(2)}\`;
}

const precos: number[] = [10, 25.5];
const total = precos[0] + precos[1]; // inferido como number

console.log(formatarPreco(total));
console.log(formatarPreco(total, "US$"));
// formatarPreco("35"); → erro de compilação: texto não é número` }],
      result: "R$ 35.50\nUS$ 35.50",
      explanation: "`moeda` pode faltar, e por isso o tipo dela inclui `undefined`. O operador `??` fornece o valor padrão.",
    },
    commonMistake: {
      title: "Usar `any` para calar o erro",
      description: "`any` desliga a verificação naquele valor e em tudo o que vier dele. Descreva o tipo certo ou use `unknown`, que obriga a conferir antes de usar.",
      sample: { language: "TypeScript", code: `function dobrar(valor: any) {
  return valor * 2; // aceita qualquer coisa: dobrar("oi") é NaN
}` },
    },
    related: ["variaveis-e-tipos", "tipagem-estrutural", "funcoes"],
  },
  "tipagem-estrutural": {
    slug: "tipagem-estrutural",
    title: "Tipagem estrutural",
    domain: "fundamentos-da-programacao",
    track: "typescript",
    aliases: ["Interfaces e tipos", "Interface", "Structural typing"],
    keywords: ["type", "inferência", "compatibilidade", "propriedade", "any", "unknown"],
    summary: "No TypeScript, um valor é aceito pelo formato que tem, e não pelo nome do tipo.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "O tipo pede", items: ["`nome: string`"] },
        { title: "O valor tem", items: ["`nome: \"Ana\"`", "`idade: 30`"] },
        { title: "Resultado", items: ["Compatível: tudo o que foi pedido existe."] },
      ],
    },
    visualCaption: "Ter propriedades a mais não impede a compatibilidade. Faltar uma, sim.",
    whatItIs: ["O TypeScript compara a estrutura dos tipos. Se um objeto tem as propriedades exigidas, com tipos compatíveis, ele serve, mesmo sem declarar nenhuma relação com a interface."],
    problem: ["O JavaScript aceita qualquer valor em qualquer lugar, e o erro só aparece quando o trecho é executado. Descrever o formato esperado permite que o editor aponte o problema antes."],
    howItWorks: [
      "`interface` e `type` dão nome a um formato.",
      "O compilador infere o tipo de muitas expressões sem anotação.",
      "Na atribuição e na chamada, ele verifica se o formato recebido contém o exigido.",
      "Os tipos são apagados na geração do JavaScript e não existem durante a execução.",
    ],
    whenToUse: ["Descrever parâmetros e retornos públicos.", "Modelar os dados que circulam entre partes do sistema."],
    limitations: ["Tipos não validam dados externos. Uma resposta de API pode não ter o formato declarado.", "`any` desliga a verificação. Prefira `unknown`, que obriga a verificar antes de usar.", "Dois conceitos com o mesmo formato, como dois ids em texto, são intercambiáveis."],
    example: {
      intro: "A função pede apenas um nome. Pessoas e empresas servem.",
      samples: [{ language: "TypeScript", code: `interface ComNome {
  nome: string;
}

function saudar(alvo: ComNome): string {
  return \`Olá, \${alvo.nome}\`;
}

const pessoa = { nome: "Ana", idade: 30 };
const empresa = { nome: "Acme", cnpj: "00.000.000/0001-00" };

console.log(saudar(pessoa));
console.log(saudar(empresa));` }],
      result: "Olá, Ana\nOlá, Acme",
      explanation: "Nenhum dos objetos menciona `ComNome`. Um objeto sem `nome` seria recusado na compilação.",
    },
    commonMistake: {
      title: "Confiar em as para dados externos",
      description: "`as` não converte nem verifica nada: só diz ao compilador para acreditar em você. Valide o dado recebido antes de tratá-lo como o tipo.",
      sample: { language: "TypeScript", code: `// Se a API mudar, o erro aparece longe daqui
const usuario = (await resposta.json()) as Usuario;` },
    },
    related: ["unioes-discriminadas", "generics", "validacao-com-dto"],
  },
  "unioes-discriminadas": {
    slug: "unioes-discriminadas",
    title: "Uniões discriminadas",
    domain: "fundamentos-da-programacao",
    track: "typescript",
    aliases: ["Discriminated unions", "Union types", "Narrowing"],
    keywords: ["estado", "never", "estreitamento", "switch", "exaustivo"],
    summary: "Descrevem um valor que pode ter formatos diferentes, identificados por um campo em comum.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "carregando", items: ["Sem outros campos."] },
        { title: "sucesso", items: ["Tem `itens`."] },
        { title: "erro", items: ["Tem `mensagem`."] },
      ],
    },
    visualCaption: "O campo `status` diz qual formato está presente e quais campos existem.",
    whatItIs: ["Uma união, escrita com `|`, aceita um entre vários tipos. Ela é discriminada quando todos têm um campo literal em comum, como `status`, que permite distinguir um do outro."],
    problem: ["Um objeto com vários campos opcionais permite combinações sem sentido, como estar carregando e ter erro ao mesmo tempo. A união deixa representar apenas os estados que existem."],
    howItWorks: [
      "Cada variante declara um valor literal para o campo discriminante.",
      "Ao comparar esse campo, o compilador estreita o tipo naquele ramo.",
      "Dentro do ramo, só os campos daquela variante ficam disponíveis.",
      "Atribuir o restante a `never` faz a compilação falhar se surgir uma variante não tratada.",
    ],
    whenToUse: ["Estados de tela ou de requisição.", "Eventos e mensagens de formatos variados.", "Resultado que pode ser sucesso ou falha."],
    limitations: ["Para variantes que mudam sem parar e têm muito comportamento, objetos polimórficos podem ser melhores.", "O discriminante precisa ser um tipo literal. Com `string`, o estreitamento não funciona."],
    example: {
      intro: "Uma função que descreve cada estado de uma busca.",
      samples: [{ language: "TypeScript", code: `type Busca =
  | { status: "carregando" }
  | { status: "sucesso"; itens: string[] }
  | { status: "erro"; mensagem: string };

function descrever(busca: Busca): string {
  switch (busca.status) {
    case "carregando":
      return "Carregando";
    case "sucesso":
      return \`\${busca.itens.length} itens\`;
    case "erro":
      return \`Falhou: \${busca.mensagem}\`;
  }
}

console.log(descrever({ status: "sucesso", itens: ["a", "b"] }));
console.log(descrever({ status: "erro", mensagem: "sem conexão" }));` }],
      result: "2 itens\nFalhou: sem conexão",
      explanation: "`busca.itens` só é aceito no ramo de sucesso. Se uma variante nova for criada, o retorno `string` deixa de ser garantido e o compilador avisa.",
    },
    commonMistake: {
      title: "Modelar estados com campos opcionais",
      description: "Esse formato aceita `carregando` verdadeiro com `erro` preenchido, e cada uso precisa adivinhar o que vale.",
      sample: { language: "TypeScript", code: `interface Busca {
  carregando?: boolean;
  itens?: string[];
  erro?: string;
}` },
    },
    related: ["tipagem-estrutural", "condicionais", "estado-no-react"],
  },
  generics: {
    slug: "generics",
    title: "Generics",
    domain: "fundamentos-da-programacao",
    track: "typescript",
    aliases: ["Tipos genéricos", "Genéricos"],
    keywords: ["parâmetro de tipo", "extends", "keyof", "reutilização"],
    summary: "Parâmetros de tipo que permitem reutilizar um código sem perder a informação sobre os dados.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Chamada", detail: "`primeiro([10, 20])`" },
        { title: "Inferência", detail: "`T` passa a ser `number`." },
        { title: "Retorno", detail: "`number | undefined`, e não `any`." },
      ],
    },
    visualCaption: "O tipo que entra determina o tipo que sai.",
    whatItIs: ["Generics são tipos que recebem outros tipos como parâmetro. A função ou estrutura é escrita uma vez, e o tipo concreto é definido em cada uso."],
    problem: ["Uma função que devolve o primeiro item de qualquer lista poderia usar `any`, mas o retorno perderia o tipo. A alternativa seria repetir a função para cada tipo."],
    howItWorks: [
      "O parâmetro aparece entre `<` e `>`, como em `<T>`.",
      "Na chamada, o compilador costuma inferir `T` pelos argumentos.",
      "`T extends Algo` exige um formato mínimo.",
      "`keyof T` representa os nomes das propriedades de `T`.",
    ],
    whenToUse: ["Coleções e funções utilitárias.", "Componentes ou clientes de API que trabalham com vários tipos.", "Quando há relação entre o tipo de entrada e o de saída."],
    limitations: ["Um parâmetro usado uma única vez na assinatura quase sempre é desnecessário.", "Tipos muito elaborados tornam as mensagens de erro difíceis de entender."],
    example: {
      intro: "Extraia uma propriedade de cada item, com verificação do nome.",
      samples: [{ language: "TypeScript", code: `function extrair<T, K extends keyof T>(itens: T[], chave: K): T[K][] {
  return itens.map((item) => item[chave]);
}

const livros = [
  { titulo: "Dom Casmurro", ano: 1899 },
  { titulo: "Vidas Secas", ano: 1938 },
];

console.log(extrair(livros, "titulo").join(", "));
console.log(Math.max(...extrair(livros, "ano")));` }],
      result: "Dom Casmurro, Vidas Secas\n1938",
      explanation: "O compilador sabe que a primeira chamada devolve textos e a segunda, números. `extrair(livros, \"autor\")` não compila.",
    },
    commonMistake: {
      title: "Usar generics para esconder uma conversão",
      description: "Aqui `T` não vem de nenhum argumento. Quem chama escolhe o tipo que quiser, e nada verifica se o dado corresponde. É um `as` disfarçado.",
      sample: { language: "TypeScript", code: `function ler<T>(json: string): T {
  return JSON.parse(json); // nenhuma garantia real
}` },
    },
    related: ["tipagem-estrutural", "listas-encadeadas", "unioes-discriminadas"],
  },
} satisfies ConceptMap;
