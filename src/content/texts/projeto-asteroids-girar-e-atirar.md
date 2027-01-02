> [!definicao]
>
> Em **Asteroids** você pilota uma nave no espaço: gira para os dois lados, acelera para onde o bico aponta e atira. Pedras flutuam pela tela e se partem quando atingidas. É o primeiro projeto em que as coisas andam em **qualquer direção**.

> [!analogia] O carrinho no piso encerado
>
> Empurre um carrinho de bebê em um piso encerado e solte. Ele **continua indo**. Virar o bico para a esquerda não muda o caminho dele: é preciso empurrar de novo, no novo rumo. A nave é assim. Para onde ela aponta e para onde ela vai são duas coisas.

```animacao
carrinho-no-piso-encerado-cpp
```

## Ângulo vira direção

Com o ângulo `a`, a direção é o par (cos a, sen a). Experimente: com 0, dá (1, 0), para a direita. Com 90 graus, dá (0, 1), que na tela é para **baixo**, porque o y cresce para baixo. Um tiro a 200 pontos por segundo tem velocidade (200 × cos a, 200 × sen a). Os detalhes estão em [Ângulos, radianos, seno e cosseno](/conceitos/angulos-radianos-seno-e-cosseno-em-jogos).

## A regra

```cpp espaco.h
#pragma once
#include <cmath>
#include <numbers>
#include <vector>

constexpr float LARG = 320, ALT = 200;

struct V { float x = 0, y = 0; };
inline V direcao(float a) { return {std::cos(a), std::sin(a)}; }

struct Coisa {                       // serve para pedra e para tiro
  V pos, vel;
  float raio = 2;
  float vida = 1;                    // segundos, só para tiros
  bool morta = false;
};

struct Entrada { float girar = 0; bool acelerar = false, atirar = false; };

struct Jogo {
  V pos{LARG / 2, ALT / 2}, vel;
  float angulo = -std::numbers::pi_v<float> / 2;      // bico para cima
  float espera = 0;                                   // tempo até poder atirar de novo
  std::vector<Coisa> pedras{{{40, 40}, {25, 12}, 20}, {{280, 60}, {-18, 22}, 20}, {{60, 170}, {20, -15}, 20}};
  std::vector<Coisa> tiros;
  int pontos = 0;
  bool fim = false;
};

inline void andar(V& p, V v, float dt) {
  p.x = std::fmod(p.x + v.x * dt + LARG, LARG);       // saiu de um lado, entra do outro
  p.y = std::fmod(p.y + v.y * dt + ALT, ALT);
}

inline bool tocam(V a, float ra, V b, float rb) {
  float dx = a.x - b.x, dy = a.y - b.y;
  return dx * dx + dy * dy < (ra + rb) * (ra + rb);
}

inline void atualizar(Jogo& j, const Entrada& e, float dt) {
  if (j.fim) return;
  j.angulo += e.girar * 4 * dt;                       // 4 radianos por segundo
  V bico = direcao(j.angulo);
  if (e.acelerar) { j.vel.x += bico.x * 120 * dt; j.vel.y += bico.y * 120 * dt; }
  float atrito = std::exp(-0.4f * dt);                // perde embalo bem devagar
  j.vel = {j.vel.x * atrito, j.vel.y * atrito};
  andar(j.pos, j.vel, dt);

  j.espera -= dt;
  if (e.atirar && j.espera <= 0) {
    j.espera = 0.2f;
    j.tiros.push_back({{j.pos.x + bico.x * 10, j.pos.y + bico.y * 10},
                       {j.vel.x + bico.x * 200, j.vel.y + bico.y * 200}});
  }
  for (Coisa& t : j.tiros) { andar(t.pos, t.vel, dt); t.vida -= dt; }
  for (Coisa& p : j.pedras) andar(p.pos, p.vel, dt);

  std::vector<Coisa> filhas;
  for (Coisa& p : j.pedras) {
    for (Coisa& t : j.tiros) {
      if (p.morta || t.morta || !tocam(p.pos, p.raio, t.pos, t.raio)) continue;
      p.morta = t.morta = true;
      j.pontos += int(200 / p.raio);                  // pedra menor vale mais
      if (p.raio > 6)
        for (float lado : {-1.0f, 1.0f})              // as duas metades vão para lados opostos
          filhas.push_back({p.pos, {p.vel.x - lado * p.vel.y, p.vel.y + lado * p.vel.x}, p.raio / 2});
    }
    if (!p.morta && tocam(p.pos, p.raio, j.pos, 6)) j.fim = true;
  }
  std::erase_if(j.pedras, [](const Coisa& p) { return p.morta; });
  std::erase_if(j.tiros, [](const Coisa& t) { return t.morta || t.vida <= 0; });
  j.pedras.insert(j.pedras.end(), filhas.begin(), filhas.end());
}
```

