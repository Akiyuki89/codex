> [!definicao]
>
> **Arquitetura limpa** é organizar o programa em camadas em que as **regras** ficam no centro e não conhecem nada do que está em volta. Em um jogo, o centro sabe o que é bateria, aspirador e vitória. Teclado, tela, som e engine ficam do lado de fora, e dependem dele.

> [!analogia] O jogo de damas
>
> As regras de damas cabem em uma folha. Elas não dizem se as peças são de **plástico, madeira ou tampinha de garrafa**. Jogando por carta, com um amigo em outra cidade, as regras são as mesmas. Agora imagine regras escritas assim: "a peça de madeira clara, da marca tal, anda na diagonal". Perdeu a caixa, perdeu o jogo.

```animacao
jogo-de-damas-cpp
```

## O centro

```cpp regras.h
#pragma once
#include <vector>

struct Casa { int x, y; bool operator==(const Casa&) const = default; };
struct Entrada { int dx = 0, dy = 0; };                       // o que a pessoa quis, e não a tecla

enum class Situacao { Jogando, Venceu, Perdeu };

struct Partida {
  static constexpr int largura = 9, altura = 5;
  Casa faisca{0, 2}, aspirador{8, 2};
  std::vector<Casa> baterias{{3, 0}, {5, 4}};
  Situacao situacao = Situacao::Jogando;
  int turno = 0;
};

void avancar(Partida& p, Entrada e);                           // um passo do jogo
```

```cpp regras.cpp
#include "regras.h"
#include <algorithm>

void avancar(Partida& p, Entrada e) {
  if (p.situacao != Situacao::Jogando) return;
  ++p.turno;
  p.faisca.x = std::clamp(p.faisca.x + e.dx, 0, Partida::largura - 1);
  p.faisca.y = std::clamp(p.faisca.y + e.dy, 0, Partida::altura - 1);
  std::erase(p.baterias, p.faisca);
  if (p.baterias.empty()) { p.situacao = Situacao::Venceu; return; }

  if (p.turno % 2 == 0) {                                      // o aspirador é mais lento
    int dx = p.faisca.x - p.aspirador.x, dy = p.faisca.y - p.aspirador.y;
    if (dx != 0) p.aspirador.x += dx > 0 ? 1 : -1;
    else if (dy != 0) p.aspirador.y += dy > 0 ? 1 : -1;
  }
  if (p.aspirador == p.faisca) p.situacao = Situacao::Perdeu;
}
```

Procure nesses arquivos a palavra "tecla", "pixel", "raylib" ou "som". Não há. É o jogo inteiro em trinta linhas, e qualquer pessoa da equipe consegue lê-lo.

## Três mundos em volta

**Um teste.** Ele joga uma partida gravada e confere o fim:

```cpp teste.cpp
#include <print>
#include "regras.h"

int main() {
  Partida p;
  for (Entrada e : {Entrada{1, -1}, {1, -1}, {1, 0}, {1, 1}, {1, 1}, {0, 1}, {0, 1}}) avancar(p, e);
  std::println("venceu em {} turnos? {}", p.turno, p.situacao == Situacao::Venceu);

  Partida q;
  for (int i = 0; i < 40; ++i) avancar(q, {});
  std::println("parado, perdeu? {}", q.situacao == Situacao::Perdeu);
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp regras.cpp -o teste && ./teste
```

```text saída
venceu em 7 turnos? true
parado, perdeu? true
```

**O terminal.** O desenho é um texto:

```cpp terminal.cpp
#include <print>
#include <string>
#include "regras.h"

std::string desenhar(const Partida& p) {
  std::string s;
  for (int y = 0; y < Partida::altura; ++y) {
    for (int x = 0; x < Partida::largura; ++x) {
      Casa c{x, y};
      char letra = '.';
      for (auto b : p.baterias) if (b == c) letra = '+';
      if (c == p.aspirador) letra = 'A';
      if (c == p.faisca) letra = 'F';
      s += letra;
    }
    s += '\n';
  }
  return s;
}

int main() {
  Partida p;
  for (Entrada e : {Entrada{1, -1}, {1, -1}, {1, 0}, {1, 1}}) avancar(p, e);
  std::print("turno {}\n{}", p.turno, desenhar(p));
}
```

```bash
g++ -std=c++23 -Wall -Wextra terminal.cpp regras.cpp -o terminal && ./terminal
```

```text saída
turno 4
.........
....F....
......A..
.........
.....+...
```

**A raylib.** Só este arquivo a conhece:

```cpp janela.cpp
#include "raylib.h"
#include "regras.h"

Entrada lerTeclado() {
  return {int(IsKeyPressed(KEY_RIGHT)) - int(IsKeyPressed(KEY_LEFT)),
          int(IsKeyPressed(KEY_DOWN)) - int(IsKeyPressed(KEY_UP))};
}

int main() {
  const int lado = 40;
  InitWindow(Partida::largura * lado, Partida::altura * lado, "Faísca");
  SetTargetFPS(60);
  Partida p;
  while (!WindowShouldClose()) {
    if (Entrada e = lerTeclado(); e.dx || e.dy) avancar(p, e);
    BeginDrawing();
    ClearBackground(BLACK);
    for (auto b : p.baterias) DrawRectangle(b.x * lado + 12, b.y * lado + 8, 16, 24, YELLOW);
    DrawCircle(p.aspirador.x * lado + 20, p.aspirador.y * lado + 20, 16, RED);
    DrawRectangle(p.faisca.x * lado + 6, p.faisca.y * lado + 6, 28, 28, SKYBLUE);
    EndDrawing();
  }
  CloseWindow();
}
```

```bash
g++ -std=c++23 janela.cpp regras.cpp -o janela -lraylib && ./janela
```

Com a seta da direita apertada três vezes, a janela, em texto, fica assim:

```text saída
                    --
                   .%%.
                    --

                   ----                    .::.
                   ****                   .----.
                   ----                    .::.

                                --
                               .%%.
                                --
```

O quadrado é o Faísca, o círculo é o aspirador e os dois retângulos em pé são as baterias. Nenhuma linha de `regras.cpp` mudou entre os três mundos.

## As camadas

| Camada | Tem | Conhece |
| --- | --- | --- |
| Regras | Partida, dano, vitória | Nada |
| Casos de uso | "Começar fase", "salvar", "continuar" | Regras |
| Adaptadores | Teclado vira `Entrada`; `Partida` vira desenho | Os dois de cima |
| Ferramentas | raylib, arquivos, rede | |

É parente próxima da [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal), com nomes diferentes.

## E dentro de uma engine?

Na Unreal ou na Godot, a engine quer ser o centro: a física e a animação são dela. Não lute contra isso. Mantenha fora dela o que é **só seu** e vale teste: dano, economia, inventário, missões, receitas. Movimento e colisão podem morar na engine.

> [!atencao] Camada demais afoga o jogo
>
> Quatro camadas, interfaces e conversores para um Pong é carregar a caixa de ferramentas para trocar uma lâmpada. Guarde a única separação que quase sempre compensa: **as regras não chamam a tela**.
