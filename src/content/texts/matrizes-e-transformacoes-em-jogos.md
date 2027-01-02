> [!definicao]
>
> Em jogos, uma **matriz** é uma tabela pequena de números que guarda uma **transformação**: mover, girar, esticar, ou tudo isso junto. Você passa um ponto por ela e recebe o ponto no lugar novo.

> [!analogia] O desenho na borracha esticada
>
> Desenhe um quadriculado em uma folha de borracha e um rosto por cima. Agora puxe, torça, arraste a folha. **Não é preciso dizer o que acontece com cada traço do rosto**: se você sabe para onde foram as duas linhas principais do quadriculado, sabe onde foi parar todo o resto. A matriz anota só essas duas linhas.

```animacao
desenho-na-borracha-cpp
```

## As colunas contam a história

A seta do x é (1, 0). A seta do y é (0, 1). Gire a folha 90 graus no sentido do relógio, com o y para baixo: a seta do x passa a apontar para baixo, **(0, 1)**, e a do y para a esquerda, **(-1, 0)**. Ponha cada uma em uma **coluna**:

| | coluna do x | coluna do y |
| --- | --- | --- |
| x novo | 0 | -1 |
| y novo | 1 | 0 |

Para achar onde foi parar o ponto (3, 2): são 3 passos na seta do x e 2 na do y.

3 × (0, 1) + 2 × (-1, 0) = (0, 3) + (-2, 0) = **(-2, 3)**

Multiplicar matriz por ponto é só isso. Se quiser a regra completa, ela está em [Matriz de uma transformação](/conceitos/matriz-de-uma-transformacao).

## E mover de lugar?

Com duas colunas, o ponto (0, 0) nunca sai do zero: 0 passos em cada seta. Para arrastar a folha falta uma coluna, a do **deslocamento**. Para a conta fechar, todo ponto ganha um terceiro número, 1, que diz "some o deslocamento uma vez". As direções levam 0 ali, porque uma direção não muda de lugar.

Por isso a tabela de 2D é **3 por 3**, e a de 3D, **4 por 4**. O truque tem nome: [coordenadas homogêneas](/conceitos/coordenadas-homogeneas).

```cpp matriz.h
#pragma once
#include <cmath>
#include <numbers>

struct V2 { float x = 0, y = 0; };

// Três colunas: seta do x, seta do y, deslocamento. A última linha é sempre 0 0 1.
struct M3 {
  V2 x{1, 0}, y{0, 1}, d{0, 0};
};

inline V2 ponto(const M3& m, V2 p) {
  return {m.x.x * p.x + m.y.x * p.y + m.d.x, m.x.y * p.x + m.y.y * p.y + m.d.y};
}
inline V2 direcao(const M3& m, V2 v) {                    // ignora o deslocamento
  return {m.x.x * v.x + m.y.x * v.y, m.x.y * v.x + m.y.y * v.y};
}
inline M3 operator*(const M3& a, const M3& b) {           // primeiro b, depois a
  return {direcao(a, b.x), direcao(a, b.y), ponto(a, b.d)};
}

inline M3 mover(float x, float y) { return {{1, 0}, {0, 1}, {x, y}}; }
inline M3 escalar(float x, float y) { return {{x, 0}, {0, y}, {0, 0}}; }
inline M3 girar(float graus) {
  float a = graus * std::numbers::pi_v<float> / 180, c = std::cos(a), s = std::sin(a);
  return {{c, s}, {-s, c}, {0, 0}};
}
```

Olhe a multiplicação de duas matrizes: ela pega as colunas de `b` e passa cada uma por `a`. Ou seja, pergunta "depois da segunda transformação, onde foram parar as setas da primeira?".

## Juntar em uma só

O Faísca é desenhado em volta do ponto (0, 0), com a antena em (0, -10). Ele precisa crescer 2 vezes, girar 90 graus e ir para (100, 50):

```cpp usa.cpp
#include <array>
#include <print>
#include "matriz.h"

int main() {
  M3 tudo = mover(100, 50) * girar(90) * escalar(2, 2);   // lê-se da direita para a esquerda

  const std::array<V2, 3> desenho{{{0, 0}, {0, -10}, {6, 4}}};   // centro, antena, pé
  for (V2 p : desenho) {
    V2 r = ponto(tudo, p);
    std::println("({:>2}, {:>3}) -> ({:.0f}, {:.0f})", p.x, p.y, r.x, r.y);
  }
  auto r = [](float v) { return int(std::round(v)); };
  std::println("colunas: x({}, {}) y({}, {}) d({}, {})", r(tudo.x.x), r(tudo.x.y), r(tudo.y.x),
               r(tudo.y.y), r(tudo.d.x), r(tudo.d.y));
}
```

```bash
g++ -std=c++23 usa.cpp -o usa && ./usa
```

```text saída
( 0,   0) -> (100, 50)
( 0, -10) -> (120, 50)
( 6,   4) -> (92, 62)
colunas: x(0, 2) y(-2, 0) d(100, 50)
```

Confira a antena: (0, -10) dobra para (0, -20), gira para (20, 0) e vai para (120, 50). Um modelo com 50 mil pontos não faz três passos para cada um: faz **uma** multiplicação, com a matriz já juntada. É nisso que a placa de vídeo é boa.

## Três combinados que confundem

| Combinado | Variações |
| --- | --- |
| Ordem da leitura | Com ponto à direita (`M * p`), a última da linha age primeiro |
| Memória | OpenGL e GLM guardam **coluna** por coluna; DirectX costuma usar linha por linha |
| Lado do ponto | Em alguns livros o ponto fica à esquerda, e tudo se inverte |

Se um objeto aparece girando em volta do lugar errado, quase sempre é a **ordem**. Se aparece todo retorcido, é a **memória**: a tabela foi lida deitada.

> [!atencao] Girar a matriz pouco a pouco
>
> Multiplicar a matriz do quadro anterior por um giro pequeno, para sempre, acumula arredondamento, e o herói entorta. Guarde posição, ângulo e escala em separado e **monte a matriz de novo** a cada quadro.
