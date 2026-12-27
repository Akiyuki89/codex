> [!definicao]
>
> **Medir** é cronometrar o programa para saber onde ele gasta tempo. Em Lua, o relógio é o `os.clock`, que conta os **segundos de processador** usados até agora.

> [!analogia] A goteira da casa
>
> A conta de água veio alta. Você pode trocar todas as torneiras, no palpite. Ou pode fechar uma por vez e **olhar o relógio** do hidrômetro. Quase sempre é uma só, e raramente é a que você desconfiava.

```animacao
hidrometro-lua
```

## O cronômetro

```lua
local function cronometrar(nome, f)
  collectgarbage()
  local inicio = os.clock()
  f()
  print(string.format("%-14s %.3f s", nome, os.clock() - inicio))
end

local N = 20000

cronometrar("com ..", function()
  local s = ""
  for i = 1, N do s = s .. "linha " .. i .. "\n" end
end)

cronometrar("table.concat", function()
  local t = {}
  for i = 1, N do t[#t + 1] = "linha " .. i end
  local s = table.concat(t, "\n")
end)
```

```text numa máquina de teste
com ..         0.202 s
table.concat   0.004 s
```

Os seus números serão outros. O que vale é a **comparação**, feita no mesmo computador, no mesmo momento. A coleta antes de cada medida evita que uma versão pague pelo lixo da outra.

## Regras de um teste honesto

| Regra | Por quê |
| --- | --- |
| Faça durar mais de um décimo de segundo | Tempos curtos demais são ruído |
| Rode três vezes e fique com o menor | O computador faz outras coisas |
| Use dados do tamanho **real** | O que é rápido com 10 pode travar com 10 mil |
| Use a mesma Lua do programa | O LuaJIT muda completamente o resultado |

## Achar a torneira

Se você nem sabe **onde** olhar, conte quem está em execução de tempos em tempos. Um perfil simples sai do [debug.sethook](/conceitos/debug-em-lua):

```lua
local contagem = {}
debug.sethook(function()
  local info = debug.getinfo(2, "S")
  local onde = info.short_src .. ":" .. info.linedefined
  contagem[onde] = (contagem[onde] or 0) + 1
end, "", 1000)

local function rapida() return 1 + 1 end
local function lenta()
  local s = 0
  for i = 1, 200000 do s = s + i % 7 end
  return s
end

for _ = 1, 10 do rapida() lenta() end
debug.sethook()

local pior, vezes = nil, 0
for onde, n in pairs(contagem) do
  if n > vezes then pior, vezes = onde, n end
end
print("mais tempo na função da linha", pior)
```

```text
mais tempo na função da linha    main.lua:9
```

A cada mil instruções, a Lua anotou quem estava rodando. A função mais anotada é onde o tempo vai. Esse método se chama **amostragem**.

O LuaJIT já traz um perfil pronto: `luajit -jp programa.lua`.

## Tempo de relógio

O `os.clock` **não conta** o tempo parado, esperando a rede ou o disco. Para isso, use o relógio do hospedeiro: `love.timer.getTime()` no LÖVE, `ngx.now()` no OpenResty, `vim.uv.hrtime()` no Neovim. O `os.time` só tem precisão de segundos.

> [!sim] A ordem certa
>
> Meça. Mude **uma** coisa. Meça de novo. Se não melhorou, desfaça. Sem o segundo passo, você só deixou o código mais feio.

> [!nao] Não otimize o que não aparece
>
> Se uma função consome 2% do tempo, deixá-la infinitamente rápida melhora o programa em 2%. Comece pela que consome 60%.

> [!atencao] Primeiro o método, depois os detalhes
>
> Trocar uma busca item por item por uma [consulta direta](/conceitos/conjuntos-em-lua) pode ir de minutos a instantes. Nenhum truque de linguagem chega perto disso. Olhe a [complexidade](/conceitos/complexidade-big-o) antes dos microssegundos.
