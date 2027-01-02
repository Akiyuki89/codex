> [!definicao]
>
> Em **Snake** você guia uma cobra que não para de andar. Cada bateria comida a deixa mais comprida, e bater na parede ou no próprio corpo encerra a partida. Na nossa versão, o Faísca puxa um trenzinho de baterias.

> [!analogia] A fila da merenda
>
> A fila anda quando alguém **entra na frente** e alguém **sai atrás**. De longe parece que a fila inteira se mexeu, mas quem estava no meio nem saiu do lugar. A cobrinha é isso: uma casa nova na cabeça, uma casa a menos no rabo.

```animacao
fila-da-merenda-cpp
```

## Por que ela é diferente do Pong

No Pong a bola anda um pouquinho por quadro e tem posição com vírgula. Aqui tudo mora em **casas** de uma grade, e bater é ver se duas casas são iguais.

A tela continua a 60 quadros por segundo, mas a cobra só anda quando o **relógio dela** completa um passo, no começo a cada 0,15 segundo. Esse "tique" separado do desenho aparece em todo jogo de grade.

## A regra

O corpo é um [deque](/conceitos/deque-e-list-em-cpp), a fila que aceita entrar e sair pelas duas pontas.

```cpp cobra.h
#pragma once
#include <algorithm>
#include <deque>
#include <random>
#include <vector>

constexpr int COLUNAS = 20, LINHAS = 11;

struct Casa {
  int x, y;
  bool operator==(const Casa&) const = default;
};

struct Jogo {
  std::deque<Casa> corpo{{5, 5}, {4, 5}, {3, 5}};     // a cabeça é a primeira
  Casa direcao{1, 0};
  std::deque<Casa> pedidos;                           // curvas que a pessoa já apertou
  Casa bateria{9, 5};
  float relogio = 0;
  int pontos = 0;
  bool fim = false;
  std::mt19937 sorte{2027};

  bool ocupada(Casa c) const { return std::ranges::contains(corpo, c); }
  float intervalo() const { return std::max(0.06f, 0.15f - pontos * 0.005f); }
};

inline void virar(Jogo& j, Casa nova) {
  Casa ultima = j.pedidos.empty() ? j.direcao : j.pedidos.back();
  bool mesmoEixo = (nova.x == 0) == (ultima.x == 0);    // igual ou meia-volta: ignora
  if (!mesmoEixo && j.pedidos.size() < 2) j.pedidos.push_back(nova);
}

inline void sortearBateria(Jogo& j) {
  std::vector<Casa> livres;
  for (int y = 0; y < LINHAS; ++y)
    for (int x = 0; x < COLUNAS; ++x)
      if (!j.ocupada({x, y})) livres.push_back({x, y});
  if (livres.empty()) { j.fim = true; return; }        // encheu a tela: venceu!
  j.bateria = livres[std::uniform_int_distribution<std::size_t>(0, livres.size() - 1)(j.sorte)];
}

inline void passo(Jogo& j) {
  if (!j.pedidos.empty()) { j.direcao = j.pedidos.front(); j.pedidos.pop_front(); }
  Casa nova{j.corpo.front().x + j.direcao.x, j.corpo.front().y + j.direcao.y};
  bool comeu = nova == j.bateria;
  if (!comeu) j.corpo.pop_back();                      // o rabo anda; se comeu, fica
  bool fora = nova.x < 0 || nova.y < 0 || nova.x >= COLUNAS || nova.y >= LINHAS;
  if (fora || j.ocupada(nova)) { j.fim = true; return; }
  j.corpo.push_front(nova);
  if (comeu) { ++j.pontos; sortearBateria(j); }
}

inline void atualizar(Jogo& j, float dt) {
  if (j.fim) return;
  j.relogio += dt;
  while (j.relogio >= j.intervalo() && !j.fim) {
    j.relogio -= j.intervalo();
    passo(j);
  }
}
```

