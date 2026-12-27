> [!definicao]
>
> `xpcall` é um `pcall` com um **tratador**: uma função que a Lua chama **no instante do erro**, antes de desmontar as chamadas. Com ela dá para guardar o **rastro**, a lista de quem chamou quem.

> [!analogia] A perícia do acidente
>
> Se o perito chega na hora, vê as marcas no chão, a posição dos carros, o caminho. Se chega no dia seguinte, a rua **já foi limpa**, e resta só o boletim: “houve uma batida”. O `pcall` entrega o boletim. O `xpcall` leva o perito na hora.

```animacao
pericia-do-acidente-lua
```

## O boletim e a perícia

```lua
local function calcular(item) return item.preco * 2 end
local function fechar_pedido() return calcular(nil) + 1 end

print(pcall(fechar_pedido))
print("----")
print(xpcall(fechar_pedido, debug.traceback))
```

```text
false    main.lua:1: attempt to index a nil value (local 'item')
----
false    main.lua:1: attempt to index a nil value (local 'item')
stack traceback:
    main.lua:1: in upvalue 'calcular'
    main.lua:2: in function <main.lua:2>
    [C]: in global 'xpcall'
    main.lua:6: in main chunk
    [C]: in ?
```

O `pcall` disse a linha. O `xpcall` contou o caminho: `calcular` foi chamada pela função da linha 2, que é a `fechar_pedido`. Quando `calcular` é usada em vinte lugares, é isso que você precisa saber.

## Como ler o rastro

| Linha | Leia |
| --- | --- |
| A primeira | O que aconteceu e onde |
| As do meio | Quem chamou, da mais recente para a mais antiga |
| `in main chunk` | A parte principal do arquivo |
| `[C]` | Uma função feita em C, como `xpcall` ou `print` |

Procure a **primeira linha com um arquivo seu**. Quase sempre é ali que se começa.

## O seu próprio tratador

Ele recebe o erro e devolve o que você quiser guardar:

```lua
local function anotar(erro)
  return "[loja] " .. tostring(erro)
end

local ok, recado = xpcall(function()
  error("estoque negativo", 0)
end, anotar)

print(ok, recado)
```

```text
false    [loja] estoque negativo
```

Para juntar os dois, o tratador pode chamar `debug.traceback(tostring(erro), 2)`. O 2 tira o próprio tratador da lista.

## Passar argumentos

Eles vêm **depois** do tratador:

```lua
print(xpcall(math.max, debug.traceback, 3, 9, 4))
```

```text
true    9
```

Na 5.1 isso não existe: os argumentos extras são ignorados. Lá, embrulhe a chamada numa função sem nome.

| | `pcall` | `xpcall` |
| --- | --- | --- |
| Ordem | `pcall(f, a, b)` | `xpcall(f, tratador, a, b)` |
| Entrega | A mensagem | O que o tratador devolver |
| Use para | Falha que você já espera | Falha inesperada, para investigar |

> [!sim] Um lugar certo para ele
>
> No ponto de entrada do programa: `xpcall(principal, debug.traceback)`. Tudo que escapar será registrado com o caminho completo.

> [!nao] Não mostre o rastro ao usuário
>
> Ele traz nomes de arquivos e de funções. Grave no registro interno, e mostre à pessoa uma frase amigável.

> [!atencao] O tratador também pode falhar
>
> Se o seu tratador tiver um defeito, o erro original se perde atrás do novo. Mantenha-o curto, e use `tostring(erro)`, porque o erro pode ser uma tabela.
