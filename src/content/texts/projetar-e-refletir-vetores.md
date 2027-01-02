> [!definicao]
>
> **Projetar** é perguntar quanto de um movimento vai em **uma direção escolhida**. **Refletir** é devolver o movimento como um espelho. As duas contas saem do produto escalar, e com elas uma parede pode estar inclinada do jeito que quiser.

> [!analogia] A sombra do cabo de vassoura
>
> Ao meio-dia, segure um cabo de vassoura inclinado. A **sombra** no chão é mais curta que o cabo: é só a parte dele que vai "ao longo do chão". A outra parte, a que vai para cima, não aparece. Projetar é achar a sombra.

```animacao
sombra-do-cabo-de-vassoura-cpp
```

## Dividir em dois pedaços

Uma bola desce com velocidade (3, 4): 3 para a direita e 4 para baixo. O chão é reto. A **normal** dele, a direção em pé, é (0, -1), para cima na tela.

1. Quanto vai na direção da normal? Escalar: 3 × 0 + 4 × (-1) = **-4**. O sinal negativo diz que ela vai **contra** o chão.
2. Esse pedaço, como vetor: (0, -1) × -4 = **(0, 4)**.
3. O que sobra é (3, 4) − (0, 4) = **(3, 0)**, o pedaço que corre ao longo do chão.

Pronto: o movimento está dividido. Agora é só escolher o que fazer com o pedaço que bate.

| Tirar o pedaço da normal | Resultado | Efeito |
| --- | --- | --- |
| Uma vez | (3, 0) | **Desliza** |
| Duas vezes | (3, -4) | **Quica**, igual a um espelho |
| Uma vez e meia | (3, -2) | Quica perdendo força |

Uma fórmula só dá conta das três: **v − n × (v · n) × (1 + quique)**. Quique 0 desliza, 1 é a bola perfeita, 0,5 é uma bola murcha.

## Em C++

```cpp bate.cpp
#include <cmath>
#include <print>

struct V2 {
  float x = 0, y = 0;
  friend V2 operator-(V2 a, V2 b) { return {a.x - b.x, a.y - b.y}; }
  friend V2 operator*(V2 a, float n) { return {a.x * n, a.y * n}; }
};
float escalar(V2 a, V2 b) { return a.x * b.x + a.y * b.y; }

// n precisa ter tamanho 1. quique: 0 desliza, 1 devolve tudo.
V2 bater(V2 v, V2 n, float quique) {
  float contra = escalar(v, n);
  if (contra >= 0) return v;                    // já está se afastando: não mexe
  return v - n * (contra * (1 + quique));
}

int main() {
  const V2 chao{0, -1};
  const V2 rampa{-std::sqrt(0.5f), -std::sqrt(0.5f)};         // 45 graus, sobe para a direita
  for (float q : {0.0f, 0.5f, 1.0f}) {
    V2 a = bater({3, 4}, chao, q), b = bater({4, 0}, rampa, q);
    std::println("quique {:.1f}: no chão ({:.1f}, {:.1f})   na rampa ({:.1f}, {:.1f})", q, a.x, a.y, b.x, b.y);
  }
  V2 saindo = bater({3, -4}, chao, 1);
  std::println("quem já sobe não é mexido: ({}, {})", saindo.x, saindo.y);
}
```

```bash
g++ -std=c++23 bate.cpp -o bate && ./bate
```

```text saída
quique 0.0: no chão (3.0, 0.0)   na rampa (2.0, -2.0)
quique 0.5: no chão (3.0, -2.0)   na rampa (1.0, -3.0)
quique 1.0: no chão (3.0, -4.0)   na rampa (0.0, -4.0)
quem já sobe não é mexido: (3, -4)
```

Olhe a coluna da rampa. Quem chegou andando reto para a direita, com quique 1, saiu **direto para cima**. Com quique 0, subiu a rampa deslizando, com a velocidade dividida entre os dois eixos. Nenhum caso especial para inclinação.

## Veja o ricochete

Esta bola quica dentro de uma sala com um espelho inclinado no canto. Cada ponto é um instante:

```cpp sala.cpp
#include <raylib.h>
#include <raymath.h>

int main() {
  InitWindow(320, 160, "Ricochete");
  Vector2 p{30, 130}, v{200, 0};
  const Vector2 quina{240, 160}, n = Vector2Normalize({-1, -1});   // rampa de (240,160) a (320,80)
  BeginDrawing();
  ClearBackground(BLACK);
  DrawLineEx({240, 160}, {320, 80}, 4, WHITE);
  for (int q = 0; q < 110; ++q) {
    p += v * (1.0f / 60);
    if (Vector2DotProduct(p - quina, n) < 5 && Vector2DotProduct(v, n) < 0) v = Vector2Reflect(v, n);
    if (p.y < 5) v.y = -v.y * 0.5f;                                // o teto devolve só metade
    v.y += 60 * (1.0f / 60);                                       // gravidade fraca
    if (q % 4 == 0) DrawCircleV(p, 3, YELLOW);
  }
  EndDrawing();
  while (!WindowShouldClose()) { BeginDrawing(); EndDrawing(); }
  CloseWindow();
}
```

O resultado:

```text saída

                                         =
                                          +
                                           +
                                           .-
                                            ..
                                            .-
                                             .=
                                              :-                      ==
                                               :.                   ==
                                                .                 ==
                                                -:              ==
                                                 =.           ++
       +  +  =  =  -  .                           .         ==
                   .  :  =  +  +  -               -       ==
                                  .  =  =  -       +    ==
                                           .  =  +  . ==
```

Ela veio da esquerda, bateu na rampa e subiu. A raylib traz a conta pronta em `Vector2Reflect`, no arquivo `raymath.h`. Com ela, o ponto "está do outro lado da rampa" também é um escalar: a distância até a linha, medida na direção da normal.

## Outros usos da sombra

- **Andar na ladeira:** projete a velocidade na direção da ladeira, para o herói não quicar ao descer.
- **Quanto falta na pista:** projete a posição do carro na direção da reta.
- **Ponto mais próximo em um segmento:** a projeção, presa entre as duas pontas. Veja [Distância de ponto a segmento](/conceitos/distancia-de-ponto-a-segmento).

> [!atencao] Refletir duas vezes
>
> Se a bola ainda estiver dentro da parede no quadro seguinte, uma segunda reflexão a joga de volta para dentro, e ela fica tremendo. A linha `if (contra >= 0) return v` evita isso: só reflete quem vai **contra** a parede.
