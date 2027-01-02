> [!definicao]
>
> O **laço do jogo** (em inglês, *game loop*) é o `while` que mantém o jogo vivo. Cada volta é um quadro e tem sempre três passos: **ler** o que a pessoa apertou, **atualizar** o mundo e **desenhar** o resultado.

> [!analogia] A ronda do vigia
>
> O vigia da oficina faz a mesma ronda a noite inteira. **Olha** as portas, **resolve** o que achou errado e **anota** no caderno. Depois começa de novo. Ele não anota antes de olhar, e não conserta nada enquanto escreve.

```animacao
ronda-do-vigia-cpp
```

## Os três passos em código

Uma primeira versão cabe em um `while`. Vamos já dar um passo além e separar as partes, porque isso vai salvar todos os jogos deste módulo:

```cpp jogo.h
#pragma once

struct Entrada {          // o que a pessoa quer fazer
  bool esquerda = false;
  bool direita = false;
};

struct Jogo {             // tudo o que existe no mundo
  int x = 5;
  int baterias = 0;
  int bateriaEm = 9;
};

// A regra. Não conhece janela, tecla nem cor.
inline void atualizar(Jogo& j, const Entrada& e) {
  if (e.direita && j.x < 19) ++j.x;
  if (e.esquerda && j.x > 0) --j.x;
  if (j.x == j.bateriaEm) {
    ++j.baterias;
    j.bateriaEm = (j.bateriaEm + 7) % 20;   // a próxima nasce em outro lugar
  }
}
```

O `main` faz a ponte entre a janela e a regra:

```cpp main.cpp
#include <raylib.h>
#include "jogo.h"

Entrada ler() {
  return {.esquerda = IsKeyPressed(KEY_LEFT), .direita = IsKeyPressed(KEY_RIGHT)};
}

void desenhar(const Jogo& j) {
  BeginDrawing();
  ClearBackground(BLACK);
  DrawRectangle(j.bateriaEm * 16 + 4, 64, 8, 12, GREEN);
  DrawRectangle(j.x * 16, 60, 16, 16, YELLOW);
  DrawText(TextFormat("Baterias: %i", j.baterias), 8, 8, 20, WHITE);
  EndDrawing();
}

int main() {
  InitWindow(320, 100, "Faísca");
  SetTargetFPS(60);
  Jogo jogo;
  while (!WindowShouldClose()) {
    Entrada e = ler();        // 1. olha
    atualizar(jogo, e);       // 2. resolve
    desenhar(jogo);           // 3. anota
  }
  CloseWindow();
}
```

Repare nos tipos: `atualizar` recebe `Jogo&` e pode mudar o mundo. `desenhar` recebe `const Jogo&` e **não pode**. O compilador vigia essa fronteira por você.

Alguém apertou a seta para a direita quatro vezes, e uma bateria foi pega:

```text saída

 --+:-=-.=--.-:--=-   -
 ..:..::.:.. .....:   .

                            .%%%                    -.
                            .+++                    -.
```

## O prêmio: jogar sem janela

Como a regra só conhece a `struct Entrada`, um programa comum consegue jogar. Ele grava o que a pessoa faria e confere o resultado:

```cpp teste.cpp
#include <print>
#include <string_view>
#include "jogo.h"

int main() {
  Jogo jogo;
  std::string_view gravado = "DDDD..EE";        // D = direita, E = esquerda, . = nada
  for (char c : gravado) {
    atualizar(jogo, {.esquerda = c == 'E', .direita = c == 'D'});
    std::println("{} -> x={:<2} baterias={}", c, jogo.x, jogo.baterias);
  }
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
D -> x=6  baterias=0
D -> x=7  baterias=0
D -> x=8  baterias=0
D -> x=9  baterias=1
. -> x=9  baterias=1
. -> x=9  baterias=1
E -> x=8  baterias=1
E -> x=7  baterias=1
```

O Faísca saiu de 5, chegou à bateria em 9 e voltou dois passos. Se amanhã uma mudança quebrar isso, você descobre em um segundo, sem abrir o jogo. Todos os projetos deste módulo seguem esse molde.

## O ritmo

`SetTargetFPS(60)` pede que o laço dê **60 voltas por segundo**. Se o trabalho de um quadro termina cedo, a raylib espera o resto do tempo. Sem essa linha, o laço corre o mais depressa que consegue, o processador esquenta à toa e o jogo fica mais rápido em máquina melhor.

Só que pedir não garante. Em uma máquina lenta podem sair 40 voltas. Por isso o movimento não deve contar quadros, e sim tempo: é o assunto de [Mover com delta time](/conceitos/mover-com-delta-time).

## Erros comuns

| O que se vê | O que costuma ser |
| --- | --- |
| A janela abre e fecha na hora | Faltou o laço: o programa chegou ao fim |
| A janela trava e o sistema oferece fechar | Há um `while` ou uma espera **dentro** do quadro |
| O herói atravessa a parede por um instante | Desenhou antes de atualizar |
| Uma tecla às vezes não pega | Foi lida em dois lugares; leia uma vez, no começo |

> [!nao] E o game loop das engines?
>
> É o mesmo, com mais andares: passo de tempo fixo, interpolação e sistemas em ordem. Quando este ficar natural, siga para [O game loop](/conceitos/o-game-loop).

> [!atencao] Esperar dentro do laço
>
> Nunca coloque uma pausa como `WaitTime(2)` para "esperar a explosão terminar". O jogo inteiro congela, inclusive o botão de fechar. Guarde um contador no estado e diminua um pouco por quadro.