**A curva perdida.** Entre dois passos cabem nove quadros. Quem aperta "cima, esquerda" depressa faz as duas coisas no mesmo intervalo. Com uma variável só, a segunda apaga a primeira. A fila de pedidos guarda até duas.

**A meia-volta.** Andando para a direita, apertar esquerda faria a cabeça entrar no pescoço. `virar` recusa, e compara com o **último pedido**, não com a direção atual.

**O rabo que sai.** A casa de trás é liberada **antes** de conferir a batida. Assim a cobra pode andar em círculo fechado, encostada no próprio rabo.

**O sorteio teimoso.** Sortear qualquer casa e repetir enquanto estiver ocupada funciona no começo e trava o jogo quando a tela está quase cheia. Aqui o sorteio é feito só entre as livres.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "cobra.h"

constexpr int LADO = 16;

void casa(Casa c, int folga, Color cor) {
  DrawRectangle(c.x * LADO + folga, c.y * LADO + folga, LADO - 2 * folga, LADO - 2 * folga, cor);
}

int main() {
  InitWindow(COLUNAS * LADO, LINHAS * LADO, "Cobrinha");
  SetTargetFPS(60);
  Jogo j;
  while (!WindowShouldClose()) {
    if (IsKeyPressed(KEY_UP)) virar(j, {0, -1});
    if (IsKeyPressed(KEY_DOWN)) virar(j, {0, 1});
    if (IsKeyPressed(KEY_LEFT)) virar(j, {-1, 0});
    if (IsKeyPressed(KEY_RIGHT)) virar(j, {1, 0});
    if (j.fim && IsKeyPressed(KEY_ENTER)) { j = Jogo{}; j.sorte.seed(std::random_device{}()); }
    atualizar(j, GetFrameTime());

    BeginDrawing();
    ClearBackground(BLACK);
    casa(j.bateria, 4, GREEN);
    for (Casa c : j.corpo) casa(c, 1, c == j.corpo.front() ? YELLOW : GRAY);
    if (j.fim) DrawText(TextFormat("FIM: %i", j.pontos), 80, 65, 40, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

```bash
g++ -std=c++23 main.cpp -o cobrinha -lraylib && ./cobrinha
```

Uma bateria comida e uma curva para cima. A foto é só do pedaço da tela em que algo acontece:

```text saída
            -==-
            -==-
            -==-
            -==-
            -==-
            -==-

                                     ::
                                     ::
```

## O teste

Cada letra é um passo: C, B, E e D para cima, baixo, esquerda e direita, e ponto para seguir reto.

```cpp teste.cpp
#include <cassert>
#include <print>
#include <string>
#include <string_view>
#include "cobra.h"

void jogar(Jogo& j, std::string_view gravado) {
  for (char c : gravado) {
    if (c == 'C' || c == 'B') virar(j, {0, c == 'B' ? 1 : -1});
    if (c == 'E' || c == 'D') virar(j, {c == 'D' ? 1 : -1, 0});
    if (!j.fim) passo(j);
  }
}

int main() {
  Jogo j;
  jogar(j, "....CCEE");
  std::vector<std::string> tela(LINHAS, std::string(COLUNAS, '.'));
  for (Casa c : j.corpo) tela[c.y][c.x] = 'o';
  tela[j.corpo.front().y][j.corpo.front().x] = 'F';
  tela[j.bateria.y][j.bateria.x] = '+';
  for (auto& l : tela) std::println("{}", l);
  std::println("pontos {}, tamanho {}", j.pontos, j.corpo.size());
  Jogo volta;
  jogar(volta, "E..");
  assert(!volta.fim && volta.corpo.front().x == 8);      // a meia-volta foi recusada
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
....................
....................
....................
.......Foo..........
.........o..........
....................
....................
....................
.................+..
....................
....................
pontos 1, tamanho 4
```

> [!atencao] O gerador dentro do jogo
>
> O `mt19937` mora em `Jogo`, com uma semente fixa no teste e uma de verdade na partida nova. Com um `rand()` solto, cada execução do teste sortearia outra bateria e nenhum resultado poderia ser conferido.
