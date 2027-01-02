> [!definicao]
>
> **Steering behaviors**, ou comportamentos de direção, são regras pequenas que produzem um **empurrão** a cada quadro: buscar, fugir, chegar, vagar, interceptar. Foram descritas por Craig Reynolds nos anos 1990. O personagem não pula para a direção certa. Ele **vira o volante** até ela.

> [!analogia] O kart do parque
>
> No kart você vê a bandeira à direita. O carro não gira no lugar: você vira o volante **até onde ele deixa**, e a curva se forma. Perto da linha de chegada, tira o pé antes, porque o kart não para na hora. E, para alcançar o primo, você não mira onde ele está. Mira onde ele **vai estar** depois da curva.

```animacao
kart-do-parque-cpp
```

## Uma conta que serve a todos

1. Que velocidade eu **queria** ter agora?
2. Diferença entre ela e a que tenho.
3. Corta a diferença no máximo que o motor aguenta.
4. Soma à velocidade.

```cpp direcao.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <algorithm>

struct Agente {
  Vector2 pos{}, vel{};
  float maxVel = 80, maxForca = 120;                       // pontos/s e pontos/s²

  void guiar(Vector2 quer, float dt) {                     // vira o volante na direção do desejo
    Vector2 empurrao = Vector2ClampValue((quer - vel) * 5, 0, maxForca);
    vel = Vector2ClampValue(vel + empurrao * dt, 0, maxVel);
    pos += vel * dt;
  }
};

// Cada comportamento devolve só a velocidade desejada.
inline Vector2 buscar(const Agente& a, Vector2 alvo) { return Vector2Normalize(alvo - a.pos) * a.maxVel; }
inline Vector2 fugir(const Agente& a, Vector2 perigo) { return buscar(a, perigo) * -1; }

inline Vector2 chegar(const Agente& a, Vector2 alvo, float raio = 60) {
  float d = Vector2Distance(a.pos, alvo);
  return Vector2Normalize(alvo - a.pos) * (a.maxVel * std::min(1.0f, d / raio));   // perto, mais devagar
}

inline Vector2 interceptar(const Agente& a, Vector2 alvo, Vector2 velAlvo) {
  float tempo = Vector2Distance(a.pos, alvo) / a.maxVel;   // quanto demoro até lá, por alto
  return buscar(a, alvo + velAlvo * tempo);
}
```

## Buscar e chegar

O alvo está a 200 pontos. Os dois aceleram igual, e a diferença aparece no fim:

```cpp freio.cpp
#include <print>
#include "direcao.h"

int main() {
  Agente b, c;
  const Vector2 alvo{200, 0};
  for (int q = 0; q <= 420; ++q) {
    if (q % 60 == 0) std::println("{} s: buscar em {:>5.1f}   chegar em {:>5.1f}", q / 60, b.pos.x, c.pos.x);
    b.guiar(buscar(b, alvo), 1 / 60.0f);
    c.guiar(chegar(c, alvo), 1 / 60.0f);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra freio.cpp -o freio -lraylib && ./freio
```

```text saída
0 s: buscar em   0.0   chegar em   0.0
1 s: buscar em  52.1   chegar em  52.1
2 s: buscar em 131.8   chegar em 131.8
3 s: buscar em 210.6   chegar em 188.1
4 s: buscar em 213.6   chegar em 198.7
5 s: buscar em 180.2   chegar em 199.9
6 s: buscar em 220.3   chegar em 200.0
7 s: buscar em 183.1   chegar em 200.0
```

Quem só busca passa do alvo, dá meia-volta e passa de novo, para sempre. Quem chega encosta e fica. Use **buscar** para atropelar e **chegar** para estacionar.

O raio de freada precisa ser maior que a distância para parar: velocidade ao quadrado dividida por duas vezes a força. Aqui, 80² ÷ (2 × 120) = **27** pontos, e usamos 60.

## Mirar no futuro

