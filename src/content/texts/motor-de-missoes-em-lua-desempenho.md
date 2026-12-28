> [!definicao]
>
> Um jogo a 60 quadros por segundo tem **16,6 milissegundos** para fazer tudo: física, som, desenho. O motor de missões precisa caber num cantinho disso.

> [!analogia] “Já chegou?”
>
> Três crianças no banco de trás perguntam a cada minuto se já chegou. O motorista responde sempre, e **não chegou**. Se o carro tivesse 80 mil crianças, ninguém dirigiria. O jeito que funciona é outro: “durmam, **eu aviso**”.

```animacao
ja-chegou-lua
```

## A versão ingênua

```lua carga/ingenua.lua
--- O jeito que sai primeiro da cabeça: a cada quadro, toda missão pergunta "já posso?".
local Ingenua = {}
Ingenua.__index = Ingenua

function Ingenua.nova()
  return setmetatable({ missoes = {}, relogio = 0 }, Ingenua)
end

--- Um jogador com quatro missões abertas: três juntam coisas e uma espera o tempo passar.
function Ingenua:receber(nome, coisas)
  local jogador = { nome = nome, bolsa = {}, ouro = 0 }
  for _, coisa in ipairs(coisas) do
    self.missoes[#self.missoes + 1] = coroutine.wrap(function()
      while true do
        while (jogador.bolsa[coisa] or 0) < 3 do
          coroutine.yield()
        end
        jogador.bolsa[coisa] = 0
        jogador.ouro = jogador.ouro + 5
      end
    end)
  end
  self.missoes[#self.missoes + 1] = coroutine.wrap(function()
    while true do
      local ate = self.relogio + 5
      while self.relogio < ate do
        coroutine.yield()
      end
      jogador.ouro = jogador.ouro + 1
    end
  end)
  return jogador
end

function Ingenua:tique(segundos)
  self.relogio = self.relogio + segundos
  for _, continuar in ipairs(self.missoes) do
    continuar()
  end
end

return Ingenua
```

É o começo natural de quem aprendeu corrotinas: cada missão é um laço que testa uma condição e devolve a vez. Funciona, e o código é curto. O problema está em `tique`, que acorda **todas**, a cada quadro, para quase todas responderem “ainda não”.

## O medidor

```lua carga/medir.lua
--- Uso: lua carga/medir.lua <jogadores> [incremental|generational]
local Ingenua = require("carga.ingenua")
local Motor = require("motor.motor")
local salvar = require("motor.salvar")

local JOGADORES = tonumber(arg[1]) or 5000
local QUADROS, POR_QUADRO = 600, 100
collectgarbage(arg[2] or "incremental")

local COISAS = { "ferro", "lenha", "erva" }
local JUNTAR = [[
return { id = "%s", comeca = "juntar", etapas = {
  juntar = { junte = { evento = "pegou", alvo = "%s", quantos = 3 }, premio = { ouro = 5 }, depois = "juntar" },
} }]]
local ESPERAR = [[
return { id = "turno", comeca = "turno", etapas = {
  turno = { espere = 5, premio = { ouro = 1 }, depois = "turno" },
} }]]

local function sortear()
  return "j" .. math.random(JOGADORES), COISAS[math.random(#COISAS)]
end

--- Roda os quadros e devolve a média e o pior, em milissegundos.
local function cronometrar(quadro)
  local soma, pior = 0, 0
  for _ = 1, QUADROS do
    local antes = os.clock()
    quadro()
    local tempo = (os.clock() - antes) * 1000
    soma, pior = soma + tempo, math.max(pior, tempo)
  end
  return soma / QUADROS, pior
end

local function mostrar(nome, media, pior)
  print(string.format("%-28s média %7.3f ms   pior %7.3f ms   memória %6.1f MB", nome, media, pior, collectgarbage("count") / 1024))
end

local function medir_ingenua()
  local ingenua, jogadores = Ingenua.nova(), {}
  for i = 1, JOGADORES do
    jogadores["j" .. i] = ingenua:receber("j" .. i, COISAS)
  end
  math.randomseed(7)
  collectgarbage()
  mostrar("ingênua", cronometrar(function()
    for _ = 1, POR_QUADRO do
      local nome, coisa = sortear()
      jogadores[nome].bolsa[coisa] = (jogadores[nome].bolsa[coisa] or 0) + 1
    end
    ingenua:tique(1 / 60)
  end))
end

local function medir_motor()
  local motor = Motor.novo({ avisar = function(_, texto) print(texto) end })
  for _, coisa in ipairs(COISAS) do
    assert(motor:instalar(string.format(JUNTAR, coisa, coisa), coisa))
  end
  assert(motor:instalar(ESPERAR, "turno"))
  for i = 1, JOGADORES do
    motor:receber("j" .. i)
    for _, id in ipairs({ "ferro", "lenha", "erva", "turno" }) do
      motor:comecar("j" .. i, id)
    end
  end
  math.randomseed(7)
  collectgarbage()
  mostrar("projeto", cronometrar(function()
    for _ = 1, POR_QUADRO do
      local nome, coisa = sortear()
      motor:aconteceu(nome, "pegou", coisa)
    end
    motor:tique(1 / 60)
  end))
  return motor
end

medir_ingenua()
collectgarbage()
local motor = medir_motor()

local antes = os.clock()
local todos = {}
for nome in pairs(motor.jogadores) do
  todos[nome] = motor:retrato(nome)
end
local texto = salvar.para_texto(todos)
print(string.format("salvar todos de uma vez: %.0f ms, %.1f MB", (os.clock() - antes) * 1000, #texto / 1e6))

antes = os.clock()
for i = 1, 100 do
  salvar.para_texto(motor:retrato("j" .. i))
end
print(string.format("salvar um jogador: %.3f ms", (os.clock() - antes) * 10))
```

