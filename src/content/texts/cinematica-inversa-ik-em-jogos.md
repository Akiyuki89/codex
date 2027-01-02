> [!definicao]
>
> **Cinemática inversa**, ou **IK** (*inverse kinematics*), responde: "para a mão ficar **ali**, quanto devem dobrar o ombro e o cotovelo?". É o caminho contrário do [esqueleto](/conceitos/ossos-poses-e-hierarquia) comum, em que você dá os ângulos e descobre onde a mão parou.

> [!analogia] O pote na prateleira
>
> Para pegar o pote de biscoito, você não pensa "ombro a 70 graus, cotovelo a 30". Você pensa **na mão chegando ao pote**, e o braço se arruma. Se o pote está perto, o cotovelo dobra bastante. Se está longe, o braço estica. Se está longe demais, você estica tudo e fica com a mão **apontando** para ele.

```animacao
pote-na-prateleira-cpp
```

## Dois ossos: um triângulo

Ombro, cotovelo e pulso formam um triângulo. Dois lados você conhece, o braço e o antebraço. O terceiro é a distância do ombro até o alvo. Com os três lados, a [lei dos cossenos](/conceitos/lei-dos-cossenos) dá os ângulos.

Braço 30, antebraço 25, alvo a 40 de distância. O ângulo no ombro, entre o braço e a linha até o alvo:

cos = (30² + 40² − 25²) ÷ (2 × 30 × 40) = (900 + 1600 − 625) ÷ 2400 = **0,78**, uns **39 graus**.

O cotovelo fica a 39 graus da linha, para um lado ou para o outro. São **duas** soluções, e você escolhe para que lado a junta dobra. Joelho vai para a frente, cotovelo para trás.

```cpp ik.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <algorithm>
#include <cmath>
#include <vector>

// Onde fica o cotovelo para a mão alcançar o alvo. lado: 1 ou -1.
inline Vector2 cotovelo(Vector2 ombro, Vector2 alvo, float braco, float antebraco, float lado) {
  Vector2 ate = alvo - ombro;
  float d = std::clamp(Vector2Length(ate), std::abs(braco - antebraco) + 0.01f, braco + antebraco - 0.01f);
  float cosseno = (braco * braco + d * d - antebraco * antebraco) / (2 * braco * d);
  return ombro + Vector2Rotate(Vector2Normalize(ate), lado * std::acos(cosseno)) * braco;
}

// FABRIK: puxa a corrente pela ponta, depois devolve a base ao lugar. Repete.
inline int alcancar(std::vector<Vector2>& junta, const std::vector<float>& osso, Vector2 alvo) {
  const Vector2 base = junta.front();
  const int n = int(junta.size());
  for (int volta = 1; volta <= 20; ++volta) {
    junta[n - 1] = alvo;
    for (int i = n - 2; i >= 0; --i)                                   // da ponta para a base
      junta[i] = junta[i + 1] + Vector2Normalize(junta[i] - junta[i + 1]) * osso[i];
    junta[0] = base;
    for (int i = 1; i < n; ++i)                                        // da base para a ponta
      junta[i] = junta[i - 1] + Vector2Normalize(junta[i] - junta[i - 1]) * osso[i - 1];
    if (Vector2Distance(junta[n - 1], alvo) < 0.5f) return volta;
  }
  return 20;                                                           // longe demais: ficou esticado
}
```

## Muitos ossos: o FABRIK

Uma tromba de elefante tem dez juntas, e não existe fórmula direta. O **FABRIK** faz como quem arruma uma corrente na mesa: puxa pela **ponta** até o alvo, com os elos vindo atrás. A base saiu do lugar, então puxa pela **base** de volta. Em poucas voltas, as duas pontas ficam certas. E nenhum osso muda de tamanho.

