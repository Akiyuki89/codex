> [!definicao]
>
> A **raylib** é uma **biblioteca**: um conjunto de funções prontas que o seu programa chama quando precisa. As dela servem para jogos. Com uma chamada você abre uma janela, com outra desenha um círculo, com outra pergunta se a seta para a direita está apertada.

> [!analogia] A caixa de peças já cortadas
>
> Para fazer um carrinho, seu Tião pode serrar a tábua, lixar a roda e tornear o eixo. Ou pode abrir uma **caixa de peças já cortadas** e cuidar só do que interessa: como o carrinho vai ser. A caixa não diz o que montar. Ela poupa a serra.

```animacao
caixa-de-pecas-cortadas-cpp
```

## O problema que ela resolve

Até aqui os programas desta trilha viveram no terminal. O C++ sozinho não sabe o que é uma janela. Cada sistema operacional tem o seu jeito de abrir uma, a placa de vídeo tem outro para desenhar e a de som tem um terceiro. Escrever tudo isso à mão dá centenas de linhas antes do primeiro quadrado aparecer.

A raylib esconde essas diferenças. Este é um programa inteiro:

```cpp ola.cpp
#include <raylib.h>

int main() {
  InitWindow(320, 120, "Meu primeiro jogo");

  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(20, 50, 50, 50, YELLOW);
    DrawCircle(270, 60, 30, GREEN);
    DrawText("OI", 120, 30, 70, WHITE);
    EndDrawing();
  }

  CloseWindow();
}
```

Ao rodar, abre uma janela preta com um quadrado amarelo, a palavra OI e uma bola verde. Esta é a foto dela:

```text saída

                        ::::::::. ::::            :-=++=-:
                        @*-----@- -%#-          .++++++++++.
    %%%%%%%%%%          @-     @-  #+           =++++++++++=
    %%%%%%%%%%          @-     @-  #+           =++++++++++=
    %%%%%%%%%%          @=     @-  %*           .++++++++++.
    %%%%%%%%%%          ++++++++:.++++            :-=++=-:
    %%%%%%%%%%
```

Como ler essa foto: nesta trilha, a janela do jogo aparece **desenhada com letras**. O fundo preto fica vazio, e quanto mais clara a cor, mais cheia é a letra. O branco vira `@`. A foto sai do programa de verdade, não foi desenhada à mão. Nos jogos, quem aperta as teclas antes da foto é um robô, com uma lista gravada, a 60 quadros por segundo exatos.

Não se preocupe com cada linha agora. Os próximos artigos abrem uma por uma.

## O que vem na caixa

| Peça | Para quê | Onde aparece nesta trilha |
| --- | --- | --- |
| Janela | Abrir, mudar o tamanho, tela cheia | [Abrir uma janela e desenhar](/conceitos/abrir-uma-janela-e-desenhar) |
| Entrada | Teclado, mouse, controle e toque | [Ler teclado, mouse e controle](/conceitos/ler-teclado-mouse-e-controle) |
| Formas e colisão | Retângulos, círculos e a pergunta "encostou?" | [Bater em retângulos e círculos](/conceitos/bater-em-retangulos-e-circulos) |
| Imagens | Carregar e desenhar figuras | [Sprites](/conceitos/carregar-imagens-e-desenhar-sprites) |
| Texto | Letras na tela | [Texto, placar e menu](/conceitos/texto-placar-e-menu) |
| Som | Efeitos e música | [Sons e música](/conceitos/sons-e-musica-em-jogos) |
| Contas | Vetores e matrizes, no arquivo `raymath.h` | O módulo de matemática |
| 3D | Modelos, câmera e luz por shader | O módulo de gráficos |

## Biblioteca ou engine?

Uma **engine** (motor de jogo), como Unity, Godot ou Unreal, é um programa grande, com editor, onde você encaixa o seu código. Na biblioteca é o contrário: o programa é seu, e ele chama a biblioteca.

| | raylib | Uma engine |
| --- | --- | --- |
| Quem está no comando | O seu `main` | O motor, que chama o seu código |
| Editor de fases | Não tem | Tem |
| Física, animação, menus prontos | Quase nada | Muita coisa |
| Primeiro quadrado na tela | Uns minutos | Depois de conhecer o editor |
| O que você aprende | O que existe por baixo | Como usar aquele motor |

Começamos pela biblioteca porque nela **nada está escondido**. Quando você chegar à Unreal, vai reconhecer o laço, a entrada e a câmera: já terá escrito os três.

## De onde ela veio

A raylib foi criada por Ramon Santamaria para ensinar programação de jogos a quem nunca tinha programado. É escrita em C, e por isso funciona em C++ sem adaptação. A licença dela, chamada zlib, permite usar em jogo vendido, sem pagar nada. Aqui usamos a versão **6.2**.

Por ser C, ela não usa classes. Você vai ver funções soltas e `struct` pequenas, como `Vector2` (um par `x` e `y`) e `Rectangle`. O que se carrega com `Load...` se devolve com `Unload...`. Como transformar isso em classes que se limpam sozinhas está em [RAII](/conceitos/raii-em-cpp).

> [!nao] E a SDL?
>
> A SDL é outra biblioteca famosa, usada em jogos comerciais. Ela fica um degrau abaixo: dá janela, entrada e som, e deixa mais coisa por sua conta. Quem aprende raylib muda para ela sem susto. Há um artigo sobre [SDL e GLFW](/conceitos/sdl-e-glfw-em-jogos).

> [!atencao] A biblioteca não faz o jogo
>
> Abrir a janela leva um minuto. Regras, fases, equilíbrio e diversão continuam sendo trabalho seu. É justamente esse trabalho que este módulo treina, com seis jogos completos no final.
