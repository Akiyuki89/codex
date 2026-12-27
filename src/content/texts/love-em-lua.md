> [!definicao]
>
> O **LÖVE** (também chamado de *Love2D*) é um motor de **jogos 2D**. Ele abre a janela, desenha, toca som e lê o teclado. Você escreve o jogo em Lua, preenchendo algumas funções que ele chama.

> [!analogia] O livrinho de folhear
>
> Aquele bloquinho com um boneco desenhado em cada folha: você passa as folhas depressa, e ele **anda**. Cada folha é um desenho parado. O LÖVE vira as folhas, umas 60 por segundo. Você diz o que mudou de uma para a outra e como se desenha cada uma.

```animacao
livrinho-de-folhear-lua
```

## Abrir o primeiro jogo

Baixe em [love2d.org](https://love2d.org), que tem versão para Windows, macOS e Linux. No Ubuntu, `sudo apt install love` também serve. O Homebrew deixou de oferecer o LÖVE em setembro de 2026, porque o macOS não reconhece a assinatura dele: na primeira abertura, o sistema pode pedir que você autorize o programa nos ajustes de segurança. Crie uma pasta com um arquivo chamado, obrigatoriamente, `main.lua`:

```lua main.lua
function love.load()
  nome = "lua"
  x, y = 100, 150
end

function love.update(dt)
  x = x + 60 * dt
end

function love.draw()
  love.graphics.setColor(1, 0.8, 0.2)
  love.graphics.circle("fill", x, y, 20)
  love.graphics.setColor(1, 1, 1)
  love.graphics.print("Olá, " .. nome, 10, 10)
end
```

Rode apontando para a **pasta**, e não para o arquivo:

```bash
love .
```

Uma bola amarela atravessa a janela, da esquerda para a direita.

## As três funções

| Função | Quando o motor chama | O que pôr nela |
| --- | --- | --- |
| `love.load()` | Uma vez, no começo | Carregar imagens e sons, valores iniciais |
| `love.update(dt)` | A cada quadro | **Mudar** os números: posição, vida, tempo |
| `love.draw()` | A cada quadro, depois do update | **Desenhar**, sem mudar nada |

Isso se chama ***game loop***: atualiza, desenha, atualiza, desenha. O `dt` é o tempo desde o quadro anterior, e é o assunto do [próximo artigo](/conceitos/movimento-no-love-em-lua).

## A tela

O ponto `0, 0` fica no **canto de cima, à esquerda**. O `x` cresce para a direita e o `y` cresce para **baixo**, ao contrário do gráfico da escola.

| Quero | Uso |
| --- | --- |
| Um retângulo | `love.graphics.rectangle("fill", x, y, largura, altura)` |
| Uma imagem | `img = love.graphics.newImage("nave.png")` no load, `love.graphics.draw(img, x, y)` no draw |
| Um texto | `love.graphics.print("oi", x, y)` |
| Mudar a cor | `love.graphics.setColor(r, g, b)`, de 0 a 1 |

A cor é como um pincel molhado: fica valendo até você trocar. Por isso o exemplo volta para o branco antes do texto.

## Reagir à tecla

```lua main.lua
local mensagem = "aperte espaço"

function love.keypressed(tecla)
  if tecla == "space" then
    mensagem = "pulou!"
  elseif tecla == "escape" then
    love.event.quit()
  end
end

function love.draw()
  love.graphics.print(mensagem, 20, 20)
end
```

`love.keypressed` é chamada **uma vez** por aperto. Para “enquanto estiver apertada”, há o `love.keyboard.isDown`, no próximo artigo.

## A janela

Um arquivo `conf.lua` na mesma pasta ajusta tudo antes de abrir:

```lua conf.lua
function love.conf(t)
  t.window.title = "Meu jogo"
  t.window.width = 800
  t.window.height = 600
end
```

> [!sim] Bom para começar
>
> Não há editor pesado nem botões para decorar. Um arquivo, um comando, uma janela. E tudo que você já sabe de Lua vale aqui.

> [!nao] Não carregue imagem no draw
>
> `newImage` dentro do `love.draw` lê o arquivo do disco 60 vezes por segundo. O jogo engasga e a memória cresce. Carregue uma vez, no `load`.

> [!atencao] A Lua de dentro
>
> O LÖVE usa o [LuaJIT](/conceitos/luajit). Não há `//`, nem `<const>`, nem `utf8` como na Lua nova: a biblioteca de acentos vem com o motor, por `require("utf8")`. Se um exemplo desta trilha der `unexpected symbol`, é isso.
