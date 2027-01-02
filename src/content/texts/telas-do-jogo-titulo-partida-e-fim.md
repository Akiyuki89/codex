> [!definicao]
>
> Um jogo é feito de **telas**: título, partida, pausa, fim. Só uma vale por vez. O programa guarda **qual é a atual** e, a cada quadro, roda só a regra e o desenho dela. Apertar um botão ou perder a última vida troca a tela.

> [!analogia] A catraca do parque
>
> No parque você está em **um lugar só**: na fila, no brinquedo ou na saída. Da fila se vai ao brinquedo, do brinquedo à saída, e da saída dá para voltar à fila. Não existe pular da fila direto para a saída do brinquedo. As catracas dizem quais passagens são permitidas.

```animacao
catraca-do-parque-cpp
```

## O mapa antes do código

```ramos
Em que tela estou?
Título, e apertou Enter -> Partida nova
Partida, e apertou P -> Pausa
Pausa, e apertou P -> A mesma partida
Partida, e acabou a vida -> Fim
Fim, e apertou Enter -> Título
```

Cinco passagens. Desenhar esse mapa em um papel leva dois minutos e evita o defeito em que Enter, na tela de fim, começa uma partida com zero vida.

## O código

```cpp jogo.h
#pragma once

enum class Tela { Titulo, Partida, Pausa, Fim };

struct Partida {                 // tudo o que recomeça do zero
  int pontos = 0;
  float tempo = 3;               // segundos de bateria
};

struct Entrada {
  bool confirmar = false, pausar = false, pegar = false;
};

struct Jogo {
  Tela tela = Tela::Titulo;
  Partida partida;
  int recorde = 0;               // sobrevive entre partidas
};

inline void atualizar(Jogo& j, const Entrada& e, float dt) {
  switch (j.tela) {
    case Tela::Titulo:
      if (e.confirmar) { j.partida = Partida{}; j.tela = Tela::Partida; }   // estado novo
      break;
    case Tela::Partida:
      if (e.pausar) { j.tela = Tela::Pausa; break; }
      if (e.pegar) { ++j.partida.pontos; j.partida.tempo += 1; }
      j.partida.tempo -= dt;
      if (j.partida.tempo <= 0) {
        if (j.partida.pontos > j.recorde) j.recorde = j.partida.pontos;
        j.tela = Tela::Fim;
      }
      break;
    case Tela::Pausa:
      if (e.pausar) j.tela = Tela::Partida;                                 // nada mais anda
      break;
    case Tela::Fim:
      if (e.confirmar) j.tela = Tela::Titulo;
      break;
  }
}
```

Duas linhas merecem atenção.

`j.partida = Partida{}` troca a partida velha por uma nova, com todos os valores de fábrica. Quem prefere zerar campo por campo um dia esquece um, e a segunda partida começa com os inimigos da primeira.

O `recorde` está **fora** de `Partida`, porque não recomeça. A pergunta "isto zera quando a pessoa joga de novo?" diz em qual `struct` cada coisa mora.

## Uma partida inteira, sem janela

```cpp teste.cpp
#include <array>
#include <print>
#include "jogo.h"

int main() {
  constexpr std::array nomes{"Título", "Partida", "Pausa", "Fim"};
  Jogo j;
  Tela antes = j.tela;
  for (int q = 0; q < 900; ++q) {                     // quinze segundos
    Entrada e{.confirmar = q == 30 || q == 800,
              .pausar = q == 90 || q == 400,          // pausa por mais de 5 segundos
              .pegar = q == 60 || q == 80};
    atualizar(j, e, 1.0f / 60);
    if (j.tela != antes) {
      std::println("{:>5.1f}s  {} -> {}", q / 60.0, nomes[int(antes)], nomes[int(j.tela)]);
      antes = j.tela;
    }
  }
  std::println("pontos {}, recorde {}", j.partida.pontos, j.recorde);
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
  0.5s  Título -> Partida
  1.5s  Partida -> Pausa
  6.7s  Pausa -> Partida
 10.7s  Partida -> Fim
 13.3s  Fim -> Título
pontos 2, recorde 2
```

A partida tinha 3 segundos e ganhou mais 2 com as baterias, 5 no total. Um segundo foi gasto antes da pausa e quatro depois dela. O tempo parado não contou.

## Desenhar cada tela

```cpp main.cpp
#include <raylib.h>
#include "jogo.h"

void centro(const char* t, int y, int tam, Color cor) {
  DrawText(t, (GetScreenWidth() - MeasureText(t, tam)) / 2, y, tam, cor);
}

void desenharPartida(const Partida& p) {
  DrawText(TextFormat("%i", p.pontos), 10, 10, 30, GREEN);
  DrawRectangle(10, 150, p.tempo * 50, 16, YELLOW);
  DrawRectangle(140, 80, 40, 40, YELLOW);
}

void desenhar(const Jogo& j) {
  BeginDrawing();
  ClearBackground(BLACK);
  switch (j.tela) {
    case Tela::Titulo: centro("FAISCA", 40, 60, YELLOW); centro("Enter", 130, 20, GRAY); break;
    case Tela::Partida: desenharPartida(j.partida); break;
    case Tela::Pausa:
      desenharPartida(j.partida);                          // a partida aparece por baixo
      DrawRectangle(0, 0, 320, 180, Fade(BLACK, 0.7f));    // um véu escuro
      centro("PAUSA", 20, 50, WHITE);
      break;
    case Tela::Fim: centro("FIM", 50, 60, RED); break;
  }
  EndDrawing();
}

int main() {
  InitWindow(320, 180, "Faísca");
  SetTargetFPS(60);
  Jogo jogo;
  while (!WindowShouldClose()) {
    Entrada e{IsKeyPressed(KEY_ENTER), IsKeyPressed(KEY_P), IsKeyPressed(KEY_SPACE)};
    atualizar(jogo, e, GetFrameTime());
    desenhar(jogo);
  }
  CloseWindow();
}
```

A tela de título e, depois, a pausa por cima da partida:

```text saída

          =#++++++:.#*++++*# =*#+.-#++++++= #*++++*#.-#+++++#=
          +*       .%.    =%  -%  -%        %=     - =%     *+
          +#+++++  .%*++++#%  -%  :*+++++*+ %=       =%+++++#+
          +*       .%.    =%  -%         +* %=     = =%     *+
          =+       .*.    -* =**+.:++++++*+ **+++++*.-*     +=

                              ..
                             :. ..:: .:::.
                              ..    . .
```

```text saída

  .              ::::::. ::::::. .    . .:::::: .::::::
                .@----*+:%----#+-#    #-+#----- +*----@.
                .@++++#+:@++++%+-#    #-+%+++++.+#++++@.
                .@      :#    ++-#    #-      #:++    @.
                .*      .+    --:*++++*::+++++*.--    *.

                               .::::::::.
                               .::::::::.
                               .::::::::.
                               .::::::::.

  .:::::::::::::::::::::::::::.
   ...........................
```

O quadrado do Faísca e a barra continuam lá, apagadinhos.

## Quando este jeito fica pequeno

Com quatro telas, o `switch` é claro. Com doze, e transições com animação, cada tela vira uma classe com `entrar`, `atualizar`, `desenhar` e `sair`. Veja [State e Command](/conceitos/state-e-command-em-cpp).

> [!atencao] Booleanos demais
>
> `bool noMenu, pausado, morto, mostrandoFim` parecem práticos. Mas quatro deles formam 16 combinações, e quase todas não fazem sentido: pausado e morto ao mesmo tempo, e no menu. Um `enum class` só consegue estar em um lugar.
