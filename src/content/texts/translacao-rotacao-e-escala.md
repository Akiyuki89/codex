> [!definicao]
>
> Todo objeto de um jogo tem três ajustes: **translação** (onde está), **rotação** (para que lado está virado) e **escala** (de que tamanho). As engines chamam o trio de *Transform*. A mesma trinca em outra **ordem** põe o objeto em outro lugar.

> [!analogia] A meia e o sapato
>
> Meia primeiro, sapato depois. Na ordem contrária você também usou as duas peças, e o resultado é outro. Para tirar, a ordem se inverte: sai o sapato, depois a meia. Girar e mover são assim.

```animacao
meia-e-sapato-cpp
```

## Duas ordens, dois lugares

Um ponto em (1, 0). Vamos dobrar o tamanho, girar 90 graus e mover 10 para a direita.

**Esticar, girar, mover:** (1, 0) → (2, 0) → (0, 2) → **(10, 2)**. O objeto está em 10, com o dobro do tamanho, virado. É o que se queria.

**Mover, girar, esticar:** (1, 0) → (11, 0) → (0, 11) → **(0, 22)**. O giro levou o objeto inteiro em volta do zero do mundo, e a escala o jogou para longe.

Giro e escala trabalham **em volta do ponto zero**. Por isso vêm antes de sair de lá.

## Os três ajustes em C++

```cpp pose.h
#pragma once
#include <cmath>
#include <numbers>

struct V2 { float x = 0, y = 0; };

struct Pose {
  V2 pos;
  float graus = 0;
  float escala = 1;

  V2 paraFora(V2 p) const {                        // do desenho para o mundo
    float a = graus * std::numbers::pi_v<float> / 180, c = std::cos(a), s = std::sin(a);
    p = {p.x * escala, p.y * escala};              // 1. estica
    p = {p.x * c - p.y * s, p.x * s + p.y * c};    // 2. gira
    return {p.x + pos.x, p.y + pos.y};             // 3. move
  }
  V2 paraDentro(V2 p) const {                      // desfaz, na ordem contrária
    float a = graus * std::numbers::pi_v<float> / 180, c = std::cos(a), s = std::sin(a);
    p = {p.x - pos.x, p.y - pos.y};
    p = {p.x * c + p.y * s, -p.x * s + p.y * c};
    return {p.x / escala, p.y / escala};
  }
};
```

```cpp usa.cpp
#include <print>
#include "pose.h"

int main() {
  Pose t{{10, 0}, 90, 2};
  V2 fora = t.paraFora({1, 0}), volta = t.paraDentro(fora);
  std::println("fora ({:.0f}, {:.0f}), de volta ({:.0f}, {:.0f})", fora.x, fora.y, volta.x, std::abs(volta.y));
}
```

```bash
g++ -std=c++23 usa.cpp -o usa && ./usa
```

```text saída
fora (10, 2), de volta (1, 0)
```

Chamamos de `Pose` porque a raylib já tem uma `struct Transform`, e dois nomes iguais não compilam juntos.

O caminho de volta serve para perguntas como "este clique caiu dentro da porta girada?". Traga o clique para o espaço da porta, onde ela é um retângulo reto, e a conta é a de sempre.

## Pivô: girar em volta de quê?

O ponto zero do desenho é o **pivô**. Uma porta com o pivô no meio gira como roleta; com o pivô na dobradiça, gira como porta. Para escolher outro pivô, desenhe o objeto já deslocado, de modo que a dobradiça fique em (0, 0).

## O braço do Faísca

O ombro está preso ao corpo, o cotovelo ao braço, a mão ao antebraço. Cada peça guarda a posição **em relação à peça anterior**. Para achar a mão no mundo, passe por todas, da ponta para a base:

```cpp braco.cpp
#include <raylib.h>
#include <initializer_list>
#include "pose.h"

Vector2 v(V2 p) { return {p.x, p.y}; }

int main() {
  InitWindow(320, 180, "Braço");
  SetTargetFPS(60);
  float tempo = 0;
  while (!WindowShouldClose()) {
    tempo += GetFrameTime();
    Pose ombro{{100, 110}, -60 + 20 * std::sin(tempo)};        // no mundo
    Pose cotovelo{{80, 0}, 70};                                // no fim do braço
    Pose mao{{70, 0}, 0};                                      // no fim do antebraço

    V2 a = ombro.pos;
    V2 b = ombro.paraFora(cotovelo.pos);
    V2 c = ombro.paraFora(cotovelo.paraFora(mao.pos));              // mão -> cotovelo -> ombro

    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(60, 110, 50, 60, YELLOW);
    DrawLineEx(v(a), v(b), 12, GRAY);
    DrawLineEx(v(b), v(c), 8, LIGHTGRAY);
    for (V2 junta : {a, b, c}) DrawCircleV(v(junta), 9, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída

                                  *%#:
                                .+@@@%+-.
                              :=+=:.  :=**=:
                            :=+=:         :+**+-.-:
                          -=+=:               :+@@@+
                        -=+=.                   =*+.
                    .*#%+-.
             -******%@@@*
             =%%%%%%%%%%*
             =%%%%%%%%%%*
             =%%%%%%%%%%*
             =%%%%%%%%%%*
             =%%%%%%%%%%*
             -##########+
```

Só o ombro muda com o tempo, e **o resto acompanha** sem nenhuma linha a mais. Um esqueleto de personagem é isto com sessenta ossos. Continua em [Hierarquia de transformações](/conceitos/hierarquia-de-transformacoes-em-jogos).

## Escala com cuidado

- **Escala negativa** espelha o desenho. Em 2D é o jeito comum de virar o herói.
- **Escala diferente por eixo** em um pai que tem filhos girados entorta os filhos. Evite: estique só a peça final.
- **Escala zero** apaga o objeto e não tem volta: dividir por ela dá infinito.

> [!atencao] Gira em volta da praça
>
> O objeto deveria rodar no lugar e está dando uma volta enorme pela fase. Ele foi movido **antes** de girar, ou o pivô do desenho está longe do centro. Confira as duas coisas, nessa ordem.
