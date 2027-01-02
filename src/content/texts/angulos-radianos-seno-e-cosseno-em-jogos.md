> [!definicao]
>
> **Seno** e **cosseno** são duas funções que recebem um ângulo e devolvem números entre -1 e 1. Juntas, dizem onde está um ponto que gira em um círculo de raio 1: o **cosseno é o x** e o **seno é o y**.

> [!analogia] A roda-gigante
>
> Sente na roda-gigante e peça a dois amigos que anotem. Um, no chão, anota quanto você está **para o lado** do centro. Outro, longe, anota quanto você está **acima ou abaixo** dele. Um é o cosseno, o outro é o seno. Você só girou, e os dois viram números indo e voltando.

```animacao
roda-gigante-cpp
```

## Radiano, sem susto

Grau é dividir a volta em 360 fatias. **Radiano** mede o mesmo ângulo de outro jeito: quantos **raios** cabem na parte da borda que você percorreu. Meia volta tem 3,14 raios, o número **pi**.

| Volta | Graus | Radianos |
| --- | --- | --- |
| Um quarto | 90 | 1,57 (pi ÷ 2) |
| Metade | 180 | 3,14 (pi) |
| Três quartos | 270 | 4,71 |
| Inteira | 360 | 6,28 (2 × pi) |

Para converter, multiplique os graus por pi e divida por 180. Exemplo: 60 × 3,1416 ÷ 180 = **1,047**.

Mostre graus para pessoas e faça contas em radianos. A demonstração está em [Radianos](/conceitos/radianos).

## Na tela, o relógio

Com o y para baixo, o ângulo **cresce no sentido do relógio**:

```cpp angulos.cpp
#include <cmath>
#include <numbers>
#include <print>

constexpr float rad(float graus) { return graus * std::numbers::pi_v<float> / 180; }

int main() {
  for (int g : {0, 30, 90, 180, 270})
    std::println("{:>3} graus = {:.2f} rad -> x {:>5.2f}, y {:>5.2f}", g, rad(g), std::cos(rad(g)), std::sin(rad(g)));
  std::println("sin(90) sem converter: {:.2f}", std::sin(90.0f));
}
```

```bash
g++ -std=c++23 angulos.cpp -o angulos && ./angulos
```

```text saída
  0 graus = 0.00 rad -> x  1.00, y  0.00
 30 graus = 0.52 rad -> x  0.87, y  0.50
 90 graus = 1.57 rad -> x -0.00, y  1.00
180 graus = 3.14 rad -> x -1.00, y -0.00
270 graus = 4.71 rad -> x  0.00, y -1.00
sin(90) sem converter: 0.89
```

Zero aponta para a direita, 90 para baixo, 180 para a esquerda, 270 para cima. Um `-0.00` na tela é zero mesmo: sobrou um pedacinho minúsculo da conta, assunto de [Ponto flutuante e precisão](/conceitos/ponto-flutuante-e-precisao).

A última linha é o engano de todo mundo na primeira semana: passar graus. O programa não reclama, só dá um número sem sentido.

## Baterias em órbita

Para pôr coisas em círculo: **centro + (cosseno, seno) × raio**. Oito baterias, 45 graus entre elas:

```cpp orbita.cpp
#include <raylib.h>
#include <cmath>

int main() {
  InitWindow(320, 200, "Órbita");
  SetTargetFPS(60);
  float tempo = 0;
  while (!WindowShouldClose()) {
    tempo += GetFrameTime();
    const Vector2 centro{160, 100};
    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangle(centro.x - 10, centro.y - 10, 20, 20, YELLOW);
    for (int i = 0; i < 8; ++i) {
      float a = i * (2 * PI / 8) + tempo * 0.5f;         // meio radiano por segundo
      Vector2 p{centro.x + std::cos(a) * 80, centro.y + std::sin(a) * 80};
      DrawCircleV(p, i == 0 ? 9 : 5, i == 0 ? WHITE : GREEN);
    }
    EndDrawing();
  }
  CloseWindow();
}
```

Depois de um segundo, a bola maior já desceu um pouco, no sentido do relógio:

```text saída

                          .=.          :.
                                       :.

                 ..
                 -:
                                              .-
                                               .
                              %%%%
                              %%%%
                .
                -.
                                            +@@+
                                            :**-

                       .:
                       .:          .=.
```

Some uma fração do tempo ao ângulo e a roda gira. Troque o 80 por um número que muda, e vira espiral. Use raios diferentes para x e y, e vira elipse.

## O balanço

O seno do tempo vai e volta entre -1 e 1, desacelerando nas pontas como um balanço de parque:

```cpp
float altura = base + std::sin(tempo * 3) * 6;      // flutua 6 pontos para cima e para baixo
```

| Mexa em | Muda |
| --- | --- |
| O número que multiplica **fora** | O tamanho do balanço |
| O número que multiplica **dentro** | A pressa |
| O que se soma **dentro** | Em que ponto começa |

Uma fila de moedas com `std::sin(tempo * 3 + i * 0.5f)` ondula em sequência, sem nenhuma animação desenhada.

## Ângulo que cresce para sempre

Uma hora girando a 2 radianos por segundo dá 7.200 radianos. A conta continua certa, mas perde precisão aos poucos. Traga de volta para uma volta só com `std::remainder(a, 2 * PI)`, que devolve um valor entre -pi e pi.

> [!nao] Seno e cosseno pesam?
>
> São contas de alguns nanossegundos. Calcule à vontade por objeto. Evite só repetir a **mesma** conta dentro de um laço: guarde o resultado em uma variável.

> [!atencao] Graus e radianos misturados
>
> Na raylib, `DrawRectanglePro` e a câmera 2D esperam **graus**, e `std::cos` espera **radianos**. Use `DEG2RAD` e `RAD2DEG` na fronteira e ponha a unidade no nome: `anguloRad`, `giroGraus`.
