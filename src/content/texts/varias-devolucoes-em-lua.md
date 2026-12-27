> [!definicao]
>
> Uma função em Lua pode devolver **mais de um valor** no mesmo `return`. Quem chama recebe cada um em uma variável.

> [!analogia] O troco no caixa
>
> Você paga, e o caixa devolve **três coisas** de uma vez: o troco, a nota e a sacola. Se você só estender uma mão, pega o troco, e o resto fica no balcão. Não dá erro. Você é que não pegou.

```animacao
troco-no-caixa-lua
```

## Estender as mãos

```lua
local function pagar(preco, dinheiro)
  local troco = dinheiro - preco
  return troco, "nota 551", "sacola"
end

local troco, nota, pacote = pagar(30, 50)
print(troco, nota, pacote)

local so_troco = pagar(30, 50)
print(so_troco)
```

```text
20    nota 551    sacola
20
```

Para pegar só o segundo, use `_` no lugar do que não interessa: `local _, nota = pagar(30, 50)`.

A biblioteca padrão usa muito isso. `math.modf` devolve a parte inteira e a parte decimal, e `string.find` devolve o começo e o fim do que achou:

```lua
print(math.modf(3.25))
print(string.find("lua cheia", "cheia"))
```

```text
3    0.25
5    9
```

## A regra da última posição

Esta regra explica muita surpresa. Numa lista de valores, só a **última** chamada entrega tudo. As outras entregam **um**:

```lua
local function dois() return "a", "b" end

print(dois(), "fim")
print("início", dois())
```

```text
a    fim
início    a    b
```

Na primeira linha, `dois()` estava no meio e perdeu o `"b"`.

## Cortar de propósito

Parênteses em volta da chamada deixam passar só o primeiro valor:

```lua
print((string.gsub("lua", "l", "r")))
print(string.gsub("lua", "l", "r"))
```

```text
rua
rua    1
```

O `gsub` devolve o texto novo **e** quantas trocas fez. Sem os parênteses, o número aparece junto. É um clássico quando se passa o resultado para outra função.

## Lista e valores soltos

```lua
local nota = { 7, 9, 5 }
print(math.max(table.unpack(nota)))

local pacote = table.pack(pcall(error, "ops"))
print(pacote.n, pacote[1], pacote[2])
```

```text
9
2    false    ops
```

- `table.unpack` **espalha** a lista em valores soltos.
- `table.pack` faz o contrário e guarda a quantidade no campo `n`.

Na 5.1 e no LuaJIT, a função se chama só `unpack`. Uma linha serve para todas as versões: `local unpack = table.unpack or unpack`.

> [!nao] Não passe de três
>
> Uma função que devolve seis valores obriga quem chama a decorar a ordem. A partir de quatro, devolva uma **tabela com nomes**: `return { troco = 20, nota = "551" }`.

> [!atencao] O par “resultado ou nil, mensagem”
>
> Em Lua, é tradição a função que pode falhar devolver o resultado ou, no fracasso, `nil` **e** o motivo. `io.open` faz assim. É tão importante que tem [artigo próprio](/conceitos/nil-e-mensagem-em-lua).
