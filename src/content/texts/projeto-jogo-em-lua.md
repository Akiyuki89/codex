> [!definicao]
>
> Vamos fazer um jogo completo: frutas caem do alto, e você as pega com uma **cesta**. Cada uma vale um ponto e tudo fica mais rápido. Três no chão, e acabou.

> [!analogia] A cesta debaixo da goiabeira
>
> Alguém balança o galho, e você corre com a cesta. As goiabas caem em lugares que ninguém escolhe. Mas a **regra** da brincadeira você sabe de cor, e conseguiria explicar sem árvore nenhuma. É essa regra que vai para um arquivo separado.

```animacao
cesta-e-goiabas-lua
```

## O plano

```arvore
frutas/
├── conf.lua            # a janela
├── regras.lua          # o jogo, sem desenho
├── main.lua            # teclado e tela
└── spec/
    └── regras_spec.lua # os testes
```

## 1. As regras, sem tela

```lua regras.lua
local M = { LARGURA = 400, ALTURA = 300 }

function M.novo(sorteio)
  return {
    cesta = { x = 170, y = 270, l = 60, a = 14 },
    frutas = {},
    pontos = 0,
    vidas = 3,
    espera = 0,
    sorteio = sorteio or math.random,
  }
end

local function tocam(a, b)
  return a.x < b.x + b.l and b.x < a.x + a.l
    and a.y < b.y + b.a and b.y < a.y + a.a
end

function M.mover(jogo, direcao, dt)
  local c = jogo.cesta
  c.x = math.max(0, math.min(M.LARGURA - c.l, c.x + direcao * 320 * dt))
end

function M.atualizar(jogo, dt)
  if jogo.vidas <= 0 then return end

  jogo.espera = jogo.espera - dt
  if jogo.espera <= 0 then
    table.insert(jogo.frutas, { x = jogo.sorteio(0, M.LARGURA - 16), y = -16, l = 16, a = 16 })
    jogo.espera = math.max(0.4, 1.2 - jogo.pontos * 0.03)
  end

  local velocidade = 120 + jogo.pontos * 4
  for i = #jogo.frutas, 1, -1 do
    local fruta = jogo.frutas[i]
    fruta.y = fruta.y + velocidade * dt
    if tocam(fruta, jogo.cesta) then
      table.remove(jogo.frutas, i)
      jogo.pontos = jogo.pontos + 1
    elseif fruta.y > M.ALTURA then
      table.remove(jogo.frutas, i)
      jogo.vidas = jogo.vidas - 1
    end
  end
end

return M
```

Por que o laço vai **de trás para a frente**? Ao remover o item 2, o 3 vira 2. Andando para a frente, ele seria pulado. De trás, quem muda de lugar já foi visitado.

A função `tocam` é a dos [dois retângulos](/conceitos/movimento-no-love-em-lua). E o `math.max` com `math.min` prende a cesta dentro da tela.

## 2. A tela e o teclado

```lua main.lua
local regras = require("regras")
local jogo

function love.load()
  math.randomseed(os.time())
  jogo = regras.novo()
end

function love.update(dt)
  dt = math.min(dt, 1 / 30)
  if love.keyboard.isDown("left") then regras.mover(jogo, -1, dt) end
  if love.keyboard.isDown("right") then regras.mover(jogo, 1, dt) end
  regras.atualizar(jogo, dt)
end

function love.keypressed(tecla)
  if tecla == "escape" then love.event.quit() end
  if tecla == "r" and jogo.vidas <= 0 then jogo = regras.novo() end
end

function love.draw()
  local g, c = love.graphics, jogo.cesta
  g.setColor(0.7, 0.5, 0.3)
  g.rectangle("fill", c.x, c.y, c.l, c.a)
  g.setColor(0.6, 0.9, 0.4)
  for _, f in ipairs(jogo.frutas) do
    g.circle("fill", f.x + 8, f.y + 8, 8)
  end
  g.setColor(1, 1, 1)
  g.print("pontos " .. jogo.pontos .. "   vidas " .. jogo.vidas, 10, 10)
  if jogo.vidas <= 0 then
    g.printf("Fim! Aperte R para jogar de novo", 0, 140, regras.LARGURA, "center")
  end
end
```

```lua conf.lua
function love.conf(t)
  t.window.title = "Frutas"
  t.window.width = 400
  t.window.height = 300
end
```

```bash
love .
```

Setas para os lados. O jogo inteiro cabe em cerca de cem linhas.

## 3. Jogar sem tela

O teste escolhe onde a fruta cai e faz o tempo passar num instante:

```lua spec/regras_spec.lua
local regras = require("regras")

local function passar(jogo, segundos)
  for _ = 1, segundos * 60 do
    regras.atualizar(jogo, 1 / 60)
  end
end

describe("frutas", function()
  it("dá um ponto quando cai na cesta", function()
    local jogo = regras.novo(function() return 190 end)
    passar(jogo, 3)
    assert.are.equal(3, jogo.vidas)
    assert.is_true(jogo.pontos >= 1)
  end)

  it("acaba depois de três no chão", function()
    local jogo = regras.novo(function() return 0 end)
    passar(jogo, 20)
    assert.are.equal(0, jogo.vidas)
    assert.are.equal(0, jogo.pontos)
  end)

  it("não deixa a cesta sair da tela", function()
    local jogo = regras.novo()
    regras.mover(jogo, 1, 99)
    assert.are.equal(340, jogo.cesta.x)
  end)
end)
```

```bash
busted
```

```text
+++
3 successes / 0 failures / 0 errors / 0 pending : 0.000962 seconds
```

Vinte segundos de jogo passaram em um piscar de olhos. É a vantagem de separar a regra do desenho.

## Dar para os amigos

Um jogo LÖVE vira **um arquivo só**: um zip com o `main.lua` na raiz, com o nome terminado em `.love`. Quem tem o LÖVE abre com dois cliques.

```bash
zip -9 frutas.love conf.lua main.lua regras.lua
```

## Agora é com você

1. Faça cair, de vez em quando, uma pedra que tira uma vida se for pega.
2. Guarde o recorde com `love.filesystem.write` e `love.filesystem.read`.
3. Troque os círculos por imagens, carregadas uma vez no `love.load`.

> [!nao] Requisito da raiz
>
> Compacte os **arquivos**, e não a pasta que os contém. Com a pasta por fora, o LÖVE não acha o `main.lua` e mostra a tela de “No game”.

> [!atencao] O sorteio que se repete
>
> Se o teste usasse `math.random` de verdade, falharia de vez em quando, sem ninguém ter mudado nada. Receber o sorteio de fora é a mesma ideia dos [dublês](/conceitos/dubles-de-teste-em-lua): o acaso também é uma dependência.
