> [!definicao]
>
> O **raycaster** é o truque que deu corredores em primeira pessoa a computadores de 1992, com o Wolfenstein 3D. O mapa tem duas dimensões e a tela parece ter três. Cabe em poucas linhas e anda liso em qualquer máquina.

> [!analogia] As tiras de papel na janela
>
> Você olha um corredor pela janela e quer copiá-lo só com tiras de papel, uma ao lado da outra. Para cada fresta, pergunta: **a que distância está a parede ali?** Perto, a tira é comprida. Longe, curtinha. Coladas as tiras, quem vê de longe jura que existe um corredor. Ninguém desenhou o corredor: **você só mediu distâncias**.

```animacao
tiras-na-janela-cpp
```

## O raio anda de quadrado em quadrado

O raio sai do jogador e para na primeira parede. Andar de pouquinho em pouquinho seria lento e poderia pular uma quina. O método chamado **DDA** vai direto de uma linha da grade à próxima: guarda quanto falta para a linha em pé e para a deitada, e cruza a que estiver mais perto.

```cpp labirinto.h
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <string>
#include <vector>

struct Ponto { float x, y; };
struct Batida { float distancia; bool deitada; };            // deitada: bateu em um lado de cima ou de baixo

struct Labirinto {
  std::array<std::string, 9> mapa{
      "###############",
      "#...*.#......*#",
      "#.###.#.#####.#",
      "#.#*..#.#.....#",
      "#.#####.#.###.#",
      "#.......#.#...#",
      "#.###.###.#.#.#",
      "#...#.......#*#",
      "###############"};
  Ponto jogador{1.5f, 1.5f};
  float olhar = 0;                                           // ângulo, em radianos
  std::vector<Ponto> baterias;
  Labirinto() {
    for (std::size_t y = 0; y < mapa.size(); ++y)
      for (std::size_t x = 0; x < mapa[y].size(); ++x)
        if (mapa[y][x] == '*') baterias.push_back({float(x) + 0.5f, float(y) + 0.5f});
  }
  bool parede(float x, float y) const { return mapa[std::size_t(y)][std::size_t(x)] == '#'; }

  Batida raio(float dx, float dy) const {                    // direção do raio
    int cx = int(jogador.x), cy = int(jogador.y);
    const float saltoX = std::abs(1 / dx), saltoY = std::abs(1 / dy);              // de uma linha à próxima
    float ateX = (dx < 0 ? jogador.x - float(cx) : float(cx + 1) - jogador.x) * saltoX;
    float ateY = (dy < 0 ? jogador.y - float(cy) : float(cy + 1) - jogador.y) * saltoY;
    for (;;) {
      const bool deitada = ateY < ateX;
      if (deitada) cy += dy < 0 ? -1 : 1, ateY += saltoY;
      else cx += dx < 0 ? -1 : 1, ateX += saltoX;
      if (parede(float(cx), float(cy))) return {deitada ? ateY - saltoY : ateX - saltoX, deitada};
    }
  }
  // A coluna vai de -1 (esquerda da tela) a 1 (direita)
  Batida coluna(float c) const {
    const float f = std::cos(olhar), s = std::sin(olhar);
    return raio(f - s * c * 0.7f, s + f * c * 0.7f);         // 0,7: abertura do olhar
  }
  void passo(float frente, float vira, float dt) {
    olhar += vira * 2.5f * dt;
    const float ax = std::cos(olhar) * frente * 3 * dt, ay = std::sin(olhar) * frente * 3 * dt;
    const float fx = ax < 0 ? -0.2f : 0.2f, fy = ay < 0 ? -0.2f : 0.2f;            // não encosta o nariz
    if (!parede(jogador.x + ax + fx, jogador.y)) jogador.x += ax;                  // um eixo de cada vez
    if (!parede(jogador.x, jogador.y + ay + fy)) jogador.y += ay;
    std::erase_if(baterias, [&](Ponto b) { return std::hypot(b.x - jogador.x, b.y - jogador.y) < 0.5f; });
  }
};
```

O segredo contra a imagem curva, o **olho de peixe**, está em `coluna`. O raio do canto tem a direção do olhar mais um pedaço para o lado, sem acertar o comprimento para 1. Por isso a distância que sai já é a reta, contada na direção do olhar. Deslizar na parede vem de graça: cada eixo é testado sozinho, como no [projeto de plataforma](/conceitos/projeto-plataforma-2d).

## Conferir sem abrir janela

Parado diante de uma parede reta, todas as colunas têm que dar a **mesma** distância. Se as pontas derem mais, o olho de peixe voltou.

