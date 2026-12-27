> [!definicao]
>
> Um **iterador** é uma função que entrega **um item a cada chamada** e devolve `nil` quando acaba. O `for … in` chama essa função por você, volta após volta.

> [!analogia] O dispensador de senhas
>
> Você aperta e sai **uma** senha: 1. Aperta de novo: 2. A máquina não imprime todas de manhã. Ela só lembra **qual foi a última**. Quando o papel acaba, não sai nada, e a fila entende.

```animacao
dispensador-de-senhas-lua
```

## A primeira máquina

```lua
local function contar_ate(limite)
  local n = 0
  return function()
    n = n + 1
    if n <= limite then return n end
  end
end

for senha in contar_ate(3) do
  print("senha", senha)
end
```

```text
senha    1
senha    2
senha    3
```

- `contar_ate(3)` devolve uma [closure](/conceitos/closures-em-lua) que lembra `n`.
- O `for` a chama até receber `nil`. Uma função que termina sem `return` conta como `nil`.

## Um iterador útil

A lista de trás para a frente, com posição e item:

```lua
local function ao_contrario(lista)
  local i = #lista + 1
  return function()
    i = i - 1
    if i > 0 then return i, lista[i] end
  end
end

for i, dia in ao_contrario({ "seg", "ter", "qua" }) do
  print(i, dia)
end
```

```text
3    qua
2    ter
1    seg
```

Quem usa não vê a conta com o índice. Ela ficou escrita uma vez só.

## Em ordem de chave

Junte o que você já sabe e resolva de vez o `pairs` sem ordem:

```lua
local function em_ordem(t)
  local chaves = {}
  for k in pairs(t) do chaves[#chaves + 1] = k end
  table.sort(chaves)

  local i = 0
  return function()
    i = i + 1
    return chaves[i], t[chaves[i]]
  end
end

for fruta, preco in em_ordem({ uva = 9, caju = 4, pera = 7 }) do
  print(fruta, preco)
end
```

```text
caju    4
pera    7
uva    9
```

Quando `i` passa do fim, `chaves[i]` é `nil`, e o `for` para.

## O que o for faz por dentro

O `in` aceita até quatro valores. Os mais usados são três: a **função**, um **estado** fixo e o **valor inicial**. A cada volta, a função recebe o estado e o último valor:

```lua
local function proximo(limite, atual)
  if atual < limite then return atual + 1 end
end

for n in proximo, 3, 0 do
  io.write(n, " ")
end
print()
```

```text
1 2 3
```

Esse é o **iterador sem estado**: não há closure, e a mesma função serve a todos os laços. É assim que funcionam `next` e `ipairs`. O quarto valor, desde a 5.4, é algo a ser [fechado no fim](/conceitos/close-em-lua), como um arquivo.

> [!sim] Use quando
>
> O jeito de percorrer é mais complicado que um `for` simples, ou aparece em mais de um lugar: linhas de um arquivo, nós de uma árvore, páginas de um resultado.

> [!nao] Não reaproveite a closure gasta
>
> Um iterador com closure anda numa direção só. Depois que chegou ao fim, acabou. Para percorrer de novo, chame a fábrica outra vez.

> [!atencao] Quando a lógica se dobra
>
> Se o iterador precisa visitar uma árvore e você se perde guardando “onde eu estava”, use uma [corrotina](/conceitos/geradores-em-lua). Ela pausa no meio da função e lembra sozinha.
