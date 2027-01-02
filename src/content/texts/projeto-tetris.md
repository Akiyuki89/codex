> [!definicao]
>
> Em **Tetris**, peças de quatro quadradinhos caem em um poço. Você as move e gira para completar **linhas**, que desaparecem. Quando as peças chegam ao topo, acabou. O jogo foi criado por Alexey Pajitnov em 1984, e o nome é marca registrada: para estudar, tudo bem; para publicar, crie nome e cara próprios.

> [!analogia] O porta-malas da viagem
>
> Antes de empurrar uma mala, você **testa com os olhos**: cabe ali? Se cabe, entra. Se não, gira a mala e testa de novo, e enquanto isso nada mudou no carro. Só quando ela assenta é que passa a fazer parte da pilha. O Tetris faz esse teste para cada tecla.

```animacao
porta-malas-da-viagem-cpp
```

## A ideia que simplifica tudo

Mover para o lado, descer e girar são um problema só: **faça uma cópia, mude a cópia, pergunte se cabe**. Coube, a cópia vira a peça. Para girar um quarto de volta em torno do centro, cada quadradinho (x, y) vai para **(-y, x)**. O que está um à direita, (1, 0), vai para (0, 1): embaixo. O de baixo, (0, 1), vai para (-1, 0): à esquerda. É o giro do relógio, e serve para as sete peças.

## A regra

```cpp tetris.h
#pragma once
#include <algorithm>
#include <array>
#include <random>
#include <string>
#include <vector>

constexpr int COL = 10, LIN = 20;
struct P { int x, y; };
using Forma = std::array<P, 4>;

constexpr std::array<Forma, 7> FORMAS{{
    {{{-1, 0}, {0, 0}, {1, 0}, {2, 0}}},     // I
    {{{0, 0}, {1, 0}, {0, 1}, {1, 1}}},      // O
    {{{-1, 0}, {0, 0}, {1, 0}, {0, -1}}},    // T
    {{{-1, 0}, {0, 0}, {0, -1}, {1, -1}}},   // S
    {{{-1, -1}, {0, -1}, {0, 0}, {1, 0}}},   // Z
    {{{-1, -1}, {-1, 0}, {0, 0}, {1, 0}}},   // J
    {{{-1, 0}, {0, 0}, {1, 0}, {1, -1}}}}};  // L

struct Peca { int tipo = 0; Forma q = FORMAS[0]; int x = 4, y = 1; };
struct Entrada { int lado = 0; bool girar = false, descer = false, soltar = false; };

struct Jogo {
  std::vector<std::string> poco{LIN, std::string(COL, '.')};
  std::vector<int> sacola;
  Peca atual;
  float relogio = 0;
  int linhas = 0, pontos = 0;
  bool fim = false;
  std::mt19937 sorte;
  explicit Jogo(unsigned semente);
  int nivel() const { return 1 + linhas / 10; }
};
inline bool cabe(const Jogo& j, const Peca& p) {
  return std::ranges::all_of(p.q, [&](P c) {
    int x = p.x + c.x, y = p.y + c.y;
    return x >= 0 && x < COL && y < LIN && (y < 0 || j.poco[y][x] == '.');
  });
}
inline bool tentar(Jogo& j, Peca nova) {          // a cópia é o parâmetro
  if (!cabe(j, nova)) return false;
  j.atual = nova;
  return true;
}
inline void proxima(Jogo& j) {
  if (j.sacola.empty()) {
    j.sacola = {0, 1, 2, 3, 4, 5, 6};
    std::ranges::shuffle(j.sacola, j.sorte);
  }
  int t = j.sacola.back();
  j.sacola.pop_back();
  j.atual = {t, FORMAS[t]};
  if (!cabe(j, j.atual)) j.fim = true;            // nasceu sem espaço
}
inline Jogo::Jogo(unsigned semente) : sorte(semente) { proxima(*this); }
inline void girar(Jogo& j) {
  if (j.atual.tipo == 1) return;                  // o quadrado não gira
  Peca n = j.atual;
  for (P& c : n.q) c = {-c.y, c.x};
  for (int empurra : {0, 1, -1, 2, -2}) {         // perto da parede, tenta mais para o lado
    Peca t = n;
    t.x += empurra;
    if (tentar(j, t)) return;
  }
}
inline void pousar(Jogo& j) {
  for (P c : j.atual.q)
    if (j.atual.y + c.y >= 0) j.poco[j.atual.y + c.y][j.atual.x + c.x] = char('1' + j.atual.tipo);
  int cheias = int(std::erase_if(j.poco, [](const std::string& l) { return !l.contains('.'); }));
  j.poco.insert(j.poco.begin(), cheias, std::string(COL, '.'));
  j.pontos += std::array{0, 100, 300, 500, 800}[cheias] * j.nivel();
  j.linhas += cheias;
  proxima(j);
}
inline bool descer(Jogo& j) {
  Peca n = j.atual;
  ++n.y;
  if (tentar(j, n)) return true;
  pousar(j);
  return false;
}
inline void atualizar(Jogo& j, const Entrada& e, float dt) {
  if (j.fim) return;
  if (e.lado) { Peca n = j.atual; n.x += e.lado; tentar(j, n); }
  if (e.girar) girar(j);
  if (e.soltar) { while (descer(j)) {} j.relogio = 0; return; }
  j.relogio += e.descer ? dt * 12 : dt;
  float passo = std::max(0.08f, 0.8f - 0.07f * float(j.nivel() - 1));
  while (j.relogio >= passo && !j.fim) { j.relogio -= passo; descer(j); }
}
```

