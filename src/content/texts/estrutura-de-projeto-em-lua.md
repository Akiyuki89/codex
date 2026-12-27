> [!definicao]
>
> **Estruturar** um projeto é decidir em que arquivo e em que pasta mora cada parte. A Lua não obriga nada. Há um costume que funciona bem do projeto pequeno ao médio.

> [!analogia] A cozinha arrumada
>
> Panelas embaixo, temperos na prateleira, facas na gaveta. Qualquer pessoa entra e **acha** o sal. Se cada coisa fica onde coube, só o dono cozinha, e com esforço.

```animacao
cozinha-arrumada-lua
```

## O tamanho pede a forma

```arvore
tarefas/
├── main.lua  # junta tudo e começa o programa
├── src/
│   ├── lista.lua  # as regras: adicionar, concluir
│   ├── arquivo.lua  # ler e gravar no disco
│   └── tela.lua  # o que aparece para a pessoa
├── spec/
│   └── lista_spec.lua  # testes das regras
├── .luacheckrc  # ajustes do luacheck
├── stylua.toml  # ajustes do StyLua
└── tarefas-dev-1.rockspec  # nome, versão e dependências
```

Um programa de 80 linhas não precisa disso: um `main.lua` basta. Separe quando você começar a **rolar a tela** à procura das coisas.

## O main só apresenta as pessoas

```lua src/lista.lua
local M = {}

function M.nova() return { itens = {} } end

function M.adicionar(lista, texto)
  if texto == "" then return nil, "texto vazio" end
  lista.itens[#lista.itens + 1] = { texto = texto, feita = false }
  return #lista.itens
end

return M
```

```lua src/tela.lua
local M = {}

function M.mostrar(lista)
  for i, item in ipairs(lista.itens) do
    print(string.format("%d. [%s] %s", i, item.feita and "x" or " ", item.texto))
  end
end

return M
```

```lua main.lua
package.path = "./src/?.lua;" .. package.path

local lista = require("lista")
local tela = require("tela")

local minhas = lista.nova()
lista.adicionar(minhas, "regar a planta")
lista.adicionar(minhas, "comprar pão")
tela.mostrar(minhas)
```

```bash
lua main.lua
```

```text
1. [ ] regar a planta
2. [ ] comprar pão
```

Repare: `lista.lua` não tem nenhum `print`. Ele só **calcula**. Por isso dá para testá-lo sem olhar a tela, e trocar a tela por uma página web sem tocar nas regras.

## Quem pode chamar quem

```ramos
main.lua conhece todos
tela.lua mostra e não decide
arquivo.lua lê e grava e não decide
lista.lua decide e não conhece a tela nem o disco
```

As setas vão **para** as regras, e nunca saem delas. Se `lista.lua` precisar de um `require("tela")`, algo está no lugar errado.

## Passe o que a função precisa

Em vez de buscar a hora ou o arquivo lá dentro, receba de fora:

```lua
local function saudacao(hora)
  if hora < 12 then return "bom dia" end
  if hora < 18 then return "boa tarde" end
  return "boa noite"
end

print(saudacao(9), saudacao(20))
```

```text
bom dia    boa noite
```

Quem chama passa `os.date("*t").hour`. O teste passa 9 e 20, sem esperar anoitecer.

> [!sim] Nomes que contam
>
> Pastas e arquivos em minúsculas, com o nome do **assunto**: `estoque.lua`, `pagamento.lua`. Evite `funcoes.lua` e `util2.lua`.

> [!atencao] O hospedeiro manda
>
> Dentro de um programa, a forma é dele. O LÖVE exige `main.lua` na raiz. O Neovim procura em `lua/` e `plugin/`. Aprenda primeiro a regra da casa e aplique o resto por dentro.
