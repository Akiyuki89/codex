> [!definicao]
>
> **Boids** é um algoritmo criado por Craig Reynolds em 1986 para animar bandos de pássaros e cardumes. Cada bicho segue **três regras** olhando os vizinhos mais próximos. Ninguém lidera e ninguém conhece o bando inteiro. Mesmo assim, o conjunto se move como um só.

> [!analogia] O passeio da escola
>
> Trinta crianças atravessam o parque. Nenhuma tem mapa. Cada uma cuida de três coisas: **não pisar no pé** da que está ao lado, **andar para o mesmo lado** que as de perto e **não ficar para trás**. De longe, parece uma cobra colorida que desvia das árvores e se junta de novo. Ninguém desenhou a cobra.

```animacao
passeio-da-escola-cpp
```

## As três regras em contas

| Regra | Conta |
| --- | --- |
| Separação | Some os caminhos de cada vizinho **muito** perto até mim: isso me afasta |
| Alinhamento | Média das velocidades dos vizinhos, menos a minha |
| Coesão | Centro dos vizinhos, menos a minha posição |

Cada conta dá um empurrão. Some os três, com pesos, e você tem um [steering](/conceitos/steering-behaviors-em-jogos).

```cpp bando.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <vector>

struct Bicho { Vector2 pos, vel; };
struct Pesos { float separar = 90, alinhar = 1.5f, juntar = 0.8f; };

inline void passo(std::vector<Bicho>& bando, const Pesos& p, Vector2 tela, float dt) {
  const std::vector<Bicho> antes = bando;                    // todos olham a mesma foto
  for (std::size_t i = 0; i < bando.size(); ++i) {
    const Bicho& eu = antes[i];
    Vector2 afasta{}, mediaVel{}, mediaPos{};
    int n = 0;
    for (std::size_t j = 0; j < antes.size(); ++j) {
      if (j == i) continue;
      Vector2 ate = antes[j].pos - eu.pos;
      float d = Vector2Length(ate);
      if (d > 50) continue;                                  // longe demais: não enxerga
      if (d < 14 && d > 0) afasta -= ate * (1 / (d * d));    // quanto mais perto, mais forte
      mediaVel += antes[j].vel;
      mediaPos += antes[j].pos;
      ++n;
    }
    Vector2 empurrao = afasta * (p.separar * 14);
    if (n > 0) {
      empurrao += (mediaVel * (1.0f / n) - eu.vel) * p.alinhar;
      empurrao += (mediaPos * (1.0f / n) - eu.pos) * p.juntar;
    }
    const float beira = 30;                                  // perto da borda, volta para dentro
    empurrao.x += eu.pos.x < beira ? 150 : eu.pos.x > tela.x - beira ? -150 : 0;
    empurrao.y += eu.pos.y < beira ? 150 : eu.pos.y > tela.y - beira ? -150 : 0;

    bando[i].vel = Vector2ClampValue(eu.vel + empurrao * dt, 40, 90);   // ninguém para no ar
    bando[i].pos += bando[i].vel * dt;
  }
}

// 1 quando todos vão para o mesmo lado, perto de 0 quando cada um vai para um.
inline float ordem(const std::vector<Bicho>& bando) {
  Vector2 soma{};
  for (const Bicho& b : bando) soma += Vector2Normalize(b.vel);
  return Vector2Length(soma) / bando.size();
}
```

## Da bagunça ao bando

Quarenta mosquinhas nascem em lugares e direções sorteadas. O programa mede a **ordem** ao longo do tempo:

```cpp main.cpp
#include <cstdlib>
#include <print>
#include "bando.h"

int main() {
  InitWindow(320, 180, "Bando");
  SetRandomSeed(11);
  std::vector<Bicho> bando;
  for (int i = 0; i < 40; ++i) {
    Vector2 p{float(GetRandomValue(30, 290)), float(GetRandomValue(30, 150))};
    bando.push_back({p, Vector2Rotate({60, 0}, GetRandomValue(0, 628) / 100.0f)});
  }
  int quadro = 0;
  const int parar = std::getenv("PARAR") ? std::atoi(std::getenv("PARAR")) : 600;
  while (!WindowShouldClose()) {
    if (quadro % 120 == 0 && quadro <= parar) std::println("{:>2} s: ordem {:.2f}", quadro / 60, ordem(bando));
    if (quadro++ < parar) passo(bando, {}, {320, 180}, 1 / 60.0f);
    BeginDrawing();
    ClearBackground(BLACK);
    for (const Bicho& b : bando) DrawLineEx(b.pos, b.pos - Vector2Normalize(b.vel) * 9, 4, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

No começo, cada um por si:

```text saída

                    -.
                     :      ..
                            -
                         :-                 ..
             #:#         ..   .+:          .*-      :        ..
                -              =:                  .-        *-
               .-            --                  -= =:
             *                .                           #
             : .      .=                 -=.:   .++.      .   =+
              .#  #.   .            -+      +     :.
                                =:                     +:
                          %        ==                      +.
        -:               :-    -+                   #       .
       ==-                               .*     .      :
                                               =.      +
```

Depois de dez segundos:

```text saída
 0 s: ordem 0.18
 2 s: ordem 0.40
 4 s: ordem 0.31
 6 s: ordem 0.52
 8 s: ordem 0.38
10 s: ordem 0.95

          :=..=. -:  .+             .-
          .= -=  : :=- :=.    :     -  = ==      .-
          :   .=:-.==     -+ -: =-    :.         :          ..
              :      .+.  .   +.  . *. #                    -:   ==    :
                              .  =.                           :*       :

                                                                .-.
                                                    :*     .    ..
                                                          +:
                                                       -=
                                                      ..
                                                      =    .
                                +-                     -- :-
                                                    .  .
                                                   := .-.   +-
                                                       . ==
```

Não existe uma linha no código dizendo "formem grupos". O grupo é **consequência** das três regras. Esse tipo de resultado se chama comportamento emergente.

## O temperamento nos pesos

| Mude | O bando fica |
| --- | --- |
| Separação maior | Espalhado, como insetos |
| Alinhamento maior | Disciplinado, como um cardume |
| Coesão maior | Uma bola apertada |
| Alinhamento zero | Uma nuvem de mosquitos, sem rumo |
| Alcance da visão menor | Vários bandos pequenos |

Mude um por vez, com o jogo aberto. Combinar os três às cegas leva horas.

Para virar jogo, some mais empurrões: **fugir** do Faísca, **seguir** um ponto invisível que passeia pela fase, **desviar** das paredes.

## Quarenta ou dez mil

Cada bicho compara com todos: 40 × 40 são 1.600 contas, o que não é nada. Com 10.000, são 100 milhões por quadro, e não cabe. Como só interessam os vizinhos a menos de 50 pontos, uma [grade](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp) resolve: cada um olha as nove casas em volta. Com dados em sequência e várias threads, dezenas de milhares viram realidade, como em [dez mil inimigos no mesmo quadro](/conceitos/pratica-dez-mil-inimigos-no-mesmo-quadro-em-cpp).

Outra economia: olhar só os **sete** mais próximos. Estudos com estorninhos de verdade indicam que eles fazem algo parecido.

> [!nao] Onde já se viu isso
>
> O filme *Batman: O Retorno*, de 1992, usou a técnica para morcegos e pinguins. Desde então ela aparece em cardumes, manadas e multidões.

> [!atencao] Atualizar no mesmo vetor
>
> Se o bicho 2 já enxerga a posição nova do bicho 1, o resultado depende da ordem da lista, e o bando puxa para um lado sem motivo. A cópia `antes` evita isso.
