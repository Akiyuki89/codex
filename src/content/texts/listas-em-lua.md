> [!definicao]
>
> Uma **lista** em Lua é uma tabela cujas chaves são 1, 2, 3 e assim por diante, **sem pular nenhuma**. O tamanho dela é `#lista`.

> [!analogia] A fila do cinema
>
> Cada pessoa tem um número: a primeira é a **1**. Alguém chega e entra **no fim**. Se alguém fura a fila lá na frente, **todo mundo dá um passo para trás**. Se alguém desiste, todos dão um passo à frente. A lista faz igual.

```animacao
fila-do-cinema-lua
```

## Montar e consultar

```lua
local fila = { "Ana", "Bia", "Caio" }

print(#fila)
print(fila[1], fila[#fila])
print(fila[0], fila[9])
```

```text
3
Ana    Caio
nil    nil
```

A primeira posição é **1**. `fila[0]` não dá erro, só responde `nil`, e é aí que quem vem de outras linguagens se confunde.

## Chegar e sair

```lua
local fila = { "Ana", "Bia" }

table.insert(fila, "Caio")
table.insert(fila, 1, "Duda")
print(table.concat(fila, " "))

local saiu = table.remove(fila, 1)
print(saiu, table.concat(fila, " "))

table.remove(fila)
print(table.concat(fila, " "))
```

```text
Duda Ana Bia Caio
Duda    Ana Bia Caio
Ana Bia
```

| Chamada | Faz |
| --- | --- |
| `table.insert(t, x)` | Põe no fim |
| `table.insert(t, pos, x)` | Põe na posição e empurra os outros |
| `table.remove(t)` | Tira do fim e devolve o item |
| `table.remove(t, pos)` | Tira da posição e fecha o espaço |

Um atalho comum para pôr no fim é `t[#t + 1] = x`.

## O custo de furar a fila

Mexer no fim é rápido. Mexer no começo move **todos** os outros. Com dez itens, tanto faz. Com cem mil, dentro de um laço, o programa se arrasta. Para uma fila de verdade, há [um jeito melhor](/conceitos/pilhas-e-filas-em-lua).

## Remover enquanto percorre

Tirar itens andando para a frente faz pular alguns, porque os seguintes mudam de lugar. Ande **de trás para a frente**:

```lua
local numeros = { 1, 2, 2, 3, 2 }

for i = #numeros, 1, -1 do
  if numeros[i] == 2 then
    table.remove(numeros, i)
  end
end

print(table.concat(numeros, " "))
```

```text
1 3
```

O que se move já foi visitado. Outra saída é montar uma lista nova só com o que fica.

> [!nao] Não apague do meio com nil
>
> `fila[2] = nil` abre um **buraco**, e o `#` deixa de ser confiável. Para tirar do meio, use `table.remove`. Veja [buracos em listas](/conceitos/buracos-em-listas-em-lua).

> [!atencao] Começar em 1 tem uma vantagem
>
> O último item é `t[#t]`, sem “menos um”, e `for i = 1, #t` cobre tudo. Você pode guardar algo em `t[0]`, mas `#`, `ipairs` e a biblioteca `table` vão ignorar.