**Por que marcar e apagar depois?** Tirar um item da lista enquanto se anda por ela muda o lugar dos outros, e acrescentar pode mudar a lista inteira de endereço. Os dois estragam o `for`. Marque com `morta`, guarde as `filhas` à parte e arrume tudo no fim. A função `erase_if` está em [Remover elementos](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp).

**Por que somar a velocidade da nave ao tiro?** Jogue uma bola para a frente de dentro de um trem: para quem está na estação, ela tem a velocidade do trem **mais** a do braço. Sem essa soma, uma nave veloz alcançaria os próprios tiros.

**E a volta pela borda?** `fmod` é o resto da divisão com vírgula. Com largura 320, o ponto 325 vira 5. O ponto -3 primeiro ganha 320, vira 317, e fica como está.

## A janela

```cpp main.cpp
#include <raylib.h>
#include <algorithm>
#include "espaco.h"

Vector2 ponta(const Jogo& j, float giro, float raio) {
  V d = direcao(j.angulo + giro);
  return {j.pos.x + d.x * raio, j.pos.y + d.y * raio};
}

int main() {
  InitWindow(LARG, ALT, "Faísca no espaço");
  SetTargetFPS(60);
  Jogo j;
  while (!WindowShouldClose()) {
    if (j.fim && IsKeyPressed(KEY_ENTER)) j = Jogo{};
    Entrada e{float(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)), IsKeyDown(KEY_UP), IsKeyDown(KEY_SPACE)};
    atualizar(j, e, std::min(GetFrameTime(), 0.05f));

    BeginDrawing();
    ClearBackground(BLACK);
    for (const Coisa& p : j.pedras) DrawPolyLinesEx({p.pos.x, p.pos.y}, 7, p.raio, 0, 3, LIGHTGRAY);
    for (const Coisa& t : j.tiros) DrawCircle(t.pos.x, t.pos.y, t.raio, WHITE);
    DrawTriangle(ponta(j, 0, 13), ponta(j, -2.5f, 10), ponta(j, 2.5f, 10), YELLOW);
    if (e.acelerar) DrawCircleV(ponta(j, 3.14f, 12), 3, ORANGE);
    DrawText(TextFormat("%i", j.pontos), 8, 4, 20, WHITE);
    if (j.fim) DrawText("FIM", 110, 70, 50, RED);
    EndDrawing();
  }
  CloseWindow();
}
```

```bash
g++ -std=c++23 main.cpp -o espaco -lraylib && ./espaco
```

A nave virou para a esquerda e para cima, acelerou e está atirando:

```text saída
  ::.::
   -+ +
    .:.

                 ++
             -:-.
            :-  =        :                              ::::
             .::            -*=:                      -:    -:
                             .+.                     .-      =.
                                                     .=.    .-
                                                       .-::::

                 .-:.
               --.  .--
               +      -:
               =:    .+
                .--:::

  .
  .
```

## O teste

```cpp teste.cpp
#include <cassert>
#include <print>
#include "espaco.h"

int main() {
  Jogo j;
  j.pedras = {{{160, 40}, {0, 0}, 20}};               // uma pedra parada, bem acima
  for (int q = 0; q < 30; ++q) atualizar(j, {0, false, q == 0}, 1.0f / 60);   // um tiro só
  std::println("um tiro: {} pedras, {} pontos, {} tiros", j.pedras.size(), j.pontos, j.tiros.size());
  assert(j.pedras.size() == 2);

  Jogo nave;
  nave.pedras.clear();
  for (int q = 0; q < 60; ++q) atualizar(nave, {0, true, false}, 1.0f / 60);  // motor por 1 s
  float comMotor = nave.vel.y;
  for (int q = 0; q < 60; ++q) atualizar(nave, {1, false, false}, 1.0f / 60); // só gira
  std::println("com motor {:.0f}, um segundo depois {:.0f}, para o lado {:.0f}", comMotor, nave.vel.y, std::abs(nave.vel.x));
  assert(nave.pos.y >= 0 && nave.pos.y < ALT);
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
um tiro: 2 pedras, 10 pontos, 0 tiros
com motor -99, um segundo depois -66, para o lado 0
```

Girar por um segundo não mudou o rumo: a velocidade para o lado continuou zero. É o carrinho no piso encerado.

> [!atencao] Nascer em cima do perigo
>
> Ao recomeçar ou passar de fase, uma pedra pode surgir onde a nave está. Sorteie de novo enquanto ela estiver a menos de 80 pontos, ou dê dois segundos de proteção, com a nave piscando.
