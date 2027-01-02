> [!definicao]
>
> **Pong** é o pingue-pongue dos videogames: duas raquetes, uma bola, um placar. Foi lançado pela Atari em 1972 e continua sendo o melhor primeiro projeto, porque usa tudo o que você viu (laço, entrada, movimento, batida, texto) e **termina**.

> [!analogia] A mesa de pingue-pongue do recreio
>
> Na mesa do recreio ninguém lê um livro de regras. Alguém saca, a bola vai e volta, quem deixa passar dá ponto ao outro, e com cinco acabou. Se você sabe explicar isso a um colega, já tem a lista do que programar.

```animacao
mesa-do-recreio-cpp
```

## O que o jogo precisa ter

| Parte | Regra |
| --- | --- |
| Raquetes | Sobem e descem, sem sair da tela |
| Bola | Quica em cima e embaixo; acelera 5% a cada raquetada |
| Ponto | Passou da raquete, ponto do outro, e nova bola no meio |
| Fim | Quem fizer 5 primeiro; espaço recomeça |

Escreva essa tabela **antes** do código, em todo projeto. Ela é a sua linha de chegada.

## A regra

As raquetes são guardadas pelo **centro**, o que deixa as contas menores.

```cpp pong.h
#pragma once
#include <algorithm>
#include <cmath>

constexpr float LARG = 320, ALT = 180, RAQ_L = 6, RAQ_A = 36, BOLA = 6;
constexpr int META = 5;

struct Entrada { float mover = 0; bool sacar = false; };
struct Bola { float x = LARG / 2, y = ALT / 2, vx = 0, vy = 0; };

struct Jogo {
  float eu = ALT / 2, ela = ALT / 2;      // centro das raquetes
  Bola bola;
  int meus = 0, dela = 0;
  float lado = 1;                         // para onde vai o próximo saque
  bool parada = true;
  bool acabou() const { return meus == META || dela == META; }
};

inline float andar(float y, float direcao, float rapidez, float dt) {
  return std::clamp(y + direcao * rapidez * dt, RAQ_A / 2, ALT - RAQ_A / 2);
}

inline bool tocou(const Bola& b, float x, float y) {
  return std::abs(b.x - x) < (BOLA + RAQ_L) / 2 && std::abs(b.y - y) < (BOLA + RAQ_A) / 2;
}

inline void rebater(Bola& b, float raquete, float lado) {
  float onde = (b.y - raquete) / (RAQ_A / 2);          // -1 na ponta de cima, 1 na de baixo
  float rapidez = std::min(std::hypot(b.vx, b.vy) * 1.05f, 400.0f);
  b.vx = lado * rapidez * std::cos(onde * 0.9f);       // 0,9 radiano: uns 50 graus
  b.vy = rapidez * std::sin(onde * 0.9f);
}

inline void ponto(Jogo& j, int& placar, float lado) {
  ++placar;
  j.bola = Bola{};
  j.lado = lado;
  j.parada = true;
}

inline void atualizar(Jogo& j, const Entrada& e, float dt) {
  if (j.acabou()) { if (e.sacar) j = Jogo{}; return; }
  Bola& b = j.bola;
  j.eu = andar(j.eu, e.mover, 200, dt);
  float alvo = b.vx > 0 ? b.y : ALT / 2;                          // bola indo embora: volta ao meio
  j.ela = andar(j.ela, std::clamp((alvo - j.ela) / 8, -1.0f, 1.0f), 110, dt);

  if (j.parada) {
    if (e.sacar) { b = {LARG / 2, ALT / 2, 150 * j.lado, 60}; j.parada = false; }
    return;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.y < BOLA / 2) { b.y = BOLA / 2; b.vy = std::abs(b.vy); }
  if (b.y > ALT - BOLA / 2) { b.y = ALT - BOLA / 2; b.vy = -std::abs(b.vy); }
  if (b.vx < 0 && tocou(b, 14, j.eu)) rebater(b, j.eu, 1);
  if (b.vx > 0 && tocou(b, LARG - 14, j.ela)) rebater(b, j.ela, -1);
  if (b.x < 0) ponto(j, j.dela, 1);
  else if (b.x > LARG) ponto(j, j.meus, -1);
}
```