Quatro linhas juntas valem 800, e não 400: é o que faz alguém arriscar um buraco na lateral à espera da peça comprida. Para ela não demorar 30 rodadas, o sorteio usa uma **sacola**: embaralha as sete e entrega uma por uma.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "tetris.h"

constexpr int T = 12;
void quadro(int x, int y, Color c) { DrawRectangle(x * T + 1, y * T + 1, T - 2, T - 2, c); }

int main() {
  InitWindow(COL * T + 72, LIN * T, "Blocos");
  SetTargetFPS(60);
  const std::array cores{SKYBLUE, YELLOW, PURPLE, GREEN, RED, BLUE, ORANGE};
  Jogo j(3);
  while (!WindowShouldClose()) {
    atualizar(j, {IsKeyPressed(KEY_RIGHT) - IsKeyPressed(KEY_LEFT), IsKeyPressed(KEY_UP),
                  IsKeyDown(KEY_DOWN), IsKeyPressed(KEY_SPACE)}, GetFrameTime());
    Peca sombra = j.atual;                        // onde a peça vai cair
    while (cabe(j, sombra)) ++sombra.y;
    --sombra.y;
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(COL * T, 0, 2, LIN * T, WHITE);
    for (int y = 0; y < LIN; ++y)
      for (int x = 0; x < COL; ++x)
        if (char c = j.poco[y][x]; c != '.') quadro(x, y, cores[c - '1']);
    for (P c : sombra.q) quadro(sombra.x + c.x, sombra.y + c.y, DARKGRAY);
    for (P c : j.atual.q) quadro(j.atual.x + c.x, j.atual.y + c.y, cores[j.atual.tipo]);
    DrawText(TextFormat("%i", j.pontos), COL * T + 8, 8, 20, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

Algumas peças depois, com a sombra mostrando onde a atual vai pousar:

```text saída
                    -......
                    -.+-=-=
      ========      -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
                    -
      ::::::::      -
            ====    -
  ::      --  ==  ==-
```

## O teste

Um poço quase cheio, com um buraco na coluna 9, e uma peça comprida em pé:

```cpp teste.cpp
#include <cassert>
#include <print>
#include "tetris.h"

int main() {
  Jogo j(1);
  for (int y = 16; y < 20; ++y) j.poco[y] = "111111111.";
  j.atual = {0, FORMAS[0]};
  atualizar(j, {.girar = true}, 0);
  for (int i = 0; i < 9; ++i) atualizar(j, {.lado = 1}, 0);      // empurra além da parede
  atualizar(j, {.soltar = true}, 0);
  std::println("{} linhas, {} pontos, fundo: {}", j.linhas, j.pontos, j.poco[19]);
  assert(j.linhas == 4 && j.pontos == 800);
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
4 linhas, 800 pontos, fundo: ..........
```

> [!atencao] Ela pousa cedo demais
>
> Aqui a peça gruda assim que não consegue descer. Os jogos comerciais dão cerca de meio segundo de folga para um último ajuste. Some um contador que só corre enquanto ela está apoiada e zere-o quando ela se mover.
