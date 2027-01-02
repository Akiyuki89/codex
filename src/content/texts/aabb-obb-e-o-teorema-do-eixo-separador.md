> [!definicao]
>
> **AABB** é a caixa que nunca gira, sempre alinhada com a tela. **OBB** é a caixa que gira com o objeto. O **teorema do eixo separador**, ou **SAT**, responde se duas formas convexas se tocam: se existe **uma** direção em que há um vão entre elas, não se tocam.

> [!analogia] A folha de papel entre dois blocos
>
> Seu Tião quer saber se dois blocos de madeira se encostam. Ele tenta passar uma **folha de papel reta** entre os dois. Passou? Estão separados, e não importa como. Não passou em nenhuma posição? Encostaram. Ele também não testa todas as posições do mundo: deita a folha **ao longo de cada lado** dos blocos, e isso dá conta.

```animacao
folha-entre-os-blocos-cpp
```

## A sombra em uma direção

Ilumine as duas formas de lado e olhe a sombra de cada uma na parede. Cada sombra é um trecho, com começo e fim. Se há luz **entre** as sombras, a folha de papel passa por ali.

Calcular a sombra é fazer o [produto escalar](/conceitos/produto-escalar-e-produto-vetorial) de cada canto com a direção, e guardar o menor e o maior valor. No caso da AABB as direções são só x e y, e você já fez essa conta em [Bater em retângulos e círculos](/conceitos/bater-em-retangulos-e-circulos). O SAT é a mesma ideia com outras direções.

Em 2D, as direções que precisam ser testadas são as perpendiculares a cada lado das duas formas. Para duas caixas, são quatro no máximo.

```cpp sat.h
#pragma once
#include <algorithm>
#include <cmath>
#include <optional>
#include <vector>

struct Vetor { float x = 0, y = 0; };
inline float escalar(Vetor a, Vetor b) { return a.x * b.x + a.y * b.y; }

using Poligono = std::vector<Vetor>;             // cantos em sentido anti-horário

inline Poligono caixa(Vetor c, float l, float a, float ang) {
  float co = std::cos(ang), se = std::sin(ang);
  Poligono p;
  for (Vetor q : {Vetor{-l, -a}, Vetor{l, -a}, Vetor{l, a}, Vetor{-l, a}})
    p.push_back({c.x + q.x * co - q.y * se, c.y + q.x * se + q.y * co});
  return p;
}

struct Batida { Vetor direcao; float fundo; };   // para onde empurrar e quanto

inline std::optional<Batida> tocam(const Poligono& p, const Poligono& q) {
  Batida menor{{}, 1e9f};
  for (const Poligono* dono : {&p, &q})
    for (size_t i = 0; i < dono->size(); ++i) {
      Vetor a = (*dono)[i], b = (*dono)[(i + 1) % dono->size()];
      float t = std::hypot(b.x - a.x, b.y - a.y);
      Vetor eixo{(b.y - a.y) / t, (a.x - b.x) / t};          // perpendicular ao lado, tamanho 1

      float p0 = 1e9f, p1 = -1e9f, q0 = 1e9f, q1 = -1e9f;    // as duas sombras
      for (Vetor v : p) { float s = escalar(v, eixo); p0 = std::min(p0, s); p1 = std::max(p1, s); }
      for (Vetor v : q) { float s = escalar(v, eixo); q0 = std::min(q0, s); q1 = std::max(q1, s); }

      float cruza = std::min(p1 - q0, q1 - p0);
      if (cruza <= 0) return std::nullopt;                   // há um vão: acabou
      if (cruza < menor.fundo) {
        bool inverte = q1 - p0 < p1 - q0;                    // aponta sempre de p para q
        menor = {inverte ? Vetor{0 - eixo.x, 0 - eixo.y} : eixo, cruza};
      }
    }
  return menor;
}
```

```cpp teste.cpp
#include <print>
#include "sat.h"

int main() {
  Poligono chao = caixa({0, 0}, 2, 0.5f, 0);
  struct Caso { const char* nome; Poligono p; };
  for (const Caso& c : {Caso{"caixa reta, acima", caixa({0, 1.2f}, 0.5f, 0.5f, 0)},
                        Caso{"a mesma, girada 45°", caixa({0, 1.1f}, 0.5f, 0.5f, -0.785f)},
                        Caso{"na quina do chão", caixa({2.45f, 0.8f}, 0.5f, 0.5f, 0.785f)},
                        Caso{"entrando de lado", caixa({2.4f, 0.1f}, 0.5f, 0.5f, 0)}}) {
    if (auto b = tocam(chao, c.p))
      std::println("{:<20} toca: empurrar {:.2f} para ({:.2f}, {:.2f})", c.nome, b->fundo, b->direcao.x, b->direcao.y);
    else
      std::println("{:<20} não toca", c.nome);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
caixa reta, acima    não toca
a mesma, girada 45°  toca: empurrar 0.11 para (0.00, 1.00)
na quina do chão     não toca
entrando de lado     toca: empurrar 0.10 para (1.00, 0.00)
```

O terceiro caso é o interessante. As caixas retas em volta dos dois objetos se cruzam, tanto no x quanto no y, e um teste de AABB diria "toca". O SAT testou também a direção **inclinada** da caixa girada e achou o vão na diagonal.

## Para onde empurrar

Se as sombras se cruzam em todas as direções, as formas estão uma dentro da outra. A direção em que se cruzam **menos** é a saída mais curta. Ela recebe o nome de **normal** da batida, e o tamanho do cruzamento se chama **penetração**. No último caso a caixa entrou 10 centímetros pelo lado, e a resposta foi empurrá-la para a direita, não para cima.

Esses dois valores alimentam toda a [resposta à colisão](/conceitos/resposta-a-colisao-atrito-e-restituicao).

## E com círculos?

Um círculo não tem lados, mas tem uma direção útil: a que vai do centro dele até o **canto mais próximo** do polígono. Some essa direção às do polígono, e a sombra do círculo é `centro ± raio`.

| Par | Direções a testar em 2D | Em 3D |
| --- | --- | --- |
| AABB com AABB | 2 (x e y) | 3 |
| OBB com OBB | 4 | 15 |
| Polígonos de n e m lados | n + m | Cresce depressa |

Os 15 em 3D são 3 faces de uma caixa, 3 da outra e 9 combinações de arestas. Para formas 3D com muitas faces, prefere-se o [GJK](/conceitos/gjk-e-epa-em-jogos).

> [!nao] Comece pela última resposta
>
> Se no quadro passado havia um vão em certa direção, é quase certo que ele continua lá. Guardar a última direção separadora de cada par e testá-la primeiro termina a maioria dos testes em uma conta só.

> [!atencao] Eixo sem normalizar
>
> Se a direção não tiver tamanho 1, a resposta "toca ou não toca" continua certa, e a **penetração** sai errada, multiplicada pelo tamanho do lado. O sintoma é a caixa comprida ser cuspida longe enquanto a pequena funciona. [Normalize](/conceitos/normalizar-e-medir-distancia) o eixo antes de medir.
