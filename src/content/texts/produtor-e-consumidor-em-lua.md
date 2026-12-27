> [!definicao]
>
> **Produtor e consumidor** é um arranjo em que uma parte do programa **cria** itens e outra os **usa**. Com corrotinas, as duas são escritas como laços normais e se revezam a cada item.

> [!analogia] A chapa e o balcão da pastelaria
>
> Um frita, o outro serve. Se o da chapa disparar, os pastéis esfriam numa pilha. Se ele esperar o pedido, sai **um pastel quente por vez**, e ninguém corre nem fica parado à toa.

```animacao
pastelaria-lua
```

## Quem pede manda no ritmo

```lua
local function produtor()
  return coroutine.create(function()
    for _, sabor in ipairs({ "queijo", "carne" }) do
      print("fritou", sabor)
      coroutine.yield(sabor)
    end
  end)
end

local function consumidor(chapa)
  while true do
    local ok, pastel = coroutine.resume(chapa)
    if not ok then error(pastel, 0) end
    if not pastel then break end
    print("serviu", pastel)
  end
end

consumidor(produtor())
```

```text
fritou    queijo
serviu    queijo
fritou    carne
serviu    carne
```

Fritou um, serviu um. Nunca houve dois na bandeja.

## Uma etapa no meio

Agora alguém embala. Ele é **consumidor** da chapa e **produtor** para o balcão:

```lua
local function linhas(texto)
  return coroutine.wrap(function()
    for linha in texto:gmatch("[^\n]+") do coroutine.yield(linha) end
  end)
end

local function numerar(origem)
  return coroutine.wrap(function()
    local n = 0
    for linha in origem do
      n = n + 1
      coroutine.yield(n .. ": " .. linha)
    end
  end)
end

for linha in numerar(linhas("sol\nlua\nmar")) do
  print(linha)
end
```

```text
1: sol
2: lua
3: mar
```

A função `numerar` não sabe de onde vêm as linhas nem para onde vão. Troque `linhas(texto)` por `io.lines("grande.txt")`, e ela serve para um arquivo de vários gigabytes, com a memória parada.

## Quando o produtor é mais rápido

Às vezes compensa juntar alguns antes de servir, por exemplo para gravar no banco em **lotes**:

```lua
local function em_lotes(origem, tamanho)
  return coroutine.wrap(function()
    local lote = {}
    for item in origem do
      lote[#lote + 1] = item
      if #lote == tamanho then
        coroutine.yield(lote)
        lote = {}
      end
    end
    if #lote > 0 then coroutine.yield(lote) end
  end)
end

for lote in em_lotes(("a b c d e"):gmatch("%a"), 2) do
  print(#lote, table.concat(lote, ","))
end
```

```text
2    a,b
2    c,d
1    e
```

O último lote veio menor. O `if` depois do laço é a linha que as pessoas esquecem, e é ela que salva os itens finais.

| Vantagem | De onde vem |
| --- | --- |
| Memória baixa | Só um item, ou um lote, existe por vez |
| Peças soltas | Cada etapa conhece apenas a anterior |
| Parar cedo | Se o consumidor desiste, nada mais é produzido |

> [!nao] Não use para dois programas diferentes
>
> Aqui, produtor e consumidor vivem no **mesmo** processo. Entre dois programas ou duas máquinas, o papel é de uma fila de verdade, como as do [Redis](/conceitos/filas-com-listas-e-streams).

> [!atencao] gmatch e io.lines já são produtores
>
> Repare que as funções aceitam qualquer coisa que sirva num `for`. As duas da biblioteca padrão encaixam sem adaptação. Ao desenhar as suas etapas, receba e devolva **iteradores**, e tudo se conecta.
