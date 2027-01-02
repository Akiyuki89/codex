> [!definicao]
>
> Nesta prática você monta o laço inteiro: **passo fixo** para a regra, **interpolação** para o desenho, **pausa** e **câmera lenta** no relógio. Ele fica separado do jogo, e no próximo projeto você copia o arquivo sem mudar uma linha.

> [!analogia] A primeira volta do trenzinho
>
> Há semanas seu Tião faz as partes do trem elétrico: trilho, vagão, controle, estação. Hoje ele encaixa tudo no chão da oficina e liga. É na **primeira volta** que se descobre se o trilho combina com a roda. Cada peça já funcionava sozinha; o trabalho agora é a junção.

```animacao
trenzinho-da-oficina-cpp
```

## O laço

Ele não sabe o que é um robô. Recebe quanto tempo passou e duas funções: uma que dá um passo, outra que desenha:

```cpp laco.h
#pragma once
#include <algorithm>

class Laco {
  double sobra = 0;
public:
  double degrau = 1.0 / 50;       // 50 passos por segundo
  double escala = 1;              // 0.25 = câmera lenta
  bool pausado = false;
  long passos = 0;

  template <class Passo, class Desenho>
  void quadro(double real, Passo passo, Desenho desenhar) {
    real = std::min(real, 0.25);                    // teto: evita a espiral da morte
    if (!pausado) sobra += real * escala;
    while (sobra >= degrau) {
      passo(float(degrau));
      sobra -= degrau;
      ++passos;
    }
    desenhar(float(sobra / degrau));                // alfa, de 0 a 1
  }
};
```

São vinte e poucas linhas, e cada uma saiu de um artigo deste módulo: o teto e o acumulador de [Passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel), a escala de [Tempo do jogo](/conceitos/pausa-camera-lenta-e-tempo-do-jogo), o alfa de [Interpolar](/conceitos/interpolar-entre-dois-passos).

## A regra

```cpp regra.h
#pragma once
#include <array>
#include <cmath>

struct Pedido { float lado = 0; bool pular = false; };

struct Corpo {
  float x = 0, y = 0, antesX = 0, antesY = 0;       // agora e no passo anterior
  void lembrar() { antesX = x; antesY = y; }
};

struct Regra {
  static constexpr float chao = 120;
  Corpo faisca{20, chao, 20, chao}, aspirador{230, chao, 230, chao};
  float vy = 0, sentido = -1;
  int pegas = 0, batidas = 0;
  std::array<float, 3> bateria{90, 150, 280};
  std::array<bool, 3> pegou{};

  void passo(Pedido& p, float dt) {
    faisca.lembrar();
    aspirador.lembrar();

    faisca.x += p.lado * 110 * dt;
    if (p.pular && faisca.y >= chao) vy = -330;
    p.pular = false;                                // usado: não vale para o próximo passo
    vy += 900 * dt;
    faisca.y += vy * dt;
    if (faisca.y >= chao) { faisca.y = chao; vy = 0; }

    aspirador.x += sentido * 50 * dt;
    if (aspirador.x < 180 || aspirador.x > 240) sentido = -sentido;

    for (std::size_t i = 0; i < bateria.size(); ++i)
      if (!pegou[i] && std::abs(faisca.x - bateria[i]) < 14 && faisca.y > chao - 20) { pegou[i] = true; ++pegas; }

    if (std::abs(faisca.x - aspirador.x) < 20 && faisca.y > chao - 20) {
      ++batidas;
      faisca.x = faisca.antesX = 20;                // teletransporte: iguala as duas
    }
  }
};
```

Três cuidados vistos antes estão aqui: `lembrar` antes de mudar, `pular` apagado depois de usado e as duas posições iguais no teletransporte.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "laco.h"
#include "regra.h"

float entre(float a, float b, float t) { return a + (b - a) * t; }

