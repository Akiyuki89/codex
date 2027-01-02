> [!definicao]
>
> Nesta prática você junta o módulo em **um guarda**: um aspirador que faz a ronda, enxerga com limites, desconfia, persegue pelo caminho certo, procura e volta ao trabalho. São três arquivos: o mundo, o guarda e a janela.

> [!analogia] O segurança do shopping
>
> Ele faz a **ronda**: entrada, praça, garagem. Viu alguém correndo, **presta atenção** antes de sair atrás. Correu, e a pessoa virou a esquina: ele vai **até a esquina**, porque é o que sabe. Olha para os lados. Nada? **Retoma a ronda** de onde parou. Nenhum desses passos é genial. Juntos, parecem uma pessoa trabalhando.

```animacao
seguranca-do-shopping-cpp
```

## O mundo: parede, linha livre e caminho

O caminho usa a ideia do [campo de fluxo](/conceitos/campos-de-fluxo-para-multidoes): espalha a partir do destino e diz qual é a próxima casa.

```cpp mundo.h
#pragma once
#include <cmath>
#include <queue>
#include <string>
#include <vector>

struct V2 { float x = 0, y = 0; };
inline const std::vector<std::string> MAPA{
    "####################", "#........#.........#", "#........#.........#", "#...##.......###...#",
    "#...##.......###...#", "#........#.........#", "#........#.........#", "####################"};

inline float distancia(V2 a, V2 b) { return std::hypot(b.x - a.x, b.y - a.y); }
inline bool parede(V2 p) { return MAPA[int(p.y)][int(p.x)] == '#'; }
inline bool linhaLivre(V2 a, V2 b) {
  const int n = int(distancia(a, b) * 8) + 1;
  for (int i = 0; i <= n; ++i)
    if (parede({a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n})) return false;
  return true;
}
// O centro da próxima casa, no caminho mais curto até o destino.
inline V2 proximaCasa(V2 de, V2 para) {
  const int C = int(MAPA[0].size()), inicio = int(de.y) * C + int(de.x), fim = int(para.y) * C + int(para.x);
  if (inicio == fim) return para;
  std::vector<bool> visto(MAPA.size() * C);
  std::queue<int> fila{{fim}};
  while (!fila.empty()) {
    int k = fila.front();
    fila.pop();
    for (int v : {k - 1, k + 1, k - C, k + C}) {                   // a borda do mapa é toda parede
      if (v == inicio) return {k % C + 0.5f, k / C + 0.5f};
      if (MAPA[v / C][v % C] == '#' || visto[v]) continue;
      visto[v] = true;
      fila.push(v);
    }
  }
  return de;
}
```

## O guarda: três estados, alerta e memória

```cpp guarda.h
#pragma once
#include <algorithm>
#include "mundo.h"

enum class Estado { Patrulhar, Perseguir, Procurar };

struct Guarda {
  V2 pos{2.5f, 1.5f}, olhar{1, 0}, ultimo{};
  Estado estado = Estado::Patrulhar;
  float alerta = 0, espera = 0;
  std::size_t ponto = 0;
  std::vector<V2> ronda{{7.5f, 1.5f}, {7.5f, 6.5f}, {1.5f, 6.5f}, {1.5f, 1.5f}};
  V2 meta = pos;                                                   // o centro da casa para onde anda
  bool ve(V2 alvo) const {
    float d = distancia(pos, alvo);
    if (d > 7) return false;
    if (d < 0.8f) return true;
    float escalar = (olhar.x * (alvo.x - pos.x) + olhar.y * (alvo.y - pos.y)) / d;
    return escalar > 0.7f && linhaLivre(pos, alvo);
  }
  void passo(V2 alvo, float dt) {
    const bool viu = ve(alvo);
    if (viu) ultimo = alvo;
    alerta = std::clamp(alerta + (viu ? 3 / std::max(1.0f, distancia(pos, alvo)) : -0.3f) * dt, 0.0f, 1.0f);
    switch (estado) {
      case Estado::Patrulhar:
        if (alerta >= 1) estado = Estado::Perseguir;
        else if (andar(ronda[ponto], viu ? 0 : 2, dt)) ponto = (ponto + 1) % ronda.size();   // viu algo: para e olha
        break;
      case Estado::Perseguir:
        if (andar(ultimo, 3.5f, dt) && !viu) estado = Estado::Procurar, espera = 2;
        break;
      case Estado::Procurar:                                       // gira no lugar, olhando em volta
        olhar = {olhar.x * std::cos(3 * dt) - olhar.y * std::sin(3 * dt), olhar.x * std::sin(3 * dt) + olhar.y * std::cos(3 * dt)};
        if (viu) estado = Estado::Perseguir;
        else if ((espera -= dt) <= 0) estado = Estado::Patrulhar;
        break;
    }
  }
 private:
  bool andar(V2 destino, float rapidez, float dt) {                // verdadeiro quando chegou
    if (distancia(pos, destino) < 0.1f) return true;
    if (distancia(pos, meta) < 0.01f) meta = proximaCasa(pos, destino);   // só escolhe de novo ao chegar no centro
    const float d = distancia(pos, meta), passo = std::min(d, rapidez * dt);
    if (passo <= 0) return false;
    olhar = {(meta.x - pos.x) / d, (meta.y - pos.y) / d};
    pos = {pos.x + olhar.x * passo, pos.y + olhar.y * passo};
    return false;
  }
};
```

