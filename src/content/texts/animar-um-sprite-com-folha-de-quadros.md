> [!definicao]
>
> Uma **folha de quadros** (em inglês, *sprite sheet*) é **uma imagem só** com todas as poses do personagem, arrumadas em linhas e colunas. Animar é mostrar um pedaço dela por vez, trocando no ritmo certo.

> [!analogia] A cartela de adesivos
>
> O aprendiz tem uma cartela com o mesmo robô em quatro posições: pé direito na frente, pés juntos, pé esquerdo na frente, pés juntos. Ele cola uma de cada vez no mesmo lugar do vidro. Quem olha de longe jura que o robô está andando. A cartela não se mexeu: mudou **qual adesivo** estava no vidro.

```animacao
cartela-de-adesivos-cpp
```

## De tempo para quadro

Quatro poses, oito poses por segundo. Cada uma fica na tela 1 ÷ 8 = 0,125 segundo. Depois de 0,8 segundo de animação:

1. 0,8 × 8 = 6,4 poses já se passaram.
2. Joga-se fora a parte quebrada: 6.
3. São só 4 poses, então dá a volta: 6 dividido por 4 deixa resto **2**.

A pose é a de número 2, contando do zero. O recorte começa em 2 × largura do quadro. Em código é a mesma conta:

```cpp animacao.h
#pragma once

struct Animacao {
  int linha;              // em que linha da folha ela está
  int quadros;            // quantas poses
  float porSegundo;       // ritmo
  bool repete = true;
};

inline int quadroEm(const Animacao& a, float tempo) {
  int n = int(tempo * a.porSegundo);
  if (a.repete) return n % a.quadros;
  return n < a.quadros ? n : a.quadros - 1;     // sem repetir, para na última
}

inline constexpr Animacao PARADO{0, 2, 2};
inline constexpr Animacao ANDANDO{1, 4, 8};
inline constexpr Animacao EXPLODINDO{2, 4, 10, false};
```

```cpp teste.cpp
#include <print>
#include "animacao.h"

int main() {
  std::println("aos 0,8 s andando: pose {}", quadroEm(ANDANDO, 0.8f));
  std::print("andando:    ");
  for (int q = 0; q < 60; q += 4) std::print("{}", quadroEm(ANDANDO, q / 60.0f));
  std::print("\nexplodindo: ");
  for (int q = 0; q < 60; q += 4) std::print("{}", quadroEm(EXPLODINDO, q / 60.0f));
  std::println("");
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
aos 0,8 s andando: pose 2
andando:    001122330011223
explodindo: 001223333333333
```

O andar dá voltas. A explosão vai até o fim e fica, porque ninguém explode duas vezes.

## Uma folha de verdade

Este programa fabrica uma folha com quatro poses do robô andando, cada uma com 12 por 12 pontos:

```cpp folha.cpp
#include <raylib.h>

int main() {
  Image im = GenImageColor(48, 12, BLANK);
  for (int i = 0; i < 4; ++i) {
    int x = i * 12, sobe = i % 2;                                  // o corpo balança
    ImageDrawRectangle(&im, x + 2, 1 + sobe, 8, 6, YELLOW);        // corpo
    ImageDrawRectangle(&im, x + 7, 3 + sobe, 1, 2, BLACK);         // olho
    int abre = i == 0 ? 3 : i == 2 ? -3 : 0;
    ImageDrawRectangle(&im, x + 5 + abre, 8 + sobe, 2, 4 - sobe, WHITE);   // uma perna
    ImageDrawRectangle(&im, x + 5 - abre, 8 + sobe, 2, 4 - sobe, GRAY);    // a outra
  }
  ExportImage(im, "folha.png");
  UnloadImage(im);
}
```

O jogo desenha a folha inteira em cima, para você ver, e o robô embaixo, com a pose do momento:

```cpp jogo.cpp
#include <raylib.h>
#include "animacao.h"

int main() {
  InitWindow(320, 180, "Andar");
  SetTargetFPS(60);
  Texture2D folha = LoadTexture("folha.png");
  SetTextureFilter(folha, TEXTURE_FILTER_POINT);
  float tempo = 0, x = 10;
  const Animacao andar{0, 4, 8};

  while (!WindowShouldClose()) {
    float dt = GetFrameTime();
    tempo += dt;
    x += 60 * dt;
    int pose = quadroEm(andar, tempo);
    Rectangle recorte{pose * 12.0f, andar.linha * 12.0f, 12, 12};

    BeginDrawing();
    ClearBackground(BLACK);
    DrawTextureEx(folha, {16, 8}, 0, 6, WHITE);                       // a folha inteira
    DrawRectangleLines(16 + pose * 72, 8, 72, 72, GREEN);             // a pose da vez
    DrawTexturePro(folha, recorte, {x, 96, 72, 72}, {0, 0}, 0, WHITE);
    EndDrawing();
  }
  UnloadTexture(folha);
  CloseWindow();
}
```

O resultado:

```text saída

       ::::::::::::                        ::::::::::::   .                .
       %%%%%%%%%%%%      ============      %%%%%%%%%%%%   .  ============  .
       %%%%%%%=.%%%      %%%%%%%%#%%%      %%%%%%%=.%%%   .  %%%%%%%%#%%%  .
       %%%%%%%+-%%%      %%%%%%%= %%%      %%%%%%%+-%%%   .  %%%%%%%= %%%  .
       %%%%%%%%%%%%      %%%%%%%#+%%%      %%%%%%%%%%%%   .  %%%%%%%#+%%%  .
       .........:::      ############      :::.........   .  ############  .
       +++      @@@           ..           @@@      +++   .       ..       .
       +++      @@@          :++:          @@@      +++   .      :++:      .
       ---      ###          .--.          ###      ---   .      :--:      .

                            ************
                            %%%%%%%#+%%%
                            %%%%%%%= %%%
                            %%%%%%%%#%%%
                            ++++++++++++
                                .--.
                                :++:
                                .::.
```

O quadro verde em volta mostra qual adesivo está em uso.

## Trocar de animação

Quem está parado e começa a andar muda de animação. Regra: **só zere o tempo quando a animação mudar**. Zerar em todo quadro prende o robô na primeira pose para sempre, e é o erro mais comum deste assunto.

```cpp
void tocar(Heroi& h, const Animacao& nova) {
  if (h.atual == &nova) return;     // já é ela: deixa continuar
  h.atual = &nova;
  h.tempo = 0;
}
```

Escolher **qual** animação tocar fica mais organizado com uma [máquina de estados de animação](/conceitos/maquina-de-estados-de-animacao).

## Ao preparar a arte

- Todos os quadros do **mesmo tamanho**, com os pés na mesma altura. Se não, o herói treme.
- Um vão transparente de 1 ou 2 pontos entre eles, para a cor de um não vazar para o outro.
- Seis a doze poses por segundo são suficientes para pixel art. Mais que isso pede muitos desenhos.
- Uma folha só por personagem: a placa de vídeo trabalha melhor com menos trocas de textura.

> [!atencao] Contar quadros do jogo
>
> Trocar de pose "a cada 8 voltas do laço" funciona até alguém rodar o jogo a 144 quadros por segundo, com o robô sapateando. Use sempre o tempo acumulado com [delta time](/conceitos/mover-com-delta-time).
