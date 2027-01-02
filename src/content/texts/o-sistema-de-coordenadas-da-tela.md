> [!definicao]
>
> Cada ponto da janela, chamado **pixel**, tem um endereço com dois números. O **x** diz quantos pontos andar para a **direita**. O **y** diz quantos andar para **baixo**. A contagem começa no canto de cima, à esquerda.

> [!analogia] A cadeira do cinema
>
> No ingresso está escrito fila 3, cadeira 7. As filas são contadas a partir da **tela**, indo para o fundo da sala, e as cadeiras a partir da **parede da esquerda**. Fila 5 fica mais longe da tela que a fila 3. Com o y da janela é igual: número maior, mais para baixo.

```animacao
cadeira-do-cinema-cpp
```

## Veja os cantos

Este programa marca quatro lugares em uma janela de 320 por 160:

```cpp cantos.cpp
#include <raylib.h>

int main() {
  InitWindow(320, 160, "Cantos");
  SetTargetFPS(60);
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(0, 0, 20, 20, WHITE);        // em cima, à esquerda
    DrawRectangle(300, 0, 20, 20, GREEN);      // em cima, à direita
    DrawRectangle(0, 140, 20, 20, RED);        // embaixo, à esquerda
    DrawCircle(160, 80, 15, YELLOW);           // bem no meio
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
@@@@                                                        ++++
@@@@                                                        ++++

                              :==:
                             *%%%%*
                             *%%%%*
                              :==:

----
----
```

Confira os números com a figura. O quadrado do canto direito começa em 300, e não em 320, porque ele tem 20 de largura e é medido pelo **canto esquerdo**. Em 320 ele estaria inteiro fora da janela.

O último ponto visível é (319, 159). Como a contagem começa no zero, 320 pontos vão de 0 a 319, igual ao índice de um [vector](/conceitos/vector-em-cpp).

## O y está de cabeça para baixo?

Na escola, o y cresce para cima. Na tela, cresce para baixo. O costume vem dos monitores antigos, que pintavam as linhas de cima para baixo, como quem lê.

| Você quer | O que fazer com o y |
| --- | --- |
| Subir | **Diminuir** |
| Cair | **Aumentar** |
| Saber quem está mais embaixo | O maior y |

Esse é o erro número um de quem começa: escrever `y += 5` para pular e ver o herói afundar no chão.

## Cada forma tem a sua alça

Alça é o ponto por onde você segura a forma ao dizer a posição.

| Forma | A posição é |
| --- | --- |
| Retângulo | O canto de cima, à esquerda |
| Texto | O canto de cima, à esquerda |
| Imagem | O canto de cima, à esquerda |
| Círculo | O centro |

Para saber o meio de um retângulo, some metade do tamanho. Com os pés, some a altura inteira:

```cpp
Vector2 centro(Rectangle r) { return {r.x + r.width / 2, r.y + r.height / 2}; }
float pes(Rectangle r) { return r.y + r.height; }
```

## Centralizar qualquer coisa

A conta é sempre **metade da tela menos metade do objeto**. Em uma tela de 320 com um botão de 100: 160 − 50 = 110. O programa confere com texto também, usando `MeasureText`, que mede a largura das letras:

```cpp centro.cpp
#include <raylib.h>
#include <print>

int inicioPara(int tela, int objeto) { return (tela - objeto) / 2; }

int main() {
  InitWindow(320, 120, "Centro");
  const char* frase = "FAISCA";
  int largura = MeasureText(frase, 40);
  int x = inicioPara(GetScreenWidth(), largura);
  std::println("texto com {} pontos, começa em {}, sobra {} de cada lado",
               largura, x, GetScreenWidth() - largura - x);
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawText(frase, x, 40, 40, YELLOW);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
texto com 152 pontos, começa em 84, sobra 84 de cada lado

                .=---:----=.-=.=----.=--------=.
                .*--: +=--*..+ *----.+   .+=--*.
                .+    +.  +.-+ ....#.+..:-+.  +.
                 .    .   . .. ..... ......   .
```

`GetScreenWidth()` devolve a largura atual da janela. Usar a função no lugar do número 320 faz o texto continuar no meio se a janela mudar de tamanho.

## Posição com vírgula

Um herói que anda 90 pontos por segundo, a 60 quadros, anda **1,5 ponto por quadro**. Se a posição for `int`, o meio ponto é jogado fora toda vez:

```cpp virgula.cpp
#include <print>

int main() {
  int inteiro = 0;
  float comVirgula = 0;
  for (int quadro = 0; quadro < 60; ++quadro) {
    inteiro += 1.5f;
    comVirgula += 1.5f;
  }
  std::println("com int: {}   com float: {}", inteiro, comVirgula);
}
```

```bash
g++ -std=c++23 virgula.cpp -o virgula && ./virgula
```

```text saída
com int: 60   com float: 90
```

Em um segundo, o `int` perdeu um terço do caminho. Guarde a posição em `float` e converta só para desenhar.

> [!atencao] Tela não é mundo
>
> Enquanto o jogo cabe em uma tela, a posição do herói e a posição na janela são o mesmo número. Quando a fase ficar maior que a janela, deixam de ser. Aí entra a [câmera](/conceitos/camera-2d-que-segue-o-heroi), que faz a conversão.
