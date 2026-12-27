> [!definicao]
>
> Os três pontos `...` na lista de parâmetros fazem a função aceitar **qualquer quantidade** de argumentos. O nome em inglês é *varargs*, de *variable arguments*.

> [!analogia] A sacola do mercado
>
> O caixa não pergunta “quantos itens?” antes de abrir a sacola. Vieram dois, entram dois. Vieram dez, entram dez. Os três pontos são a **sacola aberta**.

```animacao
sacola-do-mercado-lua
```

## Encher a sacola

```lua
local function somar(...)
  local total = 0
  for _, valor in ipairs({ ... }) do
    total = total + valor
  end
  return total
end

print(somar(2, 3))
print(somar(1, 2, 3, 4))
print(somar())
```

```text
5
10
0
```

`{ ... }` põe todos os argumentos numa tabela, e aí o `for` anda por eles. O próprio `print` é uma função assim.

## Alguns fixos, o resto solto

Os parâmetros com nome vêm primeiro. Os três pontos ficam com a sobra e são sempre os **últimos**:

```lua
local function avisar(quem, ...)
  print(quem .. ":", ...)
end

avisar("Ana", "chegou", "encomenda", 3)
```

```text
Ana:    chegou    encomenda    3
```

Dá para repassar os `...` inteiros a outra função, como foi feito com o `print`.

## Contar com select

```lua
local function contar(...)
  print("chaves:", #{ ... }, "select:", select("#", ...))
end

contar("a", "b", "c")
print(select(2, "a", "b", "c"))
```

```text
chaves:    3    select:    3
b    c
```

- `select("#", ...)` conta os argumentos.
- `select(2, ...)` entrega do segundo em diante.

Por que não usar sempre o `#{...}`? Porque um `nil` no meio confunde o `#`, como você verá em [buracos em listas](/conceitos/buracos-em-listas-em-lua). O `select` conta certo. O `table.pack(...)` também, pelo campo `n`.

## O nome na sacola, desde a 5.5

A 5.5 deixa dar um nome logo depois dos três pontos:

```lua
local function listar(...itens)
  for i = 1, itens.n do
    print(i, itens[i])
  end
end

listar("pão", nil, "leite")
```

```text
1    pão
2    nil
3    leite
```

`itens.n` traz a quantidade certa, contando o `nil`. E, se você só consulta posições, a Lua nem chega a criar a tabela, o que economiza memória.

| Precisa de | Use |
| --- | --- |
| Percorrer valores sem `nil` | `ipairs({ ... })` |
| Contar com segurança | `select("#", ...)` ou `table.pack(...).n` |
| Repassar para outra função | `outra(...)` |
| Código só para a 5.5 | `...nome` |

> [!nao] Não use para esconder parâmetros
>
> `criar(...)` não diz nada a quem lê. Se a função precisa de nome, idade e cidade, escreva os três. Guarde os pontinhos para quando a **quantidade** é livre.

> [!atencao] Os pontinhos não atravessam funções
>
> Uma função criada dentro de outra não enxerga os `...` da de fora: a Lua dá o erro `cannot use '...' outside a vararg function`. Guarde antes numa variável: `local args = { ... }`.