```cpp main.cpp
#include <print>
#include "ik.h"

int main() {
  const Vector2 ombro{40, 100};
  const std::vector<Vector2> alvos{{75, 120}, {85, 60}, {140, 30}};
  for (Vector2 a : alvos) {
    Vector2 c = cotovelo(ombro, a, 45, 40, -1);
    Vector2 mao = c + Vector2Normalize(a - c) * 40;
    std::println("alvo ({:>3}, {:>3}): cotovelo ({:>3.0f}, {:>3.0f}), mão ({:>3.0f}, {:>3.0f}), faltaram {:.0f}", a.x, a.y, c.x,
                 c.y, mao.x, mao.y, Vector2Distance(mao, a));
  }
  std::vector<Vector2> tromba;
  for (int i = 0; i < 9; ++i) tromba.push_back({200.0f + i * 15, 150});
  const Vector2 fruta{265, 75};
  std::println("tromba: {} voltas", alcancar(tromba, std::vector<float>(8, 15), fruta));

  InitWindow(360, 170, "IK");
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(BLACK);
    for (Vector2 a : alvos) {
      Vector2 c = cotovelo(ombro, a, 45, 40, -1);
      DrawLineEx(ombro, c, 5, LIGHTGRAY);
      DrawLineEx(c, c + Vector2Normalize(a - c) * 40, 5, LIGHTGRAY);
      DrawCircleV(a, 7, WHITE);
    }
    for (std::size_t i = 0; i + 1 < tromba.size(); ++i) DrawLineEx(tromba[i], tromba[i + 1], 5, LIGHTGRAY);
    DrawCircleV(fruta, 7, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

O resultado:

```text saída
alvo ( 75, 120): cotovelo ( 80,  80), mão ( 75, 120), faltaram 0
alvo ( 85,  60): cotovelo ( 45,  55), mão ( 85,  60), faltaram 0
alvo (140,  30): cotovelo ( 76,  74), mão (109,  51), faltaram 37
tromba: 6 voltas

                                 +@@+
                                 .++.

           --::..   =+. .-+.
          -*..:::--*@@%+=:
          +=       -*+:                                          +*-
          #:    :++=                                            -@@%
         .#  :=##*+*=                                             *-
         -#=#*=:   #:                                             -+
         .=:      .#                                              -+
                  -*                                              +=
                 *@@:                                            .#
                 -*+.                                           =*.
                                                             :++:
                                                       .:-++=:
                                                  =+==-::.
```

Três braços saem do mesmo ombro. Os dois primeiros alcançam o alvo, cada um com a sua dobra. O terceiro alvo está longe demais, e o braço ficou **esticado na direção dele**. Essa reação sai do `clamp`, e é a mais natural possível. À direita, a tromba se curvou até a fruta.

## Para que se usa

| Uso | Alvo |
| --- | --- |
| Pé no degrau | O ponto do chão embaixo do pé, achado com um [raycast](/conceitos/raycast-e-consultas-em-jogos) |
| Mão esquerda na arma | Um ponto preso ao cano |
| Abrir a porta | A maçaneta |
| Olhar | A cabeça gira para o rosto de quem fala; aqui, mirar resolve |
| Animal de muitas pernas | O próximo ponto de apoio de cada pata |

A IK entra **por último**, em cima da pose que a animação já deu. Assim o passo continua com a cara que o animador quis, e o pé se ajusta aos centímetros do degrau.

## Limites do corpo

Um cotovelo não dobra para trás, e a conta não sabe disso. Em 2D, a escolha do lado resolve. Em 3D, usa-se um **ponto-guia**: "o joelho aponta para cá". Em correntes longas, limite o ângulo de cada junta dentro do próprio laço.

> [!nao] Entrar e sair devagar
>
> Ligue a IK com um peso que vai de 0 a 1 em dois décimos de segundo. Ligada de uma vez, a mão **salta** até a maçaneta.

> [!atencao] Perna esticada demais
>
> Quando o alvo está no limite do alcance, um milímetro de diferença faz o joelho estalar entre dobrado e reto. Abaixe um pouco o quadril, para os dois pés alcançarem com folga.