**O ângulo depende de onde bateu.** Se a bola só invertesse o lado, a partida seria igual para sempre. Batendo na ponta da raquete ela sai inclinada, e a pessoa passa a **mirar**.

**A batida só vale em um sentido.** `b.vx < 0` quer dizer "está vindo para mim". Sem isso, a bola poderia ficar presa dentro da raquete, invertendo a cada quadro.

**O computador é mais lento.** Ele anda a 110 pontos por segundo e você a 200. Contra uma máquina perfeita ninguém quer jogar.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "pong.h"

Entrada ler() {
  return {float(IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP)), IsKeyPressed(KEY_SPACE)};
}
void caixa(float x, float y, float l, float a, Color cor) { DrawRectangleRec({x - l / 2, y - a / 2, l, a}, cor); }

void desenhar(const Jogo& j) {
  BeginDrawing();
  ClearBackground(BLACK);
  for (int y = 4; y < ALT; y += 16) DrawRectangle(LARG / 2 - 1, y, 2, 8, DARKGRAY);   // rede
  DrawText(TextFormat("%i", j.meus), 100, 8, 40, GRAY);
  DrawText(TextFormat("%i", j.dela), 200, 8, 40, GRAY);
  caixa(14, j.eu, RAQ_L, RAQ_A, YELLOW);
  caixa(LARG - 14, j.ela, RAQ_L, RAQ_A, WHITE);
  caixa(j.bola.x, j.bola.y, BOLA, BOLA, WHITE);
  if (j.acabou()) DrawText(j.meus == META ? "VENCEU" : "PERDEU", 90, 80, 40, GREEN);
  EndDrawing();
}

int main() {
  InitWindow(LARG, ALT, "Pong do Faísca");
  SetTargetFPS(60);
  Jogo jogo;
  while (!WindowShouldClose()) {
    atualizar(jogo, ler(), std::min(GetFrameTime(), 0.05f));
    desenhar(jogo);
  }
  CloseWindow();
}
```

```bash
g++ -std=c++23 main.cpp -o pong -lraylib && ./pong
```

Uma partida em andamento, com a bola voltando da raquete do computador:

```text saída

                    -::-                -::-
  +:                =  =                =  =
  *-                =::=                =::=
  *-
  +:

                                                            -*
                                                            -#
                                                            -#
                                                            -*

                      --
```

## O teste com entradas gravadas

Uma lista diz até que quadro a tecla ficou apertada. A partida sai igual todas as vezes:

```cpp teste.cpp
#include <cassert>
#include <print>
#include <vector>
#include "pong.h"

struct Trecho { int ate; float mover; };

Jogo jogar(const std::vector<Trecho>& gravado) {
  Jogo j;
  std::size_t i = 0;
  for (int q = 0; q < gravado.back().ate; ++q) {
    if (q == gravado[i].ate) ++i;
    int soma = j.meus + j.dela;
    atualizar(j, {gravado[i].mover, j.parada && !j.acabou()}, 1.0f / 60);   // saca assim que puder
    if (j.meus + j.dela != soma) std::print("{}x{}  ", j.meus, j.dela);
  }
  return j;
}

int main() {
  Jogo parado = jogar({{3600, 0}});                              // um minuto sem encostar na tecla
  assert(parado.dela == META);
  std::println("<- mãos paradas");
  Jogo toque = jogar({{10, 1}, {3600, 0}});
  assert(toque.meus == META);
  std::println("<- um toque para baixo no começo");
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
0x1  0x2  0x3  0x4  0x5  <- mãos paradas
1x0  1x1  2x1  2x2  3x2  3x3  4x3  4x4  5x4  <- um toque para baixo no começo
```

Dez quadros de tecla, 33 pontos para baixo, e a partida parada virou uma vitória apertada. É sorte, claro. O que interessa é que o teste **grava essa sorte**: se uma mudança na batida alterar o placar, você fica sabendo.

> [!nao] Deixe seu
>
> Ponha um segundo jogador nas teclas W e S, no lugar da conta do computador. Depois, um som a cada batida, mais agudo quanto mais rápida a bola.

> [!atencao] Terminar antes de enfeitar
>
> Faça o placar chegar a 5 e a partida recomeçar **antes** de qualquer efeito. Um Pong feio e terminado ensina mais que um lindo pela metade.
