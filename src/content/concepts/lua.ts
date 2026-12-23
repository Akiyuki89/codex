import type { ConceptMap } from "../types";

export const lua = {
  "sintaxe-da-lua": {
    slug: "sintaxe-da-lua",
    title: "Sintaxe da Lua",
    domain: "variantes-do-programador",
    track: "lua",
    aliases: ["local", "nil", "Primeiro programa em Lua"],
    keywords: ["função", "variável", "then", "end", "script", "começar"],
    summary: "Uma linguagem pequena, com blocos fechados por `end` e variáveis locais declaradas com `local`.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Programa principal", detail: "Um jogo ou editor, escrito em outra linguagem." },
        { title: "Lua embutida", detail: "O interpretador roda dentro dele." },
        { title: "Script", detail: "Muda regras sem recompilar o programa." },
      ],
    },
    visualCaption: "Lua também roda sozinha, pelo terminal, com o comando lua.",
    whatItIs: ["Lua é uma linguagem de script criada na PUC-Rio, em 1993. É leve e feita para ser embutida em outros programas, mas também pode ser usada de forma independente."],
    problem: ["Em um jogo escrito em C++, ajustar a força de um inimigo exigiria recompilar. Com as regras em Lua, a equipe altera um arquivo de texto e testa em seguida."],
    howItWorks: [
      "`local` cria uma variável que só existe no bloco atual.",
      "`if ... then ... end` e `function ... end` delimitam blocos.",
      "`nil` representa a ausência de valor.",
      "`..` junta textos, e `~=` significa “diferente de”.",
    ],
    whenToUse: ["Scripts de jogos, como os da LÖVE e do Roblox, que usa uma linguagem derivada, a Luau.", "Configuração e extensão de programas, como o Neovim."],
    limitations: ["A biblioteca padrão é pequena.", "Há diferenças entre versões, e muitos programas usam a 5.1. Confira qual é a do seu."],
    example: {
      intro: "Descreva a situação do estoque de um produto.",
      samples: [{ language: "Lua", code: `local function situacao(estoque)
  if estoque == nil then
    return "não cadastrado"
  elseif estoque > 0 then
    return "disponível: " .. estoque
  end
  return "esgotado"
end

print(situacao(5))
print(situacao(0))
print(situacao(nil))` }],
      result: "disponível: 5\nesgotado\nnão cadastrado",
      explanation: "O teste de `nil` vem primeiro porque comparar `nil` com um número causa erro.",
    },
    commonMistake: {
      title: "Tratar zero como falso",
      description: "Em Lua, só `nil` e `false` são falsos. O número 0 e o texto vazio contam como verdadeiros, ao contrário do que acontece em JavaScript.",
      sample: { language: "Lua", code: `if 0 then print("entra aqui") end` },
    },
    related: ["tabelas-em-lua", "condicionais", "escopo-e-closures"],
  },
  "tabelas-em-lua": {
    slug: "tabelas-em-lua",
    title: "Tabelas em Lua",
    domain: "variantes-do-programador",
    track: "lua",
    aliases: ["Table", "ipairs", "pairs"],
    keywords: ["lista", "dicionário", "índice", "coleção", "chave"],
    summary: "Uma única estrutura faz o papel de lista, dicionário e objeto.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Como lista", items: ["`{\"azul\", \"verde\"}`", "Percorra com `ipairs`"] },
        { title: "Como dicionário", items: ["`{ nome = \"Ana\" }`", "Percorra com `pairs`"] },
      ],
    },
    visualCaption: "Nas listas, a primeira posição é 1, e não 0.",
    whatItIs: ["A tabela associa chaves a valores e é a única estrutura de dados composta da Lua. Quando as chaves são 1, 2, 3 e assim por diante, ela funciona como uma lista."],
    problem: ["Com uma só estrutura, a linguagem continua pequena, e você não precisa aprender vários tipos de coleção. O mesmo valor pode ter itens em sequência e campos com nome."],
    howItWorks: [
      "`t.nome` é uma forma curta de `t[\"nome\"]`.",
      "`#t` devolve o tamanho da sequência.",
      "`table.insert` acrescenta um item, e `table.remove` retira.",
      "Atribuir `nil` a uma chave a remove.",
    ],
    whenToUse: ["Listas de itens, configurações e registros.", "Módulos: um arquivo Lua costuma devolver uma tabela com funções."],
    limitations: ["`pairs` não garante a ordem dos itens.", "Com `nil` no meio da lista, o resultado de `#` deixa de ser confiável."],
    example: {
      intro: "Use uma tabela como lista e outra como registro.",
      samples: [{ language: "Lua", code: `local cores = { "azul", "verde" }
table.insert(cores, "preto")

for posicao, cor in ipairs(cores) do
  print(posicao .. ": " .. cor)
end

local produto = { nome = "Caderno", preco = 20 }
produto.preco = 18
print(produto.nome .. " custa " .. produto.preco)
print("total de cores: " .. #cores)` }],
      result: "1: azul\n2: verde\n3: preto\nCaderno custa 18\ntotal de cores: 3",
      explanation: "`ipairs` começa no índice 1 e para no primeiro `nil`.",
    },
    commonMistake: {
      title: "Começar a contar do zero",
      description: "`cores[0]` devolve `nil`, sem erro, e o primeiro item fica em `cores[1]`. Isso costuma confundir quem vem de JavaScript ou Python.",
    },
    related: ["sintaxe-da-lua", "metatabelas-em-lua", "arrays-e-objetos"],
  },
  "metatabelas-em-lua": {
    slug: "metatabelas-em-lua",
    title: "Metatabelas em Lua",
    domain: "variantes-do-programador",
    track: "lua",
    aliases: ["Metatable", "__index", "setmetatable", "Classes em Lua"],
    keywords: ["objeto", "método", "herança", "self", "dois-pontos"],
    summary: "Uma tabela que define o comportamento de outra e permite criar objetos com métodos.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "conta:depositar(50)", detail: "Lua procura o campo em `conta`." },
        { title: "Não encontrou", detail: "Consulta `__index` na metatabela." },
        { title: "Conta.depositar", detail: "O método é achado e executado." },
      ],
    },
    visualCaption: "Todas as contas usam a mesma função, guardada em um só lugar.",
    whatItIs: ["Uma metatabela guarda campos especiais, os metamétodos, que Lua consulta em certas situações. `__index` diz onde procurar um campo ausente, e `__add`, o que fazer em uma soma."],
    problem: ["Lua não tem classes. Sem metatabelas, cada objeto precisaria carregar uma cópia das próprias funções."],
    howItWorks: [
      "`setmetatable(objeto, Conta)` liga o objeto à metatabela.",
      "`Conta.__index = Conta` faz a busca continuar em `Conta`.",
      "`function Conta:depositar(valor)` recebe o objeto em `self`.",
      "`conta:depositar(50)` equivale a `conta.depositar(conta, 50)`.",
    ],
    whenToUse: ["Vários objetos com os mesmos métodos, como personagens de um jogo.", "Tipos com operadores próprios, como vetores que podem ser somados."],
    limitations: ["Muitos níveis de busca dificultam entender de onde vem um método.", "Os campos do objeto não são privados. Para escondê-los, use variáveis locais em uma função."],
    example: {
      intro: "Crie uma conta com saldo e um método para depositar.",
      samples: [{ language: "Lua", code: `local Conta = {}
Conta.__index = Conta

function Conta.nova(saldo)
  return setmetatable({ saldo = saldo }, Conta)
end

function Conta:depositar(valor)
  self.saldo = self.saldo + valor
end

local ana = Conta.nova(100)
local rui = Conta.nova(10)
ana:depositar(50)

print(ana.saldo)
print(rui.saldo)
print(rawget(ana, "depositar"))` }],
      result: "150\n10\nnil",
      explanation: "`rawget` ignora a metatabela e mostra que o método não está no objeto: ele foi encontrado em `Conta`.",
    },
    commonMistake: {
      title: "Chamar o método com ponto",
      description: "Em `ana.depositar(50)`, o número 50 vira `self`, e a função falha ao procurar o saldo. Use dois-pontos para passar o objeto.",
      sample: { language: "Lua", code: `ana:depositar(50)      -- certo
ana.depositar(ana, 50) -- equivalente` },
    },
    related: ["tabelas-em-lua", "programacao-orientada-a-objetos", "strategy"],
  },
} satisfies ConceptMap;
