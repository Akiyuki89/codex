> [!definicao]
>
> O **luacheck** é um ***linter***: um programa que **lê** o seu código sem rodá-lo e aponta o que parece engano. Em Lua ele vale ouro, porque a linguagem aceita calada um nome escrito errado.

> [!analogia] O revisor de redação
>
> Ele não sabe se a sua história é boa. Mas marca com lápis: “esta palavra não existe”, “você apresentou o João e ele nunca mais apareceu”. Leva um minuto, e evita passar vergonha.

```animacao
revisor-de-redacao-lua
```

## Quatro enganos em treze linhas

Leia e tente achar antes de ver a resposta:

```lua loja.lua
local M = {}
local taxa = 5

function M.total(itens)
  local soma = 0
  for i, item in ipairs(itens) do
    soma = soma + item.preco
  end
  totla = soma
  return sum
end

return M
```

```bash
luacheck loja.lua
```

```text
Checking loja.lua                                 4 warnings

    loja.lua:2:7: unused variable taxa
    loja.lua:6:7: unused loop variable i
    loja.lua:9:3: setting non-standard global variable totla
    loja.lua:10:10: accessing undefined variable sum

Total: 4 warnings / 0 errors in 1 file
```

| Aviso | O que aconteceu |
| --- | --- |
| `unused variable taxa` | Foi criada e ninguém usa. Esqueceu de cobrar? |
| `unused loop variable i` | O índice não serve para nada. Use `_` |
| `setting non-standard global` | `totla` criou uma [global](/conceitos/variaveis-em-lua) sem querer |
| `accessing undefined variable` | `sum` não existe: a função devolveria `nil` |

A Lua rodaria esse arquivo sem reclamar. Os números são **linha e coluna**.

O arquivo consertado:

```lua loja.lua
local M = {}

function M.total(itens)
  local soma = 0
  for _, item in ipairs(itens) do
    soma = soma + item.preco
  end
  return soma
end

return M
```

```bash
luacheck loja.lua
```

```text
Checking loja.lua                                 OK

Total: 0 warnings / 0 errors in 1 file
```

## Instalar

```bash
luarocks --lua-version 5.4 install luacheck
```

O `5.4` tem motivo. A versão atual, a **1.2.0**, para com erro se for executada pela Lua **5.5**, porque altera a variável de um `for`, o que a [5.5 proíbe](/conceitos/for-em-lua). E ela também não conhece a palavra [`global`](/conceitos/declaracao-global-em-lua), nova da 5.5: aponta erro de sintaxe.

## Contar o que é permitido

O seu programa roda dentro de um jogo ou de um editor? Então há globais que o luacheck não conhece:

```lua main.lua
function love.draw()
  love.graphics.print("oi", 10, 10)
end
```

```bash
luacheck main.lua
```

```text
Checking main.lua                                 2 warnings

    main.lua:1:10: mutating non-standard global variable love
    main.lua:2:3: accessing undefined variable love

Total: 2 warnings / 0 errors in 1 file
```

Um arquivo `.luacheckrc`, na raiz do projeto, explica. Ele é escrito em Lua:

```lua .luacheckrc
std = "luajit+love"
max_line_length = 100
exclude_files = { "lua_modules/" }
files["spec/"] = { std = "+busted" }
```

```bash
luacheck .
```

```text
Checking loja.lua                                 OK
Checking main.lua                                 OK

Total: 0 warnings / 0 errors in 2 files
```

| Opção | Para que serve |
| --- | --- |
| `std` | O conjunto de nomes conhecidos: `lua51`, `lua54`, `luajit`, `love`, `busted` |
| `globals` | Globais suas que podem ser **lidas e mudadas** |
| `read_globals` | Globais que só podem ser **lidas**, como `vim` ou `ngx` |

## Calar um aviso

Às vezes o aviso está certo e você também. Diga isso na linha, com o código do aviso:

```lua aviso.lua
local function ao_clicar(x, y, botao) -- luacheck: ignore 212
  print(x, y)
end

ao_clicar(1, 2, "esquerdo")
```

```bash
luacheck aviso.lua
```

```text
Checking aviso.lua                                OK

Total: 0 warnings / 0 errors in 1 file
```

O `212` é “argumento não usado”. Para descobrir o número de um aviso, rode com `--codes`.

> [!sim] Ligue no editor
>
> As extensões de Lua mostram os avisos enquanto você digita. O nome errado fica sublinhado antes mesmo de salvar.

> [!nao] Não cale tudo
>
> Um `ignore` sem número esconde **todos** os avisos daquela linha, também os que ainda vão aparecer. Ponha sempre o código.

> [!atencao] Quem entra no projeto
>
> O luacheck termina com código diferente de zero quando há aviso. Numa conferência automática, isso já barra a mudança. Num projeto antigo com mil avisos, comece barrando só os da família `1`, os de globais: `luacheck . --only 1`.
