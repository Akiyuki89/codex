> [!definicao]
>
> Um **raio** é uma linha que sai de um ponto e segue em uma direção. Qualquer lugar dele é **origem + direção × t**, em que t é a distância andada. Achar uma **interseção** é descobrir em que t o raio encosta em alguma coisa.

> [!analogia] O alarme do museu
>
> No museu, um feixe de luz atravessa a sala na altura do joelho. Ele sai de um ponto e vai reto até encostar em algo. Se alguém entra na frente, o feixe **para antes**, e o alarme percebe pela distância. Não importa quem é a pessoa: importa **a quantos metros** a luz parou.

```animacao
alarme-do-museu-cpp
```

## Plano: uma divisão

Um **plano** é um chão ou uma parede sem fim. Ele é descrito pela normal n e por um ponto p qualquer dele.

O raio sai de (0, 6, 0) e desce na diagonal: direção (0,8, -0,6, 0). O chão está na altura 0.

- Falta descer 6. Cada passo desce 0,6.
- t = 6 ÷ 0,6 = **10**. O toque é em (0,8 × 10, 0, 0) = **(8, 0, 0)**.

Se a direção não desce nada, o raio é paralelo ao chão e nunca toca: a divisão seria por zero.

## Esfera: Pitágoras

O raio sai de (0, 0, 0) para a direita. A bola está em (10, 1, 0), com raio 2.

1. Andando pelo raio, qual é o ponto mais perto do centro? A projeção: **10**.
2. A que distância do centro ele passa? **1**. É menor que o raio 2, então toca.
3. Do ponto mais perto até a casca: √(2² − 1²) = √3 ≈ **1,73**.
4. O primeiro toque é antes: 10 − 1,73 = **8,27**. A saída é em 11,73.

## Caixa: fatias

Uma caixa sem rotação é o encontro de três fatias, uma por eixo. Em cada eixo, anote quando o raio **entra** e quando **sai** da fatia. Ele está dentro da caixa quando está dentro das três ao mesmo tempo:

- entrada na caixa = a **maior** das entradas;
- saída = a **menor** das saídas;
- se a entrada vier depois da saída, ele passou por fora.

## As três em C++

```cpp raio.h
#pragma once
#include <algorithm>
#include <cmath>
#include <optional>

struct V3 {
  float x = 0, y = 0, z = 0;
  friend V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
  friend V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
  friend V3 operator*(V3 a, float n) { return {a.x * n, a.y * n, a.z * n}; }
};
inline float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

struct Raio {
  V3 origem, direcao;                                  // direção com tamanho 1
  V3 em(float t) const { return origem + direcao * t; }
};
using Toque = std::optional<float>;                    // a distância, ou nada

inline Toque comPlano(const Raio& r, V3 ponto, V3 normal) {
  float aproxima = escalar(r.direcao, normal);
  if (std::abs(aproxima) < 1e-6f) return std::nullopt;            // paralelo
  float t = escalar(ponto - r.origem, normal) / aproxima;
  return t >= 0 ? Toque{t} : std::nullopt;                        // atrás não conta
}

inline Toque comEsfera(const Raio& r, V3 centro, float raio) {
  V3 ate = centro - r.origem;
  float perto = escalar(ate, r.direcao);
  float fora2 = escalar(ate, ate) - perto * perto;                // distância ao centro, ao quadrado
  if (fora2 > raio * raio) return std::nullopt;
  float meio = std::sqrt(raio * raio - fora2);
  if (perto + meio < 0) return std::nullopt;                      // a bola inteira ficou para trás
  return std::max(0.0f, perto - meio);                            // 0: já estava dentro
}

inline Toque comCaixa(const Raio& r, V3 menor, V3 maior) {
  float entra = 0, sai = INFINITY;
  const float o[]{r.origem.x, r.origem.y, r.origem.z}, d[]{r.direcao.x, r.direcao.y, r.direcao.z};
  const float a[]{menor.x, menor.y, menor.z}, b[]{maior.x, maior.y, maior.z};
  for (int i = 0; i < 3; ++i) {
    if (std::abs(d[i]) < 1e-6f) {                                 // não anda neste eixo
      if (o[i] < a[i] || o[i] > b[i]) return std::nullopt;
      continue;
    }
    float t1 = (a[i] - o[i]) / d[i], t2 = (b[i] - o[i]) / d[i];
    entra = std::max(entra, std::min(t1, t2));
    sai = std::min(sai, std::max(t1, t2));
  }
  return entra <= sai ? Toque{entra} : std::nullopt;
}
```

```cpp usa.cpp
#include <print>
#include "raio.h"

void mostrar(const char* nome, const Raio& r, Toque t) {
  if (!t) { std::println("{:<22} não toca", nome); return; }
  V3 p = r.em(*t);
  std::println("{:<22} t = {:>5.2f} em ({:.2f}, {:.2f}, {:.2f})", nome, *t, p.x, p.y, p.z);
}

int main() {
  Raio desce{{0, 6, 0}, {0.8f, -0.6f, 0}}, reto{{0, 0, 0}, {1, 0, 0}}, tras{{0, 0, 0}, {-1, 0, 0}};
  mostrar("chão", desce, comPlano(desce, {}, {0, 1, 0}));
  mostrar("chão, raio paralelo", reto, comPlano(reto, {0, -1, 0}, {0, 1, 0}));
  mostrar("bola", reto, comEsfera(reto, {10, 1, 0}, 2));
  mostrar("bola, raio para trás", tras, comEsfera(tras, {10, 1, 0}, 2));
  mostrar("caixa", reto, comCaixa(reto, {4, -1, -1}, {6, 1, 1}));
  mostrar("caixa mais alta", reto, comCaixa(reto, {4, 2, -1}, {6, 3, 1}));
}
```

```bash
g++ -std=c++23 usa.cpp -o usa && ./usa
```

```text saída
chão                   t = 10.00 em (8.00, 0.00, 0.00)
chão, raio paralelo    não toca
bola                   t =  8.27 em (8.27, 0.00, 0.00)
bola, raio para trás   não toca
caixa                  t =  4.00 em (4.00, 0.00, 0.00)
caixa mais alta        não toca
```

Os números são os mesmos da conta à mão. Devolver [std::optional](/conceitos/optional-variant-e-expected-em-cpp) obriga quem usa a perguntar "tocou?" antes de ler a distância.

## No jogo

| Situação | Como usar |
| --- | --- |
| Tiro instantâneo | O menor t entre todos os alvos |
| O aspirador vê o Faísca? | Raio até ele: se uma parede tem t menor, não vê |
| Altura do chão embaixo do herói | Raio para baixo, com plano ou caixas |
| Sombra de uma luz | Raio do ponto até a luz: bateu em algo, está na sombra |

Primeiro teste com uma esfera ou caixa que **envolve** o objeto. Só se ela for tocada vale a pena olhar os triângulos do modelo. A raylib traz essas contas em `GetRayCollisionSphere`, `GetRayCollisionBox` e `GetRayCollisionTriangle`.

> [!nao] E a caixa girada?
>
> Traga o raio para o espaço da caixa, com a transformação ao contrário. Lá dentro ela é uma caixa reta, e a conta é a mesma. Veja [Translação, rotação e escala](/conceitos/translacao-rotacao-e-escala).

> [!atencao] Direção sem normalizar
>
> Se a direção tem tamanho 3, o t continua achando o ponto certo, mas deixa de ser a distância em metros, e a conta da esfera, que supõe tamanho 1, erra. Normalize ao **criar** o raio.
