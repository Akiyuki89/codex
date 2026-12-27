> [!definicao]
>
> O `dt` (*delta time*) é o **tempo que passou** desde o quadro anterior, em segundos. Multiplicando a velocidade por ele, o movimento depende do **relógio**, e não da rapidez do computador.

> [!analogia] Dois amigos caminhando
>
> Um dá passos **curtos e rápidos**, o outro, **longos e lentos**. Se cada passo valesse a mesma distância, um chegaria muito antes. Mas os dois andam a 5 km por hora: em uma hora, estão no **mesmo lugar**. O `dt` ajusta o tamanho do passo.

```animacao
dois-amigos-andando-lua
```

## O problema, em números

Um computador faz 30 quadros por segundo. Outro faz 120. Veja um segundo de jogo em cada um:

```lua
local function simular(quadros, usar_dt)
  local x, dt = 0, 1 / quadros
  for _ = 1, quadros do
    if usar_dt then x = x + 200 * dt else x = x + 4 end
  end
  return math.floor(x + 0.5)
end

print("sem dt:", simular(30, false), simular(120, false))
print("com dt:", simular(30, true), simular(120, true))
```

```text
sem dt:    120    480
com dt:    200    200
```

Sem o `dt`, quem tem o computador bom anda quatro vezes mais. Com ele, os dois andaram 200 pontos.

A regra cabe numa linha: **velocidade em pontos por segundo, vezes `dt`**.

## Andar com as setas

```lua main.lua
local jogador = { x = 100, y = 100, l = 32, a = 32, velocidade = 200 }

function love.update(dt)
  local dx, dy = 0, 0
  if love.keyboard.isDown("left") then dx = dx - 1 end
  if love.keyboard.isDown("right") then dx = dx + 1 end
  if love.keyboard.isDown("up") then dy = dy - 1 end
  if love.keyboard.isDown("down") then dy = dy + 1 end

  local tamanho = math.sqrt(dx * dx + dy * dy)
  if tamanho > 0 then
    jogador.x = jogador.x + dx / tamanho * jogador.velocidade * dt
    jogador.y = jogador.y + dy / tamanho * jogador.velocidade * dt
  end
end

function love.draw()
  love.graphics.rectangle("fill", jogador.x, jogador.y, jogador.l, jogador.a)
end
```

Por que dividir por `tamanho`? Porque apertar **duas** setas somaria os dois movimentos, e na diagonal o personagem ficaria uns 40% mais rápido. A divisão deixa o passo com o mesmo comprimento em qualquer direção.

## Encostou?

Dois retângulos se tocam quando **não** há espaço entre eles, nem de lado nem de cima:

```lua colisao.lua
local function tocam(a, b)
  return a.x < b.x + b.l
    and b.x < a.x + a.l
    and a.y < b.y + b.a
    and b.y < a.y + a.a
end

local jogador = { x = 10, y = 10, l = 32, a = 32 }
local moeda = { x = 30, y = 20, l = 16, a = 16 }
local longe = { x = 90, y = 20, l = 16, a = 16 }

print(tocam(jogador, moeda), tocam(jogador, longe))
```

```text
true    false
```

Leia assim: meu começo vem antes do seu fim, e o seu começo vem antes do meu fim. Na largura **e** na altura. Isso se chama **AABB**, a sigla em inglês para caixas alinhadas.

## Gravidade em duas linhas

A velocidade de queda aumenta com o tempo, e a posição segue a velocidade:

```lua
local y, vy, chao = 0, 0, 300
local dt, tempo = 1 / 60, 0

repeat
  vy = vy + 900 * dt
  y = y + vy * dt
  tempo = tempo + dt
until y >= chao

print(string.format("chegou ao chão em %.2f s", tempo))
```

```text
chegou ao chão em 0.82 s
```

Pular é só dar um empurrão para cima: `vy = -400`.

> [!sim] Separe a conta do desenho
>
> A função `tocam` não usa nada do LÖVE. Por isso rodou no terminal, e pode ter [testes](/conceitos/testes-em-lua). Faça assim com tudo que decide algo no jogo.

> [!nao] Não ande sem limite
>
> Se o jogador puder sair da tela, prenda a posição: `x = math.max(0, math.min(largura - jogador.l, x))`.

> [!atencao] O quadro gigante
>
> Se a janela for arrastada, o `dt` pode vir enorme, e o personagem **atravessa** a parede num pulo. Ponha um teto no começo do update: `dt = math.min(dt, 1 / 30)`.
