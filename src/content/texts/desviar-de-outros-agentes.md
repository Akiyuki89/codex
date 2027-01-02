> [!definicao]
>
> O **desvio local** (em inglês, *local avoidance*) é o ajuste de rota para não esbarrar em **quem também se mexe**. A busca de caminho olha o mapa inteiro, uma vez. O desvio olha os vizinhos, a cada quadro, e muda a velocidade só um pouco.

> [!analogia] A dança na calçada
>
> Duas pessoas vêm de frente na calçada. Uma vai para a direita, a outra também. As duas corrigem para a esquerda, juntas, e param rindo. Quando dá certo, é porque as duas perceberam **de longe** e cada uma cedeu **meio passo**, para lados que não se cruzam. Ninguém parou, e quem olha nem nota que houve um desvio.

```animacao
danca-na-calcada-cpp
```

## Empurrar depois não resolve

O primeiro remédio de todo mundo é separar quem está sobreposto. Funciona como rede de segurança, e a cena fica feia: os aspiradores se encostam, tremem e se empurram. Uma pessoa não faz isso, porque **prevê**.

## Quando vamos ficar mais perto?

Pense no outro visto do seu banco. A posição dele em relação a você é `p`, e a velocidade em relação à sua é `v`. O instante em que a distância fica mínima sai de uma conta:

**t = −(p · v) ÷ (v · v)**

Exemplo em uma linha só: o outro está a 100 pontos e se aproxima a 50 por segundo. p = 100, v = -50. t = −(−5.000) ÷ 2.500 = **2 segundos**. Se t dá negativo, vocês já estão se afastando, e não há o que fazer.

Depois, calcule **onde** cada um estará nesse instante. Se a distância for menor que o espaço dos dois, empurre para o lado oposto. Quanto mais perto o encontro, mais forte.

```cpp desvio.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <vector>

struct Robo { Vector2 pos, vel, destino; };
constexpr float ESPACO = 30, RAPIDEZ = 60, HORIZONTE = 2;      // pontos, pontos/s, segundos

inline Vector2 desviar(const Robo& eu, const std::vector<Robo>& todos) {
  Vector2 empurrao{};
  for (const Robo& outro : todos) {
    if (&outro == &eu) continue;
    Vector2 p = outro.pos - eu.pos, v = outro.vel - eu.vel;
    float v2 = Vector2LengthSqr(v);
    if (v2 < 1) continue;                                      // andam juntos: não vão se cruzar
    float t = -Vector2DotProduct(p, v) / v2;
    if (t < 0 || t > HORIZONTE) continue;                      // já passou, ou ainda está longe
    Vector2 la = p + v * t;                                    // onde ele estará, visto de mim
    float d = Vector2Length(la);
    if (d > ESPACO) continue;
    Vector2 lado = d > 1 ? la * (-1 / d)                       // para longe do encontro
                         : Vector2Normalize({-p.y, p.x});      // de frente: todos pela mesma mão
    empurrao += lado * (150 * (1 - t / HORIZONTE));
  }
  return empurrao;
}
```

A linha do "de frente" é o desempate. Com os dois na mesma reta, não há lado melhor, e a conta daria zero. A regra fixa funciona como a mão da rua: cada um sai para o **seu** mesmo lado, e eles se cruzam.

## Doze trocam de lugar

Doze aspiradores em roda, cada um querendo ir para o ponto oposto. Todos se encontram no centro:

