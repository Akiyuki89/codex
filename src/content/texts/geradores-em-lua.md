> [!definicao]
>
> Um **gerador** é uma corrotina que vai **soltando valores** com `yield`. Embrulhado com `coroutine.wrap`, ele entra num `for` como qualquer [iterador](/conceitos/iteradores-em-lua).

> [!analogia] A máquina de pipoca do cinema
>
> Ela não faz pipoca para o ano todo de manhã. Quando alguém pede, estoura **um saquinho** e para. Não importa quantas pessoas virão. Só existe a pipoca que alguém pediu.

```animacao
maquina-de-pipoca-lua
```

## Um saquinho por vez

```lua
local function pares(limite)
  return coroutine.wrap(function()
    for n = 2, limite, 2 do
      coroutine.yield(n)
    end
  end)
end

for n in pares(8) do
  io.write(n, " ")
end
print()
```

```text
2 4 6 8
```

Quando a função termina, o `wrap` devolve nada, e o `for` entende que acabou.

## Uma sequência sem fim

Como cada valor nasce só na hora, o laço pode ser infinito:

```lua
local function fibonacci()
  return coroutine.wrap(function()
    local a, b = 0, 1
    while true do
      coroutine.yield(a)
      a, b = b, a + b
    end
  end)
end

for n in fibonacci() do
  if n > 50 then break end
  io.write(n, " ")
end
print()
```

```text
0 1 1 2 3 5 8 13 21 34
```

Quem **consome** decide quando parar, com o `break`.

## Onde ele não tem rival: recursão

Percorrer uma árvore com uma [closure](/conceitos/closures-em-lua) exigiria anotar por onde você passou em cada galho. A corrotina anota sozinha:

```lua
local pasta = {
  nome = "casa",
  { nome = "sala", { nome = "sofá" } },
  { nome = "cozinha" },
}

local function visitar(no, nivel)
  coroutine.yield(no.nome, nivel)
  for _, filho in ipairs(no) do
    visitar(filho, nivel + 1)
  end
end

local function percorrer(raiz)
  return coroutine.wrap(function() visitar(raiz, 0) end)
end

for nome, nivel in percorrer(pasta) do
  print(string.rep("  ", nivel) .. nome)
end
```

```text
casa
  sala
    sofá
  cozinha
```

O `yield` está **dentro** de chamadas aninhadas. Ele pausa a pilha inteira e volta exatamente àquele galho.

## Encadear geradores

Um gerador pode beber de outro. Nenhuma lista intermediária é criada:

```lua
local function contar(n)
  return coroutine.wrap(function()
    for i = 1, n do coroutine.yield(i) end
  end)
end

local function filtrar(origem, teste)
  return coroutine.wrap(function()
    for v in origem do
      if teste(v) then coroutine.yield(v) end
    end
  end)
end

for v in filtrar(contar(20), function(n) return n % 7 == 0 end) do
  print(v)
end
```

```text
7
14
```

| Situação | Escolha |
| --- | --- |
| Contar, percorrer ao contrário | Closure: mais leve |
| Árvore, combinações, texto em etapas | Gerador: mais claro |
| Lista pequena que cabe na memória | Uma tabela e `ipairs` |

> [!nao] Não solte nil no meio
>
> O `for` para no primeiro `nil`. Se a sequência tem lugares vazios, solte dois valores: a posição e o item.

> [!atencao] O erro sobe pelo wrap
>
> Se algo falhar dentro do gerador, o erro aparece na linha do `for`. É o comportamento que se quer aqui, e é por isso que geradores usam `wrap`, e não `create`.
