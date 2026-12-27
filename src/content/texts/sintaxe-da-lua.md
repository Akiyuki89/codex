> [!definicao]
>
> A **sintaxe** é o conjunto de regras de escrita da linguagem. Na Lua, um **bloco** é um trecho que abre com uma palavra, como `then`, `do` ou `function`, e fecha sempre com a palavra **`end`**.

> [!analogia] As caixas da mudança
>
> Na mudança, você abre uma caixa, põe os pratos e **fecha com fita**. Uma caixa pode ir dentro de outra, mas a de dentro fecha primeiro. Se sobrar caixa aberta, o caminhão não sai. O `end` é a fita.

```animacao
caixas-da-mudanca-lua
```

## Um exemplo com quase tudo

```lua estoque.lua
-- Diz a situação de um produto
local function situacao(estoque)
  if estoque == nil then
    return "não cadastrado"
  elseif estoque > 0 then
    return "disponível: " .. estoque
  end
  return "esgotado"
end

print(situacao(5))
print(situacao(0))
print(situacao(nil))
```

```text
disponível: 5
esgotado
não cadastrado
```

Conte as caixas: o `if` tem o seu `end`, e a `function` tem o dela. O `elseif` não abre uma caixa nova, ele continua a mesma.

## O kit de sobrevivência

| Escreve-se | Significa |
| --- | --- |
| `local x = 10` | Cria a variável `x` |
| `if … then … end` | Se |
| `for i = 1, 3 do … end` | Repete |
| `function f() … end` | Cria uma função |
| `==` e `~=` | Igual e **diferente** |
| `and`, `or`, `not` | E, ou, não |
| `"a" .. "b"` | Junta textos |
| `nil` | Nada, ausência de valor |

Quem vem de outras linguagens estranha dois: o diferente é `~=`, e não `!=`. E juntar texto é com `..`, e não com `+`.

## Comentários

São bilhetes para gente. A Lua pula todos.

```lua
-- comentário de uma linha

--[[
  comentário longo,
  com várias linhas
--]]

print("só isto aparece") -- também pode vir no fim
```

```text
só isto aparece
```

Truque útil: cerque um trecho de código assim para desligá-lo. Para religar, ponha um hífen a mais na abertura, `---[[`. Ela vira um comentário comum de uma linha, e o trecho volta a funcionar. É por isso que o fechamento costuma ser escrito `--]]`.

## Espaços não mandam

A Lua não liga para recuo nem para quebra de linha. As duas formas abaixo são iguais para ela:

```lua
if 2 > 1 then print("curto") end

if 2 > 1 then
  print("longo")
end
```

```text
curto
longo
```

Mas **gente** liga. O costume é recuar o conteúdo de cada bloco, com dois espaços ou uma tabulação, e escolher um dos dois para o projeto todo.

## Esqueceu a fita

```lua
if 2 > 1 then
  print("faltou fechar")
```

```text
lua: main.lua:3: 'end' expected (to close 'if' at line 1) near <eof>
```

O recado é completo: esperava um `end` para fechar o `if` da linha 1, e o arquivo acabou (`<eof>` é *end of file*, fim do arquivo).

> [!nao] Não use palavra reservada como nome
>
> Estas são da linguagem e não podem batizar variável: `and break do else elseif end false for function global goto if in local nil not or repeat return then true until while`. São só **23**. A `global` entrou na 5.5.

> [!atencao] Maiúscula conta
>
> `total`, `Total` e `TOTAL` são três nomes diferentes. E `And` não é `and`. As palavras da linguagem são todas minúsculas. O costume é usar `minusculas_com_sublinhado` ou `camelCase` para variáveis, e inicial maiúscula para o que funciona como [classe](/conceitos/classes-em-lua).