int main() {
  InitWindow(320, 160, "Faísca");
  SetTargetFPS(60);
  Laco laco;
  Regra jogo;
  Pedido pedido;

  while (!WindowShouldClose()) {
    // 1. entrada: uma vez por quadro
    pedido.lado = float(IsKeyDown(KEY_RIGHT)) - float(IsKeyDown(KEY_LEFT));
    if (IsKeyPressed(KEY_SPACE)) pedido.pular = true;           // fica guardado até um passo usar
    if (IsKeyPressed(KEY_P)) laco.pausado = !laco.pausado;
    laco.escala = IsKeyDown(KEY_Z) ? 0.25 : 1;

    // 2. passos e 3. desenho
    laco.quadro(GetFrameTime(), [&](float dt) { jogo.passo(pedido, dt); }, [&](float alfa) {
      auto caixa = [&](const Corpo& c, Color cor) {
        DrawRectangleV({entre(c.antesX, c.x, alfa) - 12, entre(c.antesY, c.y, alfa) - 24}, {24, 24}, cor);
      };
      BeginDrawing();
      ClearBackground(BLACK);
      DrawRectangle(0, 120, 320, 40, DARKGRAY);
      for (std::size_t i = 0; i < jogo.bateria.size(); ++i)
        if (!jogo.pegou[i]) DrawRectangle(int(jogo.bateria[i]) - 4, 104, 8, 16, LIME);
      caixa(jogo.aspirador, RED);
      caixa(jogo.faisca, YELLOW);
      DrawText(TextFormat("%d", jogo.pegas), 10, 8, 40, WHITE);
      if (laco.pausado) DrawText("PAUSA", 110, 30, 30, WHITE);
      EndDrawing();
    });
  }
  CloseWindow();
}
```

O robô de testes segura a seta para a direita e pula no quadro 70, por cima do aspirador. Esta é a tela do quadro 85, com ele no ar e duas baterias na conta:

```text saída

  ---#
  +--#
  %---
                                -****.
                                +%%%%.
                                -****.

                                     .....
                                     -----             ..
                                     -----             --
----------------------------------------------------------------
----------------------------------------------------------------
----------------------------------------------------------------
----------------------------------------------------------------
```

Apertando P no quadro 80, a palavra PAUSA aparece por cima e, dali em diante, ninguém mais se mexe. O desenho continua rodando.

## A prova

O laço promete o mesmo resultado em qualquer tela. Como a regra não conhece a janela, dá para conferir simulando aparelhos diferentes:

```cpp teste.cpp
#include <print>
#include "laco.h"
#include "regra.h"

int main() {
  for (int fps : {25, 60, 144}) {
    Laco laco;
    laco.degrau = 1.0 / 64;                  // valor exato em binário, para o teste não oscilar
    Regra jogo;
    Pedido pedido{1, true};                  // direita o tempo todo, e um pulo no começo
    int quadros = 0;
    while (laco.passos < 90) {
      laco.quadro(1.0 / fps, [&](float dt) { if (laco.passos < 90) jogo.passo(pedido, dt); }, [](float) {});
      ++quadros;
    }
    std::println("{:>3} por segundo: {:>3} quadros, x = {:.3f}, baterias {}", fps, quadros, jogo.faisca.x, jogo.pegas);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
 25 por segundo:  36 quadros, x = 174.688, baterias 2
 60 por segundo:  85 quadros, x = 174.688, baterias 2
144 por segundo: 203 quadros, x = 174.688, baterias 2
```

O número de quadros muda muito. A posição, até a terceira casa, não muda.

## Para levar adiante

- Acrescente "avançar um passo" com o jogo pausado, chamando `passo` uma vez quando apertarem uma tecla.
- Faça a câmera seguir o herói usando a posição **interpolada**.
- Grave os pedidos de cada passo em uma lista e toque a partida de novo. A regra só depende deles, então o resultado se repete. É o começo de [Gravar e repetir uma partida](/conceitos/gravar-e-repetir-uma-partida).

> [!atencao] Desenhar com a posição da regra
>
> Se no `main.cpp` você usar `c.x` no lugar de `entre(...)`, o jogo funciona e engasga de vez em quando, o tipo de defeito que ninguém sabe descrever. Confira cada objeto que se move, e a câmera também.
