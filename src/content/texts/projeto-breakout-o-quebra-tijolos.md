> [!definicao]
>
> **Breakout** é um Pong de um jogador só, virado de lado. A raquete fica embaixo, a bola sobe e destrói uma parede de **tijolos**. Limpou a parede, próxima fase. Deixou a bola cair, perde uma vida.

> [!analogia] A bola no muro do quintal
>
> Jogar bola contra o muro não precisa de parceiro. O muro devolve sempre. Agora imagine que cada pancada **arranca um tijolo**: o muro vai abrindo buracos, e a bola começa a passar por lugares em que antes batia. O jogo muda sozinho, à medida que você joga.

```animacao
muro-do-quintal-cpp
```

## O plano

1. Uma grade de 10 colunas e até 5 linhas, com um número por casa.
2. A bola presa na raquete, esperando o espaço.
3. Movimento em x, conferir tijolo; movimento em y, conferir tijolo.
4. Três vidas. Duas fases.

O item 3 é o coração. Por que um eixo por vez? Porque a pergunta "bateu **de lado** ou **por baixo**?" decide para onde a bola volta. Movendo só em x, se ela entrou em um tijolo, foi de lado: inverte `vx`. Movendo só em y, foi por cima ou por baixo: inverte `vy`. A resposta vem de graça.

## A regra

```cpp tijolos.h
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <string>
#include <vector>

constexpr float LARG = 320, ALT = 200, TIJ_L = 32, TIJ_A = 12, TOPO = 24;
constexpr float RAQ_L = 52, RAQ_Y = 184, RAIO = 4, RAPIDEZ = 170;

using Fase = std::vector<std::string>;
inline const std::array<Fase, 2> FASES{{
    {"1111111111", "1111111111", "2222222222"},
    {"3........3", ".2......2.", "..111111..", ".2......2.", "3........3"}}};

struct Entrada { float mover = 0; bool soltar = false; };

struct Jogo {
  int fase = 0, vidas = 3, pontos = 0;
  Fase parede = FASES[0];
  float raquete = LARG / 2;                       // centro
  float x = 0, y = 0, vx = 0, vy = 0;
  bool presa = true, fim = false;
};

// Se o ponto cai em um tijolo, tira uma batida dele.
inline bool quebrar(Jogo& j, float x, float y) {
  int c = int(std::floor(x / TIJ_L)), l = int(std::floor((y - TOPO) / TIJ_A));
  if (l < 0 || l >= int(j.parede.size()) || c < 0 || c >= 10) return false;
  char& t = j.parede[l][c];
  if (t == '.') return false;
  t = t == '1' ? '.' : char(t - 1);
  j.pontos += 10;
  return true;
}

inline bool limpou(const Jogo& j) {
  return std::ranges::all_of(j.parede, [](const std::string& l) {
    return l.find_first_not_of('.') == std::string::npos;
  });
}

inline void atualizar(Jogo& j, const Entrada& e, float dt) {
  if (j.fim) { if (e.soltar) j = Jogo{}; return; }
  j.raquete = std::clamp(j.raquete + e.mover * 260 * dt, RAQ_L / 2, LARG - RAQ_L / 2);
  if (j.presa) {
    j.x = j.raquete;
    j.y = RAQ_Y - RAIO;
    if (e.soltar) { j.presa = false; j.vx = RAPIDEZ * 0.5f; j.vy = -RAPIDEZ * 0.87f; }
    return;
  }
  // Eixo x: a ponta da bola que vai na frente.
  j.x += j.vx * dt;
  if (j.x < RAIO) { j.x = RAIO; j.vx = std::abs(j.vx); }
  if (j.x > LARG - RAIO) { j.x = LARG - RAIO; j.vx = -std::abs(j.vx); }
  if (quebrar(j, j.x + std::copysign(RAIO, j.vx), j.y)) { j.vx = -j.vx; j.x += 2 * j.vx * dt; }
  // Eixo y.
  j.y += j.vy * dt;
  if (j.y < RAIO) { j.y = RAIO; j.vy = std::abs(j.vy); }
  if (quebrar(j, j.x, j.y + std::copysign(RAIO, j.vy))) { j.vy = -j.vy; j.y += 2 * j.vy * dt; }

  if (j.vy > 0 && j.y > RAQ_Y - RAIO && j.y < RAQ_Y + 6 && std::abs(j.x - j.raquete) < RAQ_L / 2 + RAIO) {
    float angulo = (j.x - j.raquete) / (RAQ_L / 2) * 1.0f;      // quanto mais na ponta, mais deitada
    j.vx = RAPIDEZ * std::sin(angulo);
    j.vy = -RAPIDEZ * std::cos(angulo);
  }
  if (j.y > ALT) { j.presa = true; if (--j.vidas == 0) j.fim = true; }
  if (limpou(j)) {
    if (++j.fase == int(FASES.size())) { j.fim = true; return; }
    j.parede = FASES[j.fase];
    j.presa = true;
  }
}
```

