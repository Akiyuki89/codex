> [!definicao]
>
> Um **mapa de ladrilhos** (em inglês, *tilemap*) é uma fase montada em uma **grade**. Cada casa guarda só um código: vazio, chão, bateria. Na hora de desenhar, o código escolhe uma figura pequena, o **ladrilho**, que é repetida onde for preciso.

> [!analogia] O piso da cozinha
>
> O azulejista não pinta a cozinha inteira. Ele tem **quatro tipos de azulejo** e uma planta quadriculada que diz qual vai em cada lugar. Com quatro caixas de azulejo e uma folha de papel, sai uma cozinha de qualquer tamanho.

```animacao
piso-da-cozinha-cpp
```

## A fase como texto

Um desenho de 3.200 por 1.800 pontos ocuparia mais de 20 MB de memória. A mesma fase em ladrilhos de 32 por 32 são 100 por 57 casas: menos de 6 mil letras. E dá para editar no bloco de notas:

```text fase1.txt
....................
..............o.....
.........####.......
..o.................
.###.........o..###.
......##.....#......
.F....##..o..#......
####################
```

`#` é parede, `o` é bateria e `F` marca onde o Faísca começa. Ler linhas de um arquivo você já viu em [Mapa do jogo lido de um arquivo](/conceitos/pratica-mapa-do-jogo-lido-de-um-arquivo).

## De ponto para casa

Com ladrilhos de 16 pontos, em que casa está o ponto x = 50? Divida: 50 ÷ 16 = 3,125. Jogue fora a parte quebrada: **casa 3**. Ela vai do ponto 48 ao 63. O caminho de volta é multiplicar: a casa 3 começa em 3 × 16 = 48.

Essa divisão é o truque central. Para saber se há parede embaixo do herói, não é preciso procurar em lista nenhuma. A conta já diz o endereço.

```cpp mapa.h
#pragma once
#include <cmath>
#include <fstream>
#include <string>
#include <vector>

struct Mapa {
  static constexpr int LADO = 16;
  std::vector<std::string> linhas;

  explicit Mapa(const std::string& arquivo) {
    std::ifstream f(arquivo);
    for (std::string l; std::getline(f, l);) linhas.push_back(l);
  }
  char em(int coluna, int linha) const {
    if (linha < 0 || linha >= int(linhas.size())) return '.';
    if (coluna < 0 || coluna >= int(linhas[linha].size())) return '#';   // as laterais são parede
    return linhas[linha][coluna];
  }
  bool solido(int coluna, int linha) const { return em(coluna, linha) == '#'; }
};

inline int casa(float ponto) { return int(std::floor(ponto / Mapa::LADO)); }
```

Há um cuidado escondido ali. `int(-0.5f)` dá **0**, mas o ponto -8 está na casa **-1**. Por isso o `std::floor`, que arredonda sempre para baixo.

## A batida contra a grade

O herói tem 12 por 14 pontos. Ele toca no máximo quatro casas ao mesmo tempo. É só nelas que se olha, tenha o mapa cem casas ou um milhão. A ordem é a de sempre: um eixo, resolve, o outro eixo, resolve.

```cpp heroi.h
#pragma once
#include "mapa.h"

struct Heroi {
  float x = 0, y = 0, vy = 0;
  bool noChao = false;
  static constexpr float L = 12, A = 14;
};

inline bool bate(const Mapa& m, float x, float y) {
  for (int l = casa(y); l <= casa(y + Heroi::A - 0.01f); ++l)
    for (int c = casa(x); c <= casa(x + Heroi::L - 0.01f); ++c)
      if (m.solido(c, l)) return true;
  return false;
}

inline void mover(Heroi& h, const Mapa& m, float vx, float dt) {
  float nx = h.x + vx * dt;
  if (!bate(m, nx, h.y)) h.x = nx;
  else if (vx > 0) h.x = casa(nx + Heroi::L) * Mapa::LADO - Heroi::L;     // encosta na parede
  else if (vx < 0) h.x = (casa(nx) + 1) * Mapa::LADO;

  h.vy = std::min(h.vy + 700 * dt, 400.0f);
  float ny = h.y + h.vy * dt;
  h.noChao = false;
  if (!bate(m, h.x, ny)) { h.y = ny; return; }
  if (h.vy > 0) {                                                         // caiu em cima de algo
    h.y = casa(ny + Heroi::A) * Mapa::LADO - Heroi::A;
    h.noChao = true;
  } else {
    h.y = (casa(ny) + 1) * Mapa::LADO;                                    // bateu a cabeça
  }
  h.vy = 0;
}
```