```cpp main.cpp
#include <algorithm>
#include <print>
#include "desvio.h"

float simular(std::vector<Robo> r, bool desvia, bool desenha = false) {
  const float dt = 1 / 60.0f;
  float menor = 1e9f;
  for (int q = 0; q < 480; ++q) {
    const std::vector<Robo> antes = r;                         // todos decidem olhando a mesma foto
    for (std::size_t i = 0; i < r.size(); ++i) {
      Vector2 quer = Vector2ClampValue((antes[i].destino - antes[i].pos) * 2, 0, RAPIDEZ);
      if (desvia) quer = Vector2ClampValue(quer + desviar(antes[i], antes), 0, RAPIDEZ);
      r[i].vel = Vector2MoveTowards(antes[i].vel, quer, 300 * dt);
      r[i].pos += r[i].vel * dt;
      if (desenha && q % 5 == 0) DrawCircleV(r[i].pos, i % 3 == 0 ? 3 : 1, i % 3 == 0 ? WHITE : GRAY);
    }
    for (std::size_t i = 0; i < r.size(); ++i)
      for (std::size_t j = i + 1; j < r.size(); ++j) menor = std::min(menor, Vector2Distance(r[i].pos, r[j].pos));
  }
  return menor;
}

int main() {
  InitWindow(320, 180, "Roda");
  std::vector<Robo> roda;
  for (int i = 0; i < 12; ++i) {
    Vector2 p = Vector2Rotate({85, 0}, 2 * PI * i / 12);
    roda.push_back({Vector2{160, 90} + p, {}, Vector2{160, 90} - p});
  }
  std::println("menor distância sem desvio: {:.1f}", simular(roda, false));
  BeginDrawing();
  ClearBackground(BLACK);
  std::println("menor distância com desvio: {:.1f}", simular(roda, true, true));
  EndDrawing();
  while (!WindowShouldClose()) { BeginDrawing(); EndDrawing(); }
  CloseWindow();
}
```

O resultado:

```text saída
menor distância sem desvio: 0.3
menor distância com desvio: 22.1
                                   +*
                                  .@*%-
                          ..     .@: .#+     .
                                 #+    -%:
                            ...-+@+==-::-#+
                    .      :+#**@:..::--=*@#:       .
                        .=*+- =%-          -#%-    .
                      =**:  :%*....          =@:
                   -*#=     %-         .      =@#+-
                :*%+. :    :@                  +*-%@%@@%-
                :-=**+=..   %=                -%%=:  :--=-
                      :-***+*@-.          :+#+-%=.
                         .  .+@***+--=+***+:  +# .
                              **  .:--.      **
                    .          %-          -%+    ..
                 .           ..:@:      :=%+:
                                :%.   :##:
                                 =% :#+.
                        ..        +%@:        .
                                   *+
```

Os traços mais fortes são quatro dos doze. Sem ninguém combinar nada, o grupo formou uma **rotatória**. Com aspiradores de 20 pontos de largura, 22 de distância quer dizer que nenhum encostou no outro. Sem o desvio, todos passaram pelo mesmo ponto, um por cima do outro.

## As versões de biblioteca

| Nome | Ideia |
| --- | --- |
| **RVO** | Cada um assume metade da responsabilidade pelo desvio |
| **ORCA** | Transforma cada vizinho em uma faixa de velocidades proibidas e escolhe a melhor fora delas |
| **Detour Crowd** | O pacote do Recast: caminho, desvio e separação juntos |

Para dezenas de personagens, a previsão deste artigo atende bem. Para milhares em praça apertada, procure uma implementação de ORCA. Nos dois casos, não compare todos com todos: use uma [grade](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp) e olhe só os vizinhos.

## Detalhes que fazem parecer gente

- **Prioridade**: o chefe não desvia, os pequenos desviam dele.
- **Quem está parado** conta como obstáculo, com velocidade zero.
- **Porta estreita**: ninguém desvia dentro dela. Uma fila com vez resolve melhor.

> [!nao] Uma foto para todos
>
> A cópia `antes` garante que todos decidem com as mesmas informações. Sem ela, o segundo da lista reage ao passo novo do primeiro, e o resultado depende da ordem. É a ideia do [double buffer](/conceitos/double-buffer-ler-um-escrever-no-outro-em-cpp).

> [!atencao] Desvio que empurra para a parede
>
> A conta olha colegas, e não o mapa. Depois de somar tudo, a [colisão](/conceitos/controlador-de-personagem-com-colisao) continua tendo a palavra final sobre a posição.
