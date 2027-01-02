> [!definicao]
>
> Um jogo no estilo **Flappy** tem um botão só. Cada aperto dá um empurrão para cima, e a gravidade puxa o resto do tempo. O desafio é passar pelos vãos entre os canos. Na nossa versão, o Faísca ganhou uma hélice e foge pelos tubos dos aspiradores.

> [!analogia] A esteira da academia
>
> Quem corre na esteira **não sai do lugar**. O chão é que passa por baixo. Se você pintasse árvores na esteira, pareceria que a pessoa atravessa um bosque. Aqui o herói fica parado no x, e o cenário corre para trás.

```animacao
esteira-da-academia-cpp
```

## O plano

| Parte | Regra |
| --- | --- |
| Herói | x fixo; só o y muda |
| Canos | Um par a cada 1,4 s, com o vão em altura sorteada |
| Ponto | Quando o cano fica para trás do herói |
| Fim | Encostou em cano, teto ou chão |

O truque da esteira economiza a câmera, e o mundo nunca acaba. Quem nasce à direita e some à esquerda é uma **fila**: entra por uma ponta, sai pela outra.

## A regra

```cpp voo.h
#pragma once
#include <deque>
#include <random>

constexpr float LARG = 288, ALT = 200, CHAO = 190;
constexpr float HEROI_X = 60, LADO = 14, CANO_L = 30, VAO = 62;
constexpr float GRAVIDADE = 620, EMPURRAO = -205, CORRIDA = 90, INTERVALO = 1.4f;

struct Cano { float x, vao; bool contou = false; };      // vao: o meio da abertura

struct Jogo {
  float y = 90, vy = 0;
  std::deque<Cano> canos;
  float proximo = 0.5f;                                  // segundos até nascer um cano
  int pontos = 0;
  bool comecou = false, fim = false;
  std::mt19937 sorte;
  explicit Jogo(unsigned semente) : sorte(semente) {}
};

inline bool bateu(const Jogo& j, const Cano& c) {
  bool noX = HEROI_X + LADO > c.x && HEROI_X < c.x + CANO_L;
  bool noVao = j.y > c.vao - VAO / 2 && j.y + LADO < c.vao + VAO / 2;
  return noX && !noVao;
}

inline void atualizar(Jogo& j, bool apertou, float dt) {
  if (j.fim) return;
  if (!j.comecou) { if (!apertou) return; j.comecou = true; }   // espera o primeiro toque
  if (apertou) j.vy = EMPURRAO;
  j.vy += GRAVIDADE * dt;
  j.y += j.vy * dt;

  j.proximo -= dt;
  if (j.proximo <= 0) {
    j.proximo += INTERVALO;
    std::uniform_real_distribution<float> altura(50, CHAO - 50);
    j.canos.push_back({LARG, altura(j.sorte)});
  }
  for (Cano& c : j.canos) {
    c.x -= CORRIDA * dt;
    if (!c.contou && c.x + CANO_L < HEROI_X) { c.contou = true; ++j.pontos; }
    if (bateu(j, c)) j.fim = true;
  }
  if (!j.canos.empty() && j.canos.front().x < -CANO_L) j.canos.pop_front();
  if (j.y < 0 || j.y + LADO > CHAO) j.fim = true;
}
```

Repare em `apertou`: o empurrão **troca** a velocidade, não soma. Somando, dois toques rápidos lançariam o robô para fora da tela. Trocando, todo toque dá o mesmo pulinho, e a mão da pessoa aprende o ritmo.

`contou` existe para o cano valer um ponto só. Sem ele, cada quadro depois da passagem somaria mais um.

## A janela que grava

Este `main` tem uma novidade: anota **em que quadro** a pessoa apertou e guarda tudo em um arquivo no fim. A semente do sorteio vai na primeira linha.

