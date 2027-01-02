> [!definicao]
>
> Um jogo de **plataforma** é andar, pular e não cair. Neste projeto o Faísca atravessa uma fase com buracos, pega baterias, pisa em aspiradores e chega à saída. As peças já têm artigo na trilha. Aqui elas viram um jogo.

> [!analogia] A amarelinha no quintal molhado
>
> Você risca a amarelinha entre as poças. Antes de chamar os amigos, **pula você mesma** de ponta a ponta. Se um salto não dá, apaga e risca mais perto. E quando a amiga pisa com a pontinha fora, você deixa passar: **a graça é pular, e não medir pé com régua**.

```animacao
amarelinha-no-quintal-cpp
```

## As regras

Cada peça tem o seu artigo: [fase de letras](/conceitos/mapas-de-ladrilhos-tilemaps), [gravidade e salto](/conceitos/gravidade-e-pulo-em-jogos), [folga para pular](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer) e [câmera](/conceitos/camera-2d-que-segue-o-heroi). Este projeto junta as quatro.

A medida é o **ladrilho**: o Faísca tem 0,7 de largura, corre a 7 ladrilhos por segundo e pula uns 2,5 de altura. Quem desenha a fase pensa nesses números, e não em pontos da tela.

```cpp jogo.h
#pragma once
#include <algorithm>
#include <cmath>
#include <string>
#include <utility>
#include <vector>

struct Entrada { bool esquerda = false, direita = false, pulo = false; };   // pulo: segurando o botão
struct Coisa { float x, y, vx = 0; bool viva = true; };
inline constexpr float L = 0.7f, A = 0.9f;                                  // tamanho do Faísca, em ladrilhos

struct Plataforma2D {
  std::vector<std::string> mapa{
      "................................................",
      ".....................o..............o...........",
      "....................###............###..........",
      "........o.......................................",
      ".......###.....o.............o..................",
      "....................A..................A.......S",
      "P........................#.........#...........S",
      "##############...###########...#################",
      "##############...###########...#################"};
  Coisa heroi{0, 0};
  std::vector<Coisa> aspiradores, baterias;
  float vy = 0, coiote = 0, pedido = 0, inicioX = 0, inicioY = 0;
  bool noChao = false, segurava = false, venceu = false;
  int vidas = 3, pegas = 0;

  Plataforma2D() {
    for (int y = 0; y < int(mapa.size()); ++y)
      for (int x = 0; x < int(mapa[0].size()); ++x) {
        char& c = mapa[std::size_t(y)][std::size_t(x)];
        if (c == 'P') inicioX = float(x), inicioY = float(y);
        if (c == 'A') aspiradores.push_back({float(x), float(y), -2});
        if (c == 'o') baterias.push_back({float(x), float(y)});
        if (c != '#' && c != 'S') c = '.';
      }
    renascer();
  }
  void renascer() { heroi = {inicioX, inicioY}; vy = 0; }
  char em(float x, float y) const {
    const int cx = int(std::floor(x)), cy = int(std::floor(y));
    if (cx < 0 || cx >= int(mapa[0].size())) return '#';                     // as bordas são parede
    return cy < 0 || cy >= int(mapa.size()) ? '.' : mapa[std::size_t(cy)][std::size_t(cx)];
  }
  bool bate(float x, float y) const {
    return em(x, y) == '#' || em(x + L, y) == '#' || em(x, y + A) == '#' || em(x + L, y + A) == '#';
  }
  static bool perto(const Coisa& a, const Coisa& b) { return std::abs(a.x - b.x) < 0.8f && std::abs(a.y - b.y) < 0.8f; }

  void passo(const Entrada& e, float dt) {
    if (venceu || vidas == 0) return;
    heroi.vx += std::clamp(7.0f * float(e.direita - e.esquerda) - heroi.vx, -50 * dt, 50 * dt);
    coiote = noChao ? 0.1f : coiote - dt;                                    // ainda vale logo depois da beirada
    pedido = e.pulo && !segurava ? 0.1f : pedido - dt;                       // ainda vale logo antes do chão
    segurava = e.pulo;
    if (coiote > 0 && pedido > 0) { vy = -14; coiote = pedido = 0; }
    vy = std::min(vy + (vy < 0 && !e.pulo ? 80.0f : 38.0f) * dt, 18.0f);     // soltou cedo, pulo curto

    heroi.x += heroi.vx * dt;                                                // um eixo de cada vez
    if (bate(heroi.x, heroi.y))
      heroi.x = std::exchange(heroi.vx, 0.0f) > 0 ? std::floor(heroi.x + L) - L - 0.001f : std::floor(heroi.x) + 1;
    heroi.y += vy * dt;
    noChao = false;
    if (bate(heroi.x, heroi.y)) {
      noChao = vy > 0;
      heroi.y = vy > 0 ? std::floor(heroi.y + A) - A - 0.001f : std::floor(heroi.y) + 1;
      vy = 0;
    }

    for (Coisa& b : baterias) if (b.viva && perto(b, heroi)) { b.viva = false; ++pegas; }
    for (Coisa& a : aspiradores) {
      if (!a.viva) continue;
      a.x += a.vx * dt;
      const float frente = a.vx > 0 ? a.x + 1 : a.x;
      if (em(frente, a.y) == '#' || em(frente, a.y + 1) != '#') a.vx = -a.vx;    // parede ou buraco: volta
      if (!perto(a, heroi)) continue;
      if (vy > 0 && heroi.y < a.y - 0.3f) { a.viva = false; vy = -9; }           // pisou em cima
      else { --vidas; renascer(); }
    }
    if (heroi.y > float(mapa.size())) { --vidas; renascer(); }
    venceu = em(heroi.x + L / 2, heroi.y + A / 2) == 'S';
  }
};
```

