> [!definicao]
>
> **Ângulos de Euler** são três giros, um depois do outro, que juntos descrevem para onde um objeto 3D está virado. **Gimbal lock** é a situação em que dois desses giros passam a fazer **a mesma coisa**, e sobra um movimento que ninguém consegue mais pedir.

> [!analogia] A luminária de três juntas
>
> Na bancada do seu Tião há uma luminária. A base gira, o braço levanta e a cabeça gira no próprio eixo. Com o braço deitado, cada junta faz algo diferente. Agora levante o braço **reto para o teto**: girar a base e girar a cabeça passam a ser o mesmo movimento. São três juntas, mas a luz só consegue ir para dois lados.

```animacao
luminaria-de-tres-juntas-cpp
```

## Os três nomes

Imagine-se dentro de um avião:

| Nome | Movimento | Como lembrar |
| --- | --- | --- |
| **Yaw** (guinada) | Virar o bico para os lados | Balançar a cabeça dizendo "não" |
| **Pitch** (arfagem) | Levantar ou baixar o bico | Dizer "sim" |
| **Roll** (rolagem) | Tombar para um lado | Encostar a orelha no ombro |

Três números, fáceis de ler. Por isso os editores mostram assim: "girado 90 em y" qualquer pessoa entende.

## A ordem faz diferença

Pegue o celular com a tela virada para você e faça dois giros:

1. Tombe-o para trás, até a tela olhar para o teto. Depois gire-o um quarto de volta sobre a mesa.
2. Recomece em pé. Gire um quarto de volta primeiro e **depois** tombe para trás.

Ele termina em duas posições diferentes. Com números acontece igual, e cada engine escolhe a sua ordem. Copiar três ângulos de um programa para outro, sem olhar a ordem, entorta o modelo.

## O travamento, com números

Este programa gira duas setas, o bico e o teto de uma nave, aplicando roll, depois pitch, depois yaw:

```cpp trava.cpp
#include <cmath>
#include <numbers>
#include <print>

struct V3 { float x, y, z; };
constexpr float R = std::numbers::pi_v<float> / 180;

V3 emX(V3 v, float g) { float c = std::cos(g * R), s = std::sin(g * R); return {v.x, v.y * c - v.z * s, v.y * s + v.z * c}; }
V3 emY(V3 v, float g) { float c = std::cos(g * R), s = std::sin(g * R); return {v.x * c + v.z * s, v.y, -v.x * s + v.z * c}; }
V3 emZ(V3 v, float g) { float c = std::cos(g * R), s = std::sin(g * R); return {v.x * c - v.y * s, v.x * s + v.y * c, v.z}; }

float limpo(float v) { return std::round(v * 100) / 100 + 0.0f; }      // duas casas, sem "-0.00"

void mostrar(float yaw, float pitch, float roll) {
  auto girar = [&](V3 v) { return emY(emX(emZ(v, roll), pitch), yaw); };
  V3 bico = girar({0, 0, 1}), teto = girar({0, 1, 0});
  std::println("yaw {:>3} pitch {:>4} roll {:>3} | bico ({:.2f}, {:.2f}, {:.2f}) teto ({:.2f}, {:.2f}, {:.2f})",
               yaw, pitch, roll, limpo(bico.x), limpo(bico.y), limpo(bico.z), limpo(teto.x), limpo(teto.y), limpo(teto.z));
}

int main() {
  std::println("com o bico um pouco para cima:");
  mostrar(40, -30, 0);
  mostrar(0, -30, 40);
  std::println("com o bico reto para cima:");
  mostrar(40, -90, 0);
  mostrar(0, -90, 40);
}
```

```bash
g++ -std=c++23 trava.cpp -o trava && ./trava
```

```text saída
com o bico um pouco para cima:
yaw  40 pitch  -30 roll   0 | bico (0.56, 0.50, 0.66) teto (-0.32, 0.87, -0.38)
yaw   0 pitch  -30 roll  40 | bico (0.00, 0.50, 0.87) teto (-0.64, 0.66, -0.38)
com o bico reto para cima:
yaw  40 pitch  -90 roll   0 | bico (0.00, 1.00, 0.00) teto (-0.64, 0.00, -0.77)
yaw   0 pitch  -90 roll  40 | bico (0.00, 1.00, 0.00) teto (-0.64, 0.00, -0.77)
```

Nas duas primeiras linhas, 40 de yaw e 40 de roll dão resultados diferentes, como deve ser. Nas duas últimas, **deram a mesma coisa**. Com o bico reto para cima, girar a base ou girar a cabeça da luminária é o mesmo movimento. Você tem três botões e só dois efeitos.

## O que aparece no jogo

- A câmera, ao olhar reto para cima, dá um giro brusco de 180 graus.
- Um avião que sobe na vertical não obedece mais a um dos comandos.
- Uma animação entre duas poses faz um caminho torto, como se desse uma volta sem motivo.

## Como escapar

| Situação | Saída |
| --- | --- |
| Câmera em primeira pessoa | Só yaw e pitch, com o pitch preso entre -89 e 89 graus |
| Carro, personagem em pé | Só yaw já resolve |
| Nave, avião, câmera livre | Guardar o giro em um [quatérnion](/conceitos/quaternions-em-jogos) |
| Mostrar para alguém editar | Converter para três ângulos só na tela |

```cpp
pitch = std::clamp(pitch + mouse.y * sensibilidade, -89.0f, 89.0f);
```

Quase todo jogo em primeira pessoa usa essa linha. Ninguém sente falta do último grau.

> [!nao] Por que ela tem esse nome?
>
> *Gimbal* é o suporte de anéis que mantém uma bússola de navio na horizontal. Quando dois anéis se alinham, o suporte perde um movimento. A missão Apollo 11 tinha um instrumento desses, e os astronautas precisavam evitar certas posições da nave.

> [!atencao] Somar giros somando ângulos
>
> Dois giros seguidos não são a soma dos três números de cada um. Isso só funciona com **um** eixo. Para juntar giros em 3D, multiplique [matrizes](/conceitos/matrizes-e-transformacoes-em-jogos) ou quatérnions.
