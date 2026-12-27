> [!definicao]
>
> O **LuaLS** (*lua-language-server*) é o programa que dá ao editor o completar, a explicação e os avisos. As **anotações** são comentários com três traços, `---@`, em que você conta a ele os **tipos** do seu código.

> [!analogia] A bula do remédio
>
> O comprimido funciona com ou sem ela. Mas a bula diz o que tem dentro, quanto tomar e com o que **não** misturar. O farmacêutico lê e avisa: “este não combina com aquele”. As anotações são a bula, e o LuaLS é o farmacêutico.

```animacao
bula-do-remedio-lua
```

## Descrever uma função

```lua loja.lua
---@class Produto
---@field nome string
---@field preco number
---@field estoque? integer

---Soma os preços de uma lista.
---@param itens Produto[]
---@return number
local function total(itens)
  local soma = 0
  for _, item in ipairs(itens) do
    soma = soma + item.preco
  end
  return soma
end

---@type Produto
local cafe = { nome = "café" }

print(total("café"))
print(cafe.peso)
```

| Anotação | O que diz |
| --- | --- |
| `---@class` e `---@field` | O desenho de uma tabela, campo por campo |
| `---@param` | O tipo de um argumento |
| `---@return` | O tipo do que volta |
| `---@type` | O tipo de uma variável |

O `?` marca o que pode faltar. `Produto[]` é uma lista de produtos. E `string|number` aceita os dois.

## O que ele percebe

No editor, os avisos aparecem sublinhados. No terminal, o mesmo programa confere a pasta toda:

```bash
lua-language-server --check . --checklevel=Warning --logpath=./log
```

```text
loja.lua:20:13 [Warning] Cannot assign `string` to parameter `Produto[]`.
loja.lua:21:12 [Warning] Undefined field `peso`. (undefined-field)
loja.lua:18:14 [Warning] Missing required fields in type `Produto`: `preco` (missing-fields)
```

São três enganos, e o código nem rodou:

- o café foi criado **sem preço**;
- `total` recebeu um texto no lugar da lista;
- `peso` não existe em `Produto`.

O código entre parênteses, no fim, é o nome do aviso. Serve para calar um deles: `---@diagnostic disable-next-line: undefined-field`.

## Instalar

| Onde | Como |
| --- | --- |
| VS Code | A extensão **Lua**, de sumneko |
| Neovim | Baixe o `lua-language-server` e ligue com `vim.lsp.enable("lua_ls")` |
| Terminal | O pacote do GitHub `LuaLS/lua-language-server`, ou `brew install lua-language-server` |

No Neovim, o nome `lua_ls` vem das configurações prontas do `nvim-lspconfig`.

## Contar onde você está

Num jogo LÖVE, o LuaLS diria que `love` não existe. O arquivo `.luarc.json`, na raiz, explica:

```json .luarc.json
{
  "runtime.version": "LuaJIT",
  "diagnostics.globals": ["love"],
  "workspace.ignoreDir": ["lua_modules"]
}
```

```lua loja.lua
function love.draw()
  love.graphics.print("oi", 10, 10)
end
```

```bash
lua-language-server --check . --checklevel=Warning --logpath=./log
```

```text
Diagnosis completed, no problems found
```

## Tipos que valem a pena

Um **conjunto fechado** de textos evita erro de digitação:

```lua pedido.lua
---@alias Situacao "aberto"|"pago"|"enviado"

---@param situacao Situacao
local function mudar(situacao)
  print("agora está " .. situacao)
end

mudar("pagou")
```

```bash
lua-language-server --check . --checklevel=Warning --logpath=./log
```

```text
pedido.lua:8:7 [Warning] Cannot assign `string` to parameter `"aberto"|"enviado"|"pago"`.
```

Ao digitar `mudar(`, o editor oferece as três palavras.

> [!sim] Anote as portas
>
> Descreva as funções que os **outros** usam e as tabelas que passeiam pelo programa. Dentro de uma função curta, o LuaLS deduz sozinho.

> [!nao] Não é uma trava
>
> Quando o programa roda, a Lua ignora tudo isso. Dados que vêm de fora, de um arquivo ou da rede, precisam de [conferência de verdade](/conceitos/assert-em-lua).

> [!atencao] Genérico também existe
>
> `---@generic T`, com `---@param lista T[]` e `---@return T?`, diz “devolvo um item do mesmo tipo da lista”. O completar passa a funcionar também no resultado.