```cpp teste.cpp
#include <cassert>
#include <print>
#include "labirinto.h"

int main() {
  Labirinto l;
  l.mapa.fill("#.............#");
  l.mapa.front() = l.mapa.back() = "###############";
  l.jogador = {7.5f, 5};
  l.olhar = -1.5707963f;                                     // de frente para a parede de cima, a 4 quadrados
  for (float c : {-0.9f, 0.0f, 0.9f}) std::print("{:.3f}  ", l.coluna(c).distancia);
  std::println("<- esquerda, meio, direita");
  for (float c = -0.9f; c < 1; c += 0.1f) assert(std::abs(l.coluna(c).distancia - 4) < 0.001f);

  Labirinto j;                                               // mil segundos de passeio maluco: nunca dentro da parede
  unsigned sorte = 7;
  for (int i = 0; i < 60'000; ++i) {
    if (i % 30 == 0) sorte = sorte * 1664525u + 1013904223u;
    j.passo(1, float(int(sorte >> 16) % 3 - 1), 1.0f / 60);
    assert(!j.parede(j.jogador.x, j.jogador.y));
  }
  std::println("passeio sem atravessar paredes; baterias que sobraram: {}", j.baterias.size());
}
```

O resultado:

```text saída
4.000  4.000  4.000  <- esquerda, meio, direita
passeio sem atravessar paredes; baterias que sobraram: 0
```

## As tiras na tela

```cpp main.cpp
#include <raylib.h>
#include "labirinto.h"

int main() {
  constexpr int L = 320, A = 200;
  InitWindow(L, A, "Faísca no labirinto");
  SetTargetFPS(60);
  Labirinto j;
  std::array<float, L> fundo{};                              // distância da parede em cada coluna
  while (!WindowShouldClose()) {
    j.passo(float(IsKeyDown(KEY_UP) - IsKeyDown(KEY_DOWN)), float(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)), 1.0f / 60);

    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(0, A / 2, L, A / 2, {40, 40, 50, 255});    // o chão
    for (int x = 0; x < L; ++x) {
      const auto [d, deitada] = j.coluna(2.0f * float(x) / L - 1);
      fundo[std::size_t(x)] = d;
      const int alto = int(A / d);
      const float luz = (deitada ? 0.7f : 1.0f) / (1 + d * d * 0.05f);             // longe escurece
      DrawRectangle(x, (A - alto) / 2, 1, alto, ColorBrightness(ORANGE, luz - 1));
    }
    std::ranges::sort(j.baterias, {}, [&](Ponto b) { return -std::hypot(b.x - j.jogador.x, b.y - j.jogador.y); });
    for (Ponto b : j.baterias) {
      const float bx = b.x - j.jogador.x, by = b.y - j.jogador.y;
      const float frente = bx * std::cos(j.olhar) + by * std::sin(j.olhar);        // quanto está à frente
      const float lado = by * std::cos(j.olhar) - bx * std::sin(j.olhar);          // e quanto ao lado
      if (frente < 0.2f) continue;
      const int alto = int(A / frente * 0.5f), meio = int((lado / frente / 0.7f + 1) * L / 2);
      for (int x = std::max(0, meio - alto / 4); x < std::min(L, meio + alto / 4); ++x)
        if (frente < fundo[std::size_t(x)]) DrawRectangle(x, A / 2, 1, alto, GREEN);      // a parede tapa
    }
    DrawText(j.baterias.empty() ? "TODAS!" : TextFormat("faltam %i", int(j.baterias.size())), 8, 6, 20, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

Ligue com `-lraylib`. O começo do labirinto, com a primeira bateria no meio do corredor:

```text saída
                                              :=========================
 .+.===.*.:=-==. -:=                       .-===========================
::: -::.-::::::.   .                     .-=============================
==-.                                   .-===============================
=====:                               :-=================================
=======-.                         .:-===================================
=======----.                     .--====================================
=======------:---::::::::........:--====================================
=======-------===================---====================================
=======-------===================---====================================
=======-------===================---====================================
=======-------====++++++=========---====================================
=======-------====++++++=========---====================================
=======-------====++++++=========---====================================
=======-----------=+++++=::::::::---====================================
=======----:......=+++++-........:--====================================
=======-:.........=+++++-.........:--===================================
====--............:-----:............:-=================================
==-:...................................:-===============================
:........................................:-=============================
...........................................:-===========================
.............................................:-=========================
```

A foto saiu do modo sem monitor, com um robô nas teclas. O giro e a velocidade você acerta jogando.

Para ir além: **textura** na parede (o ponto exato da batida diz qual coluna da imagem usar), portas que deslizam e um [guarda que patrulha](/conceitos/pratica-guarda-que-patrulha-ve-e-persegue).

> [!atencao] Mapa com buraco na borda
>
> O raio só para em parede. Um mapa aberto na beirada manda o raio para fora da lista, e o programa quebra ou lê lixo. Confira na carga: todas as linhas com o mesmo tamanho e a borda inteira de `#`.