São 600 quadros, com 100 acontecimentos em cada. Todo jogador tem quatro missões abertas: três de juntar e uma de esperar 5 segundos. O sorteio usa a mesma semente nas duas versões, então os acontecimentos são os mesmos.

```bash
lua carga/medir.lua 20000
```

## Os números

Duas rodadas, na Lua 5.5.1. Tempo por quadro, em milissegundos:

| Missões abertas | Ingênua, média | Projeto, média | Ingênua, pior | Projeto, pior |
| --- | --- | --- | --- | --- |
| 4 mil | 0,41 e 0,43 | 0,12 | 0,8 e 1,2 | 1,7 e 1,8 |
| 20 mil | 2,3 | 0,17 | 3,5 e 4,6 | 2,6 e 2,7 |
| 80 mil | 10,8 e 11,4 | 0,26 e 0,27 | 16,4 e 17,4 | 3,3 e 3,8 |

Leia a coluna da média de cima para baixo. A ingênua cresce junto com o número de missões, **mesmo quando nada acontece**. A do projeto quase não muda.

Agora leia a do pior quadro. Com 4 mil missões, o projeto **perde**. As esperas de 5 segundos vencem todas juntas, e as mil tarefas daquele tique caem num quadro só. São menos de 2 ms, longe de incomodar, mas a média sozinha esconderia isso.

## Salvar

| O que | Tempo |
| --- | --- |
| Transformar 20 mil jogadores em texto, de uma vez | 304 e 310 ms |
| Um jogador | 0,03 ms |

Um terço de segundo com a tela parada é um defeito que todo mundo nota. Com um arquivo por jogador, dá para gravar vinte por quadro e gastar perto de 1 ms, fora o tempo do disco.

## O que tentamos e não ajudou

A Lua tem dois modos de recolher lixo, o `incremental`, que é o padrão, e o `generational`. O segundo costuma ser bom quando se cria muita coisa que dura pouco. Em duas rodadas, trocar o modo não mudou nada que se pudesse separar do ruído, e deixamos o padrão. O segundo argumento de `medir.lua` serve para você repetir a comparação.

> [!sim] Meça na Lua do seu jogo
>
> Estes números são da Lua comum. A LuaJIT e o Luau têm outro desempenho, e dentro de uma engine há o custo de atravessar entre a Lua e o C++. Leve o medidor para dentro do jogo.

> [!nao] Olhar só a média
>
> Uma média de 0,3 ms convive com um quadro de 43 ms, e foi o que aconteceu aqui antes do limite na agenda. Guarde sempre o pior. Num jogo longo, guarde também quantos quadros passaram de 16 ms.

> [!atencao] Quando ficar com o simples
>
> Um jogo para uma pessoa, com dez missões abertas, gasta quase nada na versão ingênua. Nesse tamanho, as outras partes do motor (conferir, salvar, cercar) valem mais que a velocidade.