## Testar sem janela

O Faísca segue um roteiro: fica à vista, corre pela passagem do meio, dá a volta na parede da direita e se esconde embaixo dela.

```cpp teste.cpp
#include <print>
#include "guarda.h"

int main() {
  constexpr const char* NOME[] = {"patrulhar", "perseguir", "procurar"};
  Guarda g;
  Estado antes{};
  const std::vector<V2> roteiro{{11.5f, 3.5f}, {11.5f, 1.5f}, {17.5f, 1.5f}, {17.5f, 5.5f}, {11.5f, 5.5f}};
  V2 f{7.5f, 3.5f};
  std::size_t alvo = 0;
  for (int q = 0; q < 60 * 25; ++q) {
    if (q > 150 && alvo < roteiro.size()) {                         // foge a 5 casas por segundo
      float d = distancia(f, roteiro[alvo]), p = std::min(d, 5 / 60.0f);
      if (d < 0.01f) ++alvo;
      else f = {f.x + (roteiro[alvo].x - f.x) * p / d, f.y + (roteiro[alvo].y - f.y) * p / d};
    }
    g.passo(f, 1 / 60.0f);
    if (g.estado != antes)
      std::println("{:>4.1f} s {} -> {} em ({:.1f}, {:.1f}); Faísca em ({:.1f}, {:.1f})", q / 60.0f, NOME[int(antes)],
                   NOME[int(g.estado)], g.pos.x, g.pos.y, f.x, f.y);
    antes = g.estado;
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
 1.8 s patrulhar -> perseguir em (2.5, 1.5); Faísca em (7.5, 3.5)
 6.9 s perseguir -> procurar em (16.2, 1.5); Faísca em (11.8, 5.5)
 8.9 s procurar -> patrulhar em (16.2, 1.5); Faísca em (11.5, 5.5)
12.6 s patrulhar -> perseguir em (12.5, 2.5); Faísca em (11.5, 5.5)
```

O guarda desconfiou por 1,8 segundo antes de correr. Parou **onde viu** o Faísca pela última vez, olhou em volta e desistiu. Na volta para a ronda, passou por cima do esconderijo e o encontrou.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "guarda.h"

int main() {
  InitWindow(320, 128, "Guarda"), SetTargetFPS(60);
  Guarda g; V2 f{7.5f, 3.5f};
  auto tela = [](V2 p) { return Vector2{p.x * 16, p.y * 16}; };
  while (!WindowShouldClose()) {
    const float dt = GetFrameTime();
    V2 n{f.x + (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)) * 4 * dt, f.y + (IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP)) * 4 * dt};
    if (!parede(n)) f = n;
    g.passo(f, dt);
    BeginDrawing();
    ClearBackground(BLACK);
    for (int l = 0; l < 8; ++l)
      for (int c = 0; c < 20; ++c) if (MAPA[l][c] == '#') DrawRectangle(c * 16, l * 16, 16, 16, DARKGRAY);
    for (float a : {-0.8f, 0.8f}) {
      V2 b{g.olhar.x * std::cos(a) - g.olhar.y * std::sin(a), g.olhar.x * std::sin(a) + g.olhar.y * std::cos(a)};
      DrawLineEx(tela(g.pos), tela({g.pos.x + b.x * 3, g.pos.y + b.y * 3}), 2, GRAY);
    }
    DrawCircleV(tela(g.pos), 7, g.estado == Estado::Perseguir ? RED : LIGHTGRAY);
    DrawRectangle(int(g.pos.x * 16) - 10, int(g.pos.y * 16) - 14, int(20 * g.alerta), 3, ORANGE);
    DrawRectangleV(tela({f.x - 0.35f, f.y - 0.35f}), {11, 11}, YELLOW);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
------------------------------------------------------------
---................:.......---...........................---
---           ..:..        ---                           ---
---           :-:          ---                           ---
---         ..:-::        :-..         .........         ---
---         ------.      :*+           ---------         ---
---         ------  ..                 ---------         ---
---         ......         ...         .........         ---
---                        ---                           ---
---                        ---                           ---
---........................---...........................---
------------------------------------------------------------
```

> [!atencao] Mudar de rumo no meio da casa
>
> Se o guarda escolhe a próxima casa a cada quadro, ele vira assim que cruza a divisa, corta a quina e acaba **dentro da parede**, de onde não há caminho. Por isso `meta` só muda quando ele chega ao centro.