Veja a linha `j.x += 2 * j.vx * dt`, depois de inverter. Ela desfaz o passo que entrou no tijolo e dá o passo de volta. Sem isso, a bola continuaria dentro dele e quebraria o vizinho no quadro seguinte.

A conferência usa só a **ponta** da bola que vai na frente, e não o círculo inteiro. É uma simplificação: raspar a quina de um tijolo pode não contar. Com raio 4, ninguém percebe.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "tijolos.h"

int main() {
  InitWindow(LARG, ALT, "Quebra-tijolos");
  SetTargetFPS(60);
  const std::array cores{BLANK, GREEN, ORANGE, RED};      // 1, 2 ou 3 batidas
  Jogo j;
  while (!WindowShouldClose()) {
    Entrada e{float(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)), IsKeyPressed(KEY_SPACE)};
    atualizar(j, e, std::min(GetFrameTime(), 0.03f));

    BeginDrawing();
    ClearBackground(BLACK);
    for (int l = 0; l < int(j.parede.size()); ++l)
      for (int c = 0; c < 10; ++c)
        if (char t = j.parede[l][c]; t != '.')
          DrawRectangle(c * TIJ_L + 1, TOPO + l * TIJ_A + 1, TIJ_L - 2, TIJ_A - 2, cores[t - '0']);
    DrawRectangleRec({j.raquete - RAQ_L / 2, RAQ_Y, RAQ_L, 6}, YELLOW);
    DrawCircle(j.x, j.y, RAIO, WHITE);
    DrawText(TextFormat("%i   vidas %i", j.pontos, j.vidas), 6, 2, 20, GRAY);
    if (j.fim) DrawText(j.vidas ? "VENCEU" : "FIM", 100, 110, 40, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

```bash
g++ -std=c++23 main.cpp -o tijolos -lraylib && ./tijolos
```

Depois de 40 segundos de partida, a parede já tem buracos:

```text saída
  ........            .         ..
 ...:.:: :      . :::.-.:-.:-   .-
  .. .. ..           .. .. ..   ..
-======-                -======--======--======--======--======--======-
.::::::.                .::::::.-======--======--======--======--======-
                                -======--======--======--======--======-
                                                =++++++=
                                                .::::::.

                                            .-
                                            -+

                                  .************=
```

## O teste

Em vez de gravar teclas uma por uma, este teste usa um jogador automático que persegue a bola. Serve para responder à pergunta que importa: **dá para terminar o jogo?**

```cpp teste.cpp
#include <cassert>
#include <print>
#include "tijolos.h"

int main() {
  Jogo um;                                             // entradas gravadas: solta e não se mexe
  for (int q = 0; q < 600; ++q) atualizar(um, {0, q == 0}, 1.0f / 60);
  std::println("parado: {} pontos, {} vidas", um.pontos, um.vidas);
  assert(um.pontos > 0);

  Jogo j;
  int q = 0, fase = 0;
  for (; !j.fim && q < 60 * 600; ++q) {
    float desvio = 18 * std::sin(q * 0.01f);           // bate em pontos diferentes da raquete
    float falta = j.x + desvio - j.raquete;
    atualizar(j, {std::clamp(falta / 4, -1.0f, 1.0f), j.presa}, 1.0f / 60);
    if (j.fase != fase) { fase = j.fase; std::println("fase {} vencida aos {} s", fase, q / 60); }
  }
  std::println("{} pontos, {} vidas, {}", j.pontos, j.vidas, j.vidas ? "venceu" : "perdeu");
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
parado: 10 pontos, 2 vidas
fase 1 vencida aos 88 s
fase 2 vencida aos 186 s
660 pontos, 3 vidas, venceu
```

> [!atencao] Velocidade e espessura
>
> A 170 pontos por segundo a bola anda menos de 3 pontos por quadro, bem menos que os 12 do tijolo. Se você triplicar a rapidez e deixar o `dt` crescer, ela começa a atravessar. Por isso o teto do `dt` aqui é 0,03.