O trecho da colisão é o coração. Primeiro anda na horizontal e, se bateu, encosta na parede. Depois anda na vertical e encosta no chão ou no teto. Feito junto, o jogo não saberia se você bateu no lado de um bloco ou no topo dele. A pisada também depende da **direção**: quem vinha descendo, de cima, pisou. Se não, trombou.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "jogo.h"

int main() {
  constexpr float T = 20;                                      // pontos por ladrilho
  InitWindow(320, 180, "Faísca: plataforma");
  SetTargetFPS(60);
  Plataforma2D j;
  Camera2D camera{{160, 0}, {0, 0}, 0, 1};
  while (!WindowShouldClose()) {
    j.passo({IsKeyDown(KEY_LEFT), IsKeyDown(KEY_RIGHT), IsKeyDown(KEY_SPACE)}, 1.0f / 60);
    camera.target.x = std::clamp(j.heroi.x * T, 160.0f, float(j.mapa[0].size()) * T - 160);

    BeginDrawing();
    ClearBackground(BLACK);
    BeginMode2D(camera);
    auto bloco = [&](float x, float y, float l, float a, Color c) { DrawRectangleRec({x * T, y * T, l * T, a * T}, c); };
    for (std::size_t y = 0; y < j.mapa.size(); ++y)
      for (std::size_t x = 0; x < j.mapa[0].size(); ++x)
        if (const char c = j.mapa[y][x]; c != '.') bloco(float(x), float(y), 1, 1, c == '#' ? GRAY : DARKGREEN);
    for (const Coisa& b : j.baterias) if (b.viva) bloco(b.x + 0.3f, b.y + 0.2f, 0.4f, 0.6f, GREEN);
    for (const Coisa& a : j.aspiradores) if (a.viva) bloco(a.x, a.y + 0.4f, 1, 0.6f, RED);
    bloco(j.heroi.x, j.heroi.y, L, A, YELLOW);
    EndMode2D();
    DrawText(j.venceu ? "CHEGOU!" : TextFormat("vidas %i  baterias %i", j.vidas, j.pegas), 8, 6, 20, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

Ligue com `-lraylib`. Depois de dois segundos correndo, no pulo sobre o primeiro buraco:

```text saída
                                                       +++++++++
                                                       +++++++++
        ::
        ::                      :::
   ++++++++++++                 %%*
   ++++++++++++                 ==-

                                                       ----

+++++++++++++++++++++++++++++++            +++++++++++++++++++++
+++++++++++++++++++++++++++++++            +++++++++++++++++++++
+++++++++++++++++++++++++++++++            +++++++++++++++++++++
+++++++++++++++++++++++++++++++            +++++++++++++++++++++
```

Essa foto foi tirada em modo sem monitor, por um robô que aperta as teclas. Como o pulo é **sentir**, e não ver, o acerto fino dos números é com você, na sua máquina, com o teclado na mão. Em uma tela de 144 quadros, use o [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel), ou o jogo inteiro acelera.

## Dá para terminar?

Mudou um buraco de lugar e a fase ficou impossível. Como descobrir antes do jogador? Um robô bem bobo resolve: corre para a direita e pula quando falta chão, quando há parede ou quando vem aspirador.

```cpp teste.cpp
#include <cassert>
#include <print>
#include "jogo.h"

Plataforma2D robo(Plataforma2D j) {
  int soltar = 0;
  for (int q = 0; q < 60 * 30 && !j.venceu && j.vidas > 0; ++q) {
    const Coisa& h = j.heroi;
    bool pular = j.em(h.x + L + 0.4f, h.y + A + 0.3f) != '#' || j.em(h.x + L + 0.9f, h.y + 0.5f) == '#';
    for (const Coisa& a : j.aspiradores) pular |= a.viva && a.x > h.x && a.x - h.x < 2.6f && std::abs(a.y - h.y) < 1;
    if (pular && j.noChao) soltar = q + 14;                    // segura o botão por 14 quadros
    j.passo({.direita = true, .pulo = q < soltar}, 1.0f / 60);
  }
  return j;
}

int main() {
  const Plataforma2D fim = robo({});
  std::println("fase original: {}, {} vidas, {} baterias", fim.venceu ? "chegou" : "não chegou", fim.vidas, fim.pegas);
  assert(fim.venceu);

  Plataforma2D larga;
  for (std::size_t y = 7; y < 9; ++y) larga.mapa[y].replace(14, 6, "......");        // buraco de 3 virou 6
  const Plataforma2D ruim = robo(larga);
  std::println("com o buraco maior: {}, {} vidas", ruim.venceu ? "chegou" : "não chegou", ruim.vidas);
}
```

O resultado:

```text saída
fase original: chegou, 3 vidas, 2 baterias
com o buraco maior: não chegou, 0 vidas
```

O robô não pega as baterias altas. Ele responde a uma pergunta só: **existe** um caminho até o fim. Depois disso vêm os enfeites: [folha de quadros](/conceitos/animar-um-sprite-com-folha-de-quadros), [som](/conceitos/sons-e-musica-em-jogos), [poeira e tremor](/conceitos/tremor-de-camera-hit-stop-e-particulas) e fases feitas no [Tiled](/conceitos/editor-de-mapas-tiled-e-ldtk).

> [!atencao] Mexer em tudo de uma vez
>
> Pulo estranho tem quatro botões: impulso, gravidade, gravidade ao soltar e aceleração. Mude **um**, jogue dez vezes, anote. Copie os valores de um jogo de que você gosta só depois de medir a altura e o tempo do pulo dele, em ladrilhos.