## O jogo

```cpp jogo.cpp
#include <raylib.h>
#include <print>
#include "heroi.h"

int main() {
  InitWindow(320, 128, "Ladrilhos");
  SetTargetFPS(60);
  Mapa mapa("fase1.txt");
  Heroi h;
  int baterias = 0;
  for (int l = 0; l < int(mapa.linhas.size()); ++l)
    for (int c = 0; c < int(mapa.linhas[l].size()); ++c)
      if (mapa.em(c, l) == 'F') { h.x = c * 16; h.y = l * 16; }

  while (!WindowShouldClose()) {
    float dt = std::min(GetFrameTime(), 0.05f);
    float vx = 80.0f * (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT));
    if (IsKeyPressed(KEY_SPACE) && h.noChao) h.vy = -260;
    mover(h, mapa, vx, dt);
    int c = casa(h.x + 6), l = casa(h.y + 7);           // a casa do meio do herói
    if (mapa.em(c, l) == 'o') { mapa.linhas[l][c] = '.'; ++baterias; }

    BeginDrawing();
    ClearBackground(BLACK);
    for (int li = 0; li < int(mapa.linhas.size()); ++li)
      for (int co = 0; co < int(mapa.linhas[li].size()); ++co) {
        int x = co * 16, y = li * 16;
        if (mapa.solido(co, li)) DrawRectangle(x, y, 15, 15, GRAY);
        if (mapa.em(co, li) == 'o') DrawRectangle(x + 5, y + 3, 6, 10, GREEN);
      }
    DrawRectangle(h.x, h.y, 12, 14, YELLOW);
    EndDrawing();
  }
  std::println("baterias: {}, herói na casa ({}, {})", baterias, casa(h.x), casa(h.y));
  CloseWindow();
}
```

Alguém andou para a direita, pulou o bloco do meio e pegou a bateria depois dele:

```text saída
baterias: 1, herói na casa (12, 6)

                                                         ::
                                                         ::
                                    +++-+++-+++-+++-
                                    ===-===-===-===-
         ::
         ::
    +++-+++-+++-                                     ::         +++-+++-+++-
    ===-===-===-                                     ::         ===-===-===-
                        +++-+++-                    +++-
                        ===-===-                    ===-
                        +++-+++-                 ***+++-
                        ===-===-                 %%%===-
+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-+++-
===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-===-
```

Ele parou encostado na segunda parede, sem entrar nela. A bateria da linha de baixo sumiu do mapa: pegar um item é só **trocar uma letra**.

Nos jogos com arte de verdade, no lugar de `DrawRectangle` entra um recorte de uma imagem com todos os ladrilhos, o **tileset**, com `DrawTexturePro`. O código da fase não muda.

## Camadas

Uma grade só não chega para um cenário bonito. O comum são três, com o mesmo tamanho: **fundo** (enfeite atrás), **chão** (a que bate) e **frente** (folhas que passam na frente do herói). Só a do meio entra na colisão.

> [!nao] Não desenhe o que não aparece
>
> Em um mapa de 1.000 casas de largura, desenhe só as colunas que a câmera mostra: de `casa(esquerda)` até `casa(direita)`. São as mesmas duas divisões.

> [!atencao] O degrau invisível
>
> Ao correr sobre ladrilhos vizinhos, o herói às vezes tranca em uma emenda que não existe. Acontece quando os dois eixos são resolvidos juntos, ou quando ele fica um tiquinho dentro do chão. Resolva x e y em separado e encoste na posição exata da casa, como acima.