```cpp main.cpp
#include <raylib.h>
#include <algorithm>
#include <fstream>
#include <vector>
#include "voo.h"

void desenhar(const Jogo& j) {
  BeginDrawing();
  ClearBackground(BLACK);
  for (const Cano& c : j.canos) {
    float cima = c.vao - VAO / 2, baixo = c.vao + VAO / 2;
    DrawRectangleRec({c.x, 0, CANO_L, cima}, GREEN);
    DrawRectangleRec({c.x, baixo, CANO_L, CHAO - baixo}, GREEN);
  }
  DrawRectangle(0, CHAO, LARG, ALT - CHAO, BROWN);
  DrawRectanglePro({HEROI_X + LADO / 2, j.y + LADO / 2, LADO, LADO}, {LADO / 2, LADO / 2},
                   std::clamp(j.vy * 0.15f, -25.0f, 60.0f), YELLOW);        // inclina com a queda
  DrawText(TextFormat("%i", j.pontos), 10, 8, 30, WHITE);
  if (j.fim) DrawText("FIM", 110, 70, 50, RED);
  EndDrawing();
}

int main() {
  InitWindow(LARG, ALT, "Voo do Faísca");
  SetTargetFPS(60);
  const unsigned semente = 11;
  Jogo j(semente);
  std::vector<int> apertos;
  for (int quadro = 0; !WindowShouldClose(); ++quadro) {
    bool apertou = IsKeyPressed(KEY_SPACE);
    if (apertou) apertos.push_back(quadro);
    atualizar(j, apertou, 1.0f / 60);                    // passo fixo: veja abaixo
    desenhar(j);
  }
  std::ofstream f("partida.txt");
  f << semente << '\n';
  for (int q : apertos) f << q << ' ';
  CloseWindow();
}
```

```bash
g++ -std=c++23 main.cpp -o voo -lraylib && ./voo
```

Uma partida com dois canos vencidos:

```text saída
                  .+++++++.                       =++++++=
  .--+.           .+++++++.                       =++++++=
  :=-*:            -------                        =++++++=
  ++--                                            =++++++=
                 .                                =++++++=
              .#%%-                               =++++++=
               +#+-                               =++++++=
                                                  =++++++=
                                                  =++++++=
                                                  -======-
                   -------
                  .+++++++.
                  .+++++++.
                  .+++++++.
                  .+++++++.
                  .+++++++.
                  .+++++++.
                  .+++++++.                       .::::::.
                  .+++++++.                       =++++++=
                  .+++++++.                       =++++++=
                  .+++++++.                       =++++++=
                  .+++++++.                       =++++++=
                  .+++++++.                       =++++++=
..................:+++++++:.......................=++++++=..............
========================================================================
```

## Repetir a partida

O replay lê o arquivo e joga de novo, sem janela:

```cpp replay.cpp
#include <cassert>
#include <fstream>
#include <print>
#include <set>
#include "voo.h"

Jogo repetir(const char* arquivo, int quadros) {
  std::ifstream f(arquivo);
  unsigned semente;
  f >> semente;
  std::set<int> apertos;
  for (int q; f >> q;) apertos.insert(q);
  Jogo j(semente);
  for (int q = 0; q < quadros; ++q) atualizar(j, apertos.contains(q), 1.0f / 60);
  return j;
}

int main() {
  Jogo a = repetir("partida.txt", 360), b = repetir("partida.txt", 360);
  std::println("pontos {}, altura {:.3f}, próximo cano em {:.3f} s", a.pontos, a.y, a.proximo);
  assert(a.y == b.y && a.pontos == b.pontos);            // idênticas, até a última casa
  Jogo solta = repetir("partida.txt", 2000);             // ninguém aperta mais nada
  std::println("depois de largar: fim={}, pontos {}", solta.fim, solta.pontos);
  assert(solta.fim);
}
```

```bash
g++ -std=c++23 replay.cpp -o replay && ./replay
```

```text saída
pontos 2, altura 39.855, próximo cano em 0.433 s
depois de largar: fim=true, pontos 3
```

Uma linha de números guarda a partida inteira. Jogos usam isso para mostrar o melhor momento, caçar defeitos e conferir recordes. Para funcionar, três coisas precisam ser iguais: a **semente**, os **quadros dos apertos** e o **tamanho do passo**. Por isso o `main` usa 1/60 fixo, e não `GetFrameTime()`, que varia um pouquinho a cada quadro. O assunto continua em [Passo de tempo fixo e variável](/conceitos/passo-de-tempo-fixo-e-variavel).

> [!nao] Dificuldade no papel
>
> São quatro botões de ajuste: `VAO`, `INTERVALO`, `CORRIDA` e `GRAVIDADE`. Mude um de cada vez e jogue dez partidas. Um vão que diminui dois pontos a cada cinco canos já faz uma curva boa.

> [!atencao] Sorteio impossível
>
> Se um cano pode vir bem no alto e o seguinte bem embaixo, às vezes não há tempo de descer, e a culpa não é de quem joga. Limite a diferença entre dois vãos vizinhos ou confira com um robô, como no teste do [quebra-tijolos](/conceitos/projeto-breakout-o-quebra-tijolos).
