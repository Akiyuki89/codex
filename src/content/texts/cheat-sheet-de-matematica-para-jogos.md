> [!definicao]
>
> Organizada pelo que você **quer fazer**. À direita, o resultado que saiu ao rodar.

> [!analogia] A régua com as contas
>
> Atrás da régua do seu Tião há contas a lápis: "volta da roda = largura × 3,14". Ele já esqueceu por que é assim. A roda **fecha** do mesmo jeito.

## Ferramentas

```cpp mat.hpp
#pragma once
#include <algorithm>
#include <cmath>
#include <numbers>

constexpr float PI = std::numbers::pi_v<float>;
struct V { float x{}, y{}; };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y}; }
inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y}; }
inline V operator*(V a, float k) { return {a.x * k, a.y * k}; }
inline float escalar(V a, V b) { return a.x * b.x + a.y * b.y; }
inline float cruz(V a, V b) { return a.x * b.y - a.y * b.x; }
inline float tamanho(V a) { return std::hypot(a.x, a.y); }
inline V normal(V a) { float t = tamanho(a); return t > 0 ? a * (1 / t) : V{}; }
inline float lerp(float a, float b, float t) { return a + (b - a) * t; }
inline float rad(float graus) { return graus * PI / 180; }
```

## Como eu faço para…

```cpp contas.cpp
#include "mat.hpp"
#include <print>
#define MOSTRA(o, ...) std::println("{:<34} {:.2f}", o, double(__VA_ARGS__))

int main() {
    V eu{0, 0}, alvo{3, 4}, olho{1, 0};                       // olho: para onde olho, tamanho 1
    V d = alvo - eu;
    MOSTRA("distância", tamanho(d));
    MOSTRA("está a menos de 6? (sem raiz)", escalar(d, d) < 6 * 6);
    V n = normal(d);
    MOSTRA("direção até ele, x", n.x);
    MOSTRA("ângulo até ele, em graus", std::atan2(d.y, d.x) * 180 / PI);
    MOSTRA("está na minha frente?", escalar(olho, d) > 0);
    MOSTRA("dentro do cone de 90 graus?", escalar(olho, n) > std::cos(rad(45)));
    MOSTRA("à esquerda? (y para cima)", cruz(olho, d) > 0);

    float a = rad(90); V g{olho.x * std::cos(a) - olho.y * std::sin(a), olho.x * std::sin(a) + olho.y * std::cos(a)};
    MOSTRA("girar 90 graus, y", g.y);
    V parede{0, 1}, vel{2, -3}, r = vel - parede * (2 * escalar(vel, parede));
    MOSTRA("quicar no chão, y", r.y);
    float volta = std::remainder(rad(350) - rad(10), 2 * PI);
    MOSTRA("menor giro de 10 a 350 graus", volta * 180 / PI);

    MOSTRA("meio do caminho", lerp(10, 20, 0.5f));
    MOSTRA("onde 15 fica entre 10 e 20", (15 - 10) / (20 - 10.f));
    float t = 0.25f; MOSTRA("suavizar 0,25 (smoothstep)", t * t * (3 - 2 * t));
    MOSTRA("seguir suave, 60 quadros", [] { float x = 0; for (int i = 0; i < 60; ++i) x = lerp(x, 100, 1 - std::exp(-5 / 60.f)); return x; }());
    MOSTRA("seguir suave, 30 quadros", [] { float x = 0; for (int i = 0; i < 30; ++i) x = lerp(x, 100, 1 - std::exp(-5 / 30.f)); return x; }());

    float altura = 2, tempo = 0.4f, grav = 2 * altura / (tempo * tempo);
    MOSTRA("gravidade para pular 2 em 0,4 s", grav);
    MOSTRA("velocidade do pulo", grav * tempo);
}
```

O resultado:

```text saída
distância                          5.00
está a menos de 6? (sem raiz)      1.00
direção até ele, x                 0.60
ângulo até ele, em graus           53.13
está na minha frente?              1.00
dentro do cone de 90 graus?        0.00
à esquerda? (y para cima)          1.00
girar 90 graus, y                  1.00
quicar no chão, y                  3.00
menor giro de 10 a 350 graus       -20.00
meio do caminho                    15.00
onde 15 fica entre 10 e 20         0.50
suavizar 0,25 (smoothstep)         0.16
seguir suave, 60 quadros           99.33
seguir suave, 30 quadros           99.33
gravidade para pular 2 em 0,4 s    25.00
velocidade do pulo                 10.00
```

Nas perguntas, 1,00 é sim. As duas linhas de "seguir suave" dão o **mesmo**: é o que a conta com `exp` garante.

## Colisões

| Entre | Encostou se |
| --- | --- |
| Dois círculos | `escalar(d, d) < (r1 + r2)²` |
| Dois retângulos | `a.esq < b.dir && a.dir > b.esq && a.topo < b.base && a.base > b.topo` |
| Ponto e círculo | `escalar(d, d) < r²` |
| Círculo e retângulo | Leve o centro para dentro com `clamp`, e meça a distância |

## Em 3D

| Quero | Conta |
| --- | --- |
| Perpendicular a dois vetores | `cruz(a, b)`, que em 3D é um vetor |
| Virada para fora de um triângulo | `normal(cruz(b - a, c - a))` |
| Mover, girar, crescer | Matriz `T * R * S`: lê-se da **direita**: cresce, gira, move |
| Do modelo para a tela | `projecao * camera * modelo * ponto` |
| Girar sem travar | Quaternion. Junte com `q2 * q1`, e normalize de vez em quando |
| Entre duas rotações | `slerp(q1, q2, t)` |

Na matriz, ponto usa `w = 1`, e direção usa `w = 0`: assim a direção **não** se move junto.

## Conversões

| De | Para | Vezes |
| --- | --- | --- |
| Graus | Radianos | 0,01745 |
| Radianos | Graus | 57,2958 |
| m/s | km/h | 3,6 |

> [!atencao] Zero no caminho
>
> Normalizar um vetor de tamanho zero divide por zero, e o `nan` se espalha até o personagem sumir. Confira antes, como no `normal` acima.