Faísca corre para baixo a 50 pontos por segundo. Dois aspiradores partem do mesmo lugar, um buscando e o outro interceptando:

```cpp caca.cpp
#include <print>
#include "direcao.h"

int main() {
  InitWindow(320, 200, "Kart");
  Agente busca{{20, 20}}, corta{{20, 20}};
  Vector2 faisca{260, 20};
  const Vector2 velFaisca{0, 50};
  bool pegouB = false, pegouC = false;
  BeginDrawing();
  ClearBackground(BLACK);
  for (int q = 0; q < 1200 && !(pegouB && pegouC); ++q) {
    faisca += velFaisca * (1 / 60.0f);
    if (!pegouB) busca.guiar(buscar(busca, faisca), 1 / 60.0f);
    if (!pegouC) corta.guiar(interceptar(corta, faisca, velFaisca), 1 / 60.0f);
    if (q % 6 == 0) {
      DrawCircleV(faisca, 2, GRAY);
      if (!pegouB) DrawCircleV(busca.pos, 2, LIGHTGRAY);
      if (!pegouC) DrawCircleV(corta.pos, 4, WHITE);
    }
    if (!pegouB && Vector2Distance(busca.pos, faisca) < 8) pegouB = true, std::println("buscando: {:.1f} s", q / 60.0f);
    if (!pegouC && Vector2Distance(corta.pos, faisca) < 8) pegouC = true, std::println("interceptando: {:.1f} s", q / 60.0f);
  }
  EndDrawing();
  while (!WindowShouldClose()) { BeginDrawing(); EndDrawing(); }
  CloseWindow();
}
```

O resultado:

```text saída
interceptando: 4.3 s
buscando: 5.4 s

    :
   .#@#=.: :... .                                         -
      -*%+:       .. : :                                  :
         -*%=:            : :                             :
            -+*=.              . .                        -
               =*%-.              . :                     -
                  +#%:                 :                  -
                     +%+:               ...               -
                       :*#=.               :.             :
                         .=#*:                .           :
                            :*%=.              ..         -
                              .-#*-              :        -
                                 :*#=.            :       -
                                    =#*.           ..     :
                                      :#*-          ..    :
                                        :+#-.        .    -
                                           =%*        :.  -
                                             -#+.      :  -
                                               -%*.     : -
                                                 =#+    . :
                                                  .+%-   .:
```

O traço grosso é quem interceptou: quase uma reta. O fino fez uma curva longa, sempre apontando para onde o Faísca **estava**.

## Somar comportamentos

Seguir o caminho **e** desviar do colega **e** não cair no buraco: cada um dá a sua velocidade desejada, e você soma com pesos.

| Jeito de juntar | Como fica |
| --- | --- |
| Soma com pesos | Suave, e às vezes dois desejos se cancelam |
| Prioridade | O mais urgente que não for zero decide sozinho |
| Notas por direção | Testa 8 ou 16 direções e escolhe a de melhor nota |

O cancelamento é o defeito famoso: um alvo à frente puxa, uma parede à frente empurra, e o aspirador para no meio, tremendo. A terceira forma, chamada *context steering*, foi criada para isso.

## Vagar sem parecer bêbado

Sortear uma direção nova por quadro faz o personagem tremer. Guarde um **ângulo** e some a ele um sorteio pequeno a cada passo. O rumo muda devagar, e o passeio parece ter intenção.

> [!nao] E a busca de caminho?
>
> Os dois trabalham juntos. O [A*](/conceitos/busca-de-caminho-em-jogos) ou a [NavMesh](/conceitos/navmesh-em-jogos) dá os pontos, e o steering leva de um ao próximo. Sozinho, ele fica preso em qualquer parede em forma de U.

> [!atencao] Força demais apaga a curva
>
> Com `maxForca` altíssima, o personagem vira na hora e todo o efeito some. É a relação entre ela e `maxVel` que diz se aquilo é uma mosca ou um caminhão.
