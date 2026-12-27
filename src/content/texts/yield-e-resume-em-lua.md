> [!definicao]
>
> `yield` e `resume` são uma **conversa**. O que você entrega ao `yield` chega a quem chamou o `resume`. O que você entrega ao próximo `resume` volta como **resultado do `yield`**.

> [!analogia] A partida de xadrez por carta
>
> Você manda a sua jogada e **espera**. Dias depois chega a resposta, com a jogada do outro. Você pensa, responde e espera de novo. Cada carta leva algo e traz algo. O `yield` põe a carta no correio e fica esperando.

```animacao
xadrez-por-carta-lua
```

## Mandar para fora

```lua
local co = coroutine.create(function()
  coroutine.yield("peão", 4)
  coroutine.yield("cavalo", 3)
  return "xeque-mate"
end)

print(coroutine.resume(co))
print(coroutine.resume(co))
print(coroutine.resume(co))
print(coroutine.resume(co))
```

```text
true    peão    4
true    cavalo    3
true    xeque-mate
false    cannot resume dead coroutine
```

O `resume` responde como o [pcall](/conceitos/pcall-em-lua): primeiro `true` ou `false`, depois os valores. O `return` também entrega, e depois dele não há mais nada a retomar.

## Mandar para dentro

```lua
local caixa = coroutine.create(function(inicial)
  local total = inicial
  while true do
    local valor = coroutine.yield(total)
    total = total + valor
  end
end)

print(coroutine.resume(caixa, 100))
print(coroutine.resume(caixa, 50))
print(coroutine.resume(caixa, 7))
```

```text
true    100
true    150
true    157
```

Devagar, porque aqui mora a confusão:

**O caminho dos valores**

```fluxo
O 1º resume passa 100, que vira o parâmetro inicial
A função pausa no yield e entrega o total, 100
O 2º resume passa 50, e o yield que estava parado devolve 50
A função soma, dá a volta e pausa entregando 150
```

A linha `local valor = coroutine.yield(total)` faz duas coisas em momentos **diferentes**: entrega `total` agora e recebe `valor` só na próxima retomada.

## wrap: mais curto

Se você não precisa conferir o estado, `coroutine.wrap` devolve uma **função**. Chamá-la é retomar:

```lua
local proxima = coroutine.wrap(function()
  coroutine.yield("segunda")
  coroutine.yield("terça")
end)

print(proxima())
print(proxima())
```

```text
segunda
terça
```

| | `create` + `resume` | `wrap` |
| --- | --- | --- |
| Você recebe | `true` ou `false`, e os valores | Só os valores |
| Se der erro lá dentro | `false` e a mensagem | O erro sobe para você |
| Dá para ver o estado | Sim | Não |
| Bom para | Agendadores, controle fino | [Geradores](/conceitos/geradores-em-lua) |

## Pausar de dentro de outra função

O `yield` não precisa estar na função principal da corrotina. Pode estar numa que ela chamou:

```lua
local function esperar(nome)
  print(nome, "vai esperar")
  coroutine.yield()
  print(nome, "voltou")
end

local co = coroutine.create(function() esperar("Ana") end)
coroutine.resume(co)
coroutine.resume(co)
```

```text
Ana    vai esperar
Ana    voltou
```

É uma vantagem sobre o `async` e o `await` de outras linguagens: nenhuma função do caminho precisa de uma marca especial.

> [!nao] Não chame yield na parte principal
>
> Fora de uma corrotina, ele dá `attempt to yield from outside a coroutine`. O `coroutine.isyieldable()` responde se dá para pausar ali.

> [!atencao] O resume engole erros
>
> Se você escrever `coroutine.resume(co)` sem olhar o resultado, um defeito lá dentro passa **em silêncio**. Confira sempre o primeiro valor. O cuidado completo está em [erros em corrotinas](/conceitos/erros-em-corrotinas-em-lua).
