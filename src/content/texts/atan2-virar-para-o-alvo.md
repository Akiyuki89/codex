> [!definicao]
>
> **atan2** é a função que recebe um caminho (x, y) e responde **em que ângulo** ele aponta. Ela desfaz o que seno e cosseno fazem. É a conta por trás de toda torreta que mira em você.

> [!analogia] O girassol
>
> O girassol não sabe o nome do ângulo em que o sol está. Ele percebe que o sol está **mais para lá e um pouco acima** e vai virando a cabeça, devagar, pelo lado mais perto. Nunca dá a volta inteira para olhar algo que está logo ao lado.

```animacao
girassol-cpp
```

## Por que não dividir y por x

O ângulo depende da inclinação, y ÷ x. Mas essa divisão esconde informação:

- alvo em (3, 3): 3 ÷ 3 = **1**
- alvo em (-3, -3): -3 ÷ -3 = **1**

Um está à direita e abaixo, o outro à esquerda e acima, e a divisão deu igual. E um alvo bem em cima tem x zero: divisão por zero. `atan2` recebe os dois números **separados**, olha os sinais e acerta os quatro lados.

```cpp mira.cpp
#include <cmath>
#include <numbers>
#include <print>

int main() {
  const float graus = 180 / std::numbers::pi_v<float>;
  struct { float x, y; const char* onde; } alvos[]{
      {3, 0, "direita"}, {3, 3, "direita, abaixo"}, {0, 3, "embaixo"},
      {-3, 0, "esquerda"}, {-3, -3, "esquerda, acima"}, {0, -3, "em cima"}};
  for (auto [x, y, onde] : alvos)
    std::println("({:>2}, {:>2}) {:<16} -> {:>4.0f} graus", x, y, onde, std::atan2(y, x) * graus);
}
```

```bash
g++ -std=c++23 mira.cpp -o mira && ./mira
```

```text saída
( 3,  0) direita          ->    0 graus
( 3,  3) direita, abaixo  ->   45 graus
( 0,  3) embaixo          ->   90 graus
(-3,  0) esquerda         ->  180 graus
(-3, -3) esquerda, acima  -> -135 graus
( 0, -3) em cima          ->  -90 graus
```

A metade de cima da tela vem com sinal negativo. `-135` e `225` são o mesmo lado, contado para um sentido ou para o outro.

## Girar aos poucos

Uma torreta que vira **na hora** não dá chance a ninguém. Queremos girar, digamos, 90 graus por segundo. Aí surge a armadilha: ela aponta para 170 graus e o alvo está em -170. A diferença direta é -340, quase uma volta inteira. Só que os dois estão a **20 graus** um do outro.

A cura é trazer a diferença para o intervalo entre -180 e 180:

- -340 + 360 = **20**. Gira 20 para a frente, pelo lado curto.

`std::remainder(d, volta)` faz essa conta em uma chamada:

```cpp torreta.cpp
#include <algorithm>
#include <cmath>
#include <print>

// Em graus, para ficar fácil de conferir.
float menorGiro(float de, float para) { return std::remainder(para - de, 360.0f); }

float girar(float atual, float alvo, float maximo) {
  return atual + std::clamp(menorGiro(atual, alvo), -maximo, maximo);
}

int main() {
  std::println("de 170 a -170: {}", menorGiro(170, -170));
  std::println("de 10 a 350:   {}", menorGiro(10, 350));
  float torre = 170;
  for (int q = 1; q <= 4; ++q) {
    torre = girar(torre, -170, 6);                     // no máximo 6 graus por passo
    std::println("passo {}: {}", q, torre);
  }
}
```

```bash
g++ -std=c++23 torreta.cpp -o torreta && ./torreta
```

```text saída
de 170 a -170: 20
de 10 a 350:   -20
passo 1: 176
passo 2: 182
passo 3: 188
passo 4: 190
```

Ela passou de 180 e parou em 190, que é o mesmo lado que -170. O `clamp` cuida do final: o último giro é só o que faltava.

## Apontar o desenho

Com a raylib, o giro de um desenho é em graus:

```cpp
Vector2 ate = GetMousePosition() - torre.pos;             // operadores do raymath.h
float anguloGraus = std::atan2(ate.y, ate.x) * RAD2DEG;
DrawTexturePro(arte, origem, destino, meio, anguloGraus, WHITE);
```

Isso supõe que a figura foi desenhada **apontando para a direita**, que é o ângulo zero. Se o artista fez o foguete de bico para cima, some 90.

## Quando não usar

Para fazer uma bala ir até o alvo, o ângulo é um desvio inútil:

| Jeito | Passos |
| --- | --- |
| Pelo ângulo | `atan2`, depois `cos`, depois `sin`, depois multiplicar |
| Pelo vetor | `normalizar(alvo - eu) * rapidez` |

O segundo é mais curto, mais rápido e funciona igual em 3D. Use `atan2` quando o **ângulo em si** interessa: girar um desenho, limitar o giro, mostrar uma bússola.

> [!atencao] x e y trocados
>
> A função se chama `atan2(y, x)`, com o **y primeiro**, ao contrário de tudo o mais. Se a torreta mira no lugar errado, mas acerta na diagonal, é essa troca.
