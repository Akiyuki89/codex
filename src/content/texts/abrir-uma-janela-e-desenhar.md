> [!definicao]
>
> Desenhar com a raylib é **repintar a janela inteira a cada quadro**. Você avisa que começou, limpa o fundo, pinta as formas de trás para a frente e avisa que terminou. Aí a pessoa vê tudo de uma vez.

> [!analogia] O teatrinho com cortina
>
> No teatrinho de fantoches, o cenário é trocado **com a cortina fechada**. Se a plateia visse cada árvore sendo carregada, a mágica acabava. `BeginDrawing` fecha a cortina, `EndDrawing` abre.

```animacao
teatrinho-com-cortina-cpp
```

## O esqueleto

Todo programa com janela tem as mesmas seis chamadas:

| Chamada | O que faz | Quantas vezes |
| --- | --- | --- |
| `InitWindow(largura, altura, titulo)` | Abre a janela | Uma |
| `WindowShouldClose()` | Responde se a pessoa pediu para fechar (no X ou no Esc) | Uma por quadro |
| `BeginDrawing()` | Começa um quadro | Uma por quadro |
| `ClearBackground(cor)` | Pinta tudo de uma cor | Uma por quadro |
| `EndDrawing()` | Mostra o quadro pronto | Uma por quadro |
| `CloseWindow()` | Fecha e devolve o que foi usado | Uma |

## Desenhar o Faísca

O herói desta trilha é um robozinho. Por enquanto ele é feito de formas. Veja como as peças se empilham:

```cpp faisca.cpp
#include <raylib.h>

void desenharFaisca(int x, int y) {
  DrawLine(x + 30, y - 20, x + 30, y, LIGHTGRAY);          // antena
  DrawCircle(x + 30, y - 24, 6, RED);                      // luz da antena
  DrawRectangle(x, y, 60, 50, YELLOW);                     // cabeça
  DrawCircle(x + 18, y + 20, 9, BLACK);                    // olhos
  DrawCircle(x + 42, y + 20, 9, BLACK);
  DrawCircle(x + 20, y + 18, 3, WHITE);                    // brilho dos olhos
  DrawCircle(x + 44, y + 18, 3, WHITE);
  DrawRectangle(x + 15, y + 38, 30, 4, BLACK);             // boca
}

int main() {
  InitWindow(320, 160, "Faísca");
  SetTargetFPS(60);

  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(0, 120, 320, 40, DARKGREEN);             // chão
    desenharFaisca(130, 70);
    EndDrawing();
  }

  CloseWindow();
}
```

```bash
g++ -std=c++23 faisca.cpp -o faisca -lraylib && ./faisca
```

Na tela (aqui em letras, com a cabeça ampliada):

```text saída

                          :--:
                         ------
                          :--:
                           -
                           -
                           -
                           -
             ==============*===============
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
             %%%%%%+-::-+%%%%%%+-::-+%%%%%%
             %%%%#.  :##:.#%%#.  :##:.#%%%%
             %%%%=   :##: =%%=   :##: =%%%%
             %%%%#.      .#%%#.      .#%%%%
             %%%%%%+-::-+%%%%%%+-::-+%%%%%%
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
             %%%%%%%=              =%%%%%%%
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
             %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

Repare na função `desenharFaisca`. Ela recebe o canto, e tudo dentro dela é medido **a partir desse canto**. Para mover o robô inteiro, muda-se só o `x` e o `y` da chamada.

## Quem vem depois fica por cima

A janela funciona como uma parede que recebe tinta. Se a cabeça amarela fosse pintada por último, cobriria os olhos. A ordem é sempre do fundo para a frente: céu, chão, objetos, herói, placar.

E o `ClearBackground`? Sem ele, o quadro novo é pintado em cima do velho. Aqui, um quadrado anda 5 pontos por quadro e **ninguém limpa a tela**:

```cpp rastro.cpp
#include <raylib.h>

int main() {
  InitWindow(320, 60, "Sem limpar");
  int x = 10;
  while (!WindowShouldClose()) {
    BeginDrawing();
    DrawRectangle(x, 20, 20, 20, YELLOW);   // faltou ClearBackground
    EndDrawing();
    x += 5;
  }
  CloseWindow();
}
```

Depois de 40 quadros:

```text saída

  %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
```

O quadrado virou uma faixa. Se um dia o seu herói deixar um rastro, procure o `ClearBackground`.

## As formas mais usadas

| Função | Desenha |
| --- | --- |
| `DrawRectangle(x, y, largura, altura, cor)` | Retângulo cheio |
| `DrawRectangleLines(...)` | Só o contorno |
| `DrawCircle(x, y, raio, cor)` | Círculo, medido pelo **centro** |
| `DrawLineEx(inicio, fim, espessura, cor)` | Linha grossa |
| `DrawTriangle(a, b, c, cor)` | Triângulo, com os pontos em sentido **anti-horário** |
| `DrawText(texto, x, y, tamanho, cor)` | Texto com a letra que já vem junto |

Há versões terminadas em `V` e `Rec`, como `DrawRectangleRec`, que recebem `Vector2` ou `Rectangle` no lugar dos números soltos. São as mais práticas em um jogo.

## Cores

A raylib traz cores com nome, como `YELLOW` e `DARKBLUE`. Para criar a sua, junte quatro números:

```cpp
Color ferrugem{183, 65, 14, 255};          // vermelho, verde, azul, opacidade
Color fantasma = Fade(WHITE, 0.3f);        // branco 30% visível
```

O quarto número é a **opacidade**: 255 cobre tudo, 0 não aparece.

> [!nao] Por que o triângulo some?
>
> Se um `DrawTriangle` não aparece, os três pontos estão no sentido do relógio. Troque dois deles de lugar. A placa de vídeo ignora triângulos vistos "de costas", assunto de [Triângulos, vértices e índices](/conceitos/triangulos-vertices-e-indices).

> [!atencao] Desenhar fora da cortina
>
> Uma chamada de `Draw...` antes de `BeginDrawing` ou depois de `EndDrawing` cai no quadro errado: pisca, some ou aparece atrasada. Mantenha todos os desenhos entre as duas.
