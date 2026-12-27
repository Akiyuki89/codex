> [!definicao]
>
> Quando algo falha dentro de uma corrotina, o erro **não derruba** o programa. Ela morre, e o `resume` devolve `false` com o motivo. Se ninguém olhar, ninguém fica sabendo.

> [!analogia] O mergulhador e a corda
>
> O mergulhador desce preso a uma corda. Se algo dá errado lá embaixo, a corda **afrouxa**. Quem está no barco precisa **reparar** na corda. Se estiver distraído, o passeio segue como se nada tivesse acontecido.

```animacao
corda-do-mergulhador-lua
```

## A falha em silêncio

```lua
local co = coroutine.create(function()
  print("descendo")
  local t = nil
  print(t.profundidade)
end)

coroutine.resume(co)
print("tudo bem no barco")
```

```text
descendo
tudo bem no barco
```

Nada de vermelho na tela. O erro aconteceu e se perdeu.

## Reparar na corda

```lua
local co = coroutine.create(function()
  local t = nil
  print(t.profundidade)
end)

local ok, erro = coroutine.resume(co)
if not ok then
  print(debug.traceback(co, erro))
end
print(coroutine.status(co))
```

```text
main.lua:3: attempt to index a nil value (local 't')
stack traceback:
    main.lua:3: in function <main.lua:1>
dead
```

O `debug.traceback` recebeu a **corrotina** como primeiro argumento. Diferente do `pcall`, a pilha dela ainda está lá, parada no lugar da queda.

Uma função pequena evita repetir isso no projeto inteiro:

```lua
local function retomar(co, ...)
  local ok, valor = coroutine.resume(co, ...)
  if not ok then error(debug.traceback(co, valor), 0) end
  return valor
end

retomar(coroutine.create(function() error("sem ar") end))
```

```text
lua: main.lua:7: sem ar
…
```

## Morta não volta

```lua
local co = coroutine.create(function() return "fim" end)
coroutine.resume(co)
print(coroutine.resume(co))
```

```text
false    cannot resume dead coroutine
```

Terminar bem e quebrar dão no mesmo estado, `dead`. Antes de retomar, confira `coroutine.status(co) == "suspended"`. Para fazer de novo, crie outra com a mesma função.

## Desistir no meio

Uma corrotina pausada que ninguém retoma é recolhida pelo coletor de lixo. Mas o que ela deixou **aberto** pode demorar a fechar. O `coroutine.close`, desde a 5.4, encerra na hora:

```lua
local function recurso(nome)
  return setmetatable({}, { __close = function() print("fechou", nome) end })
end

local co = coroutine.create(function()
  local r <close> = recurso("tanque de ar")
  coroutine.yield()
  print("nunca chega aqui")
end)

coroutine.resume(co)
print(coroutine.close(co), coroutine.status(co))
```

```text
fechou    tanque de ar
true    dead
```

| Quero | Faça |
| --- | --- |
| Saber se falhou | `local ok, erro = coroutine.resume(co)` |
| Ver o caminho | `debug.traceback(co, erro)` |
| Cancelar | `coroutine.close(co)` |
| Deixar o erro subir | `coroutine.wrap` |

> [!sim] Uma regra só
>
> Nunca escreva `coroutine.resume(co)` **solto** numa linha. Guarde o primeiro valor e olhe para ele.

> [!atencao] pcall com yield dentro
>
> Desde a 5.2, dá para pausar no meio de um `pcall`. Na **5.1**, não: aparece `attempt to yield across metamethod/C-call boundary`. O LuaJIT aceita. Se uma biblioteca antiga traz um `coxpcall`, era para contornar isso.
