> [!definicao]
>
> Um **quatérnion** é um jeito de guardar um giro em 3D com **quatro números**: w, x, y e z. Por dentro, ele diz "gire **tanto**, em torno **deste eixo**". Ele não sofre de [gimbal lock](/conceitos/angulos-de-euler-e-gimbal-lock) e é o que as engines usam para guardar rotações.

> [!analogia] A laranja no espeto
>
> Atravesse uma laranja com um espeto de churrasco e gire o espeto. Qualquer posição em que você queira deixar a laranja pode ser alcançada com **um espeto só**, enfiado no lugar certo, e um giro. Não é preciso três giros em sequência. O quatérnion anota onde o espeto entrou e quanto ele girou.

```animacao
laranja-no-espeto-cpp
```

## Os quatro números

Para girar um ângulo em torno de um eixo de tamanho 1:

- w = cosseno de **metade** do ângulo
- (x, y, z) = eixo × seno de **metade** do ângulo

Exemplo: 90 graus em torno do eixo y, (0, 1, 0). Metade é 45 graus, com seno e cosseno 0,707:

w = 0,707 e (x, y, z) = (0, 0,707, 0).

Por que metade? Porque o quatérnion é aplicado **duas vezes** na hora de girar um ponto, uma de cada lado, e cada vez faz metade do serviço.

| Quatérnion (w, x, y, z) | Giro |
| --- | --- |
| (1, 0, 0, 0) | Nenhum |
| (0,707, 0, 0,707, 0) | 90 graus em y |
| (0, 0, 1, 0) | 180 graus em y |

## Em C++

```cpp quat.h
#pragma once
#include <cmath>
#include <numbers>

struct V3 { float x = 0, y = 0, z = 0; };

struct Quat {
  float w = 1, x = 0, y = 0, z = 0;            // nasce sem giro
};

inline Quat deEixo(V3 eixo, float graus) {      // o eixo precisa ter tamanho 1
  float m = graus * std::numbers::pi_v<float> / 360;             // metade, em radianos
  float s = std::sin(m);
  return {std::cos(m), eixo.x * s, eixo.y * s, eixo.z * s};
}

inline Quat operator*(Quat a, Quat b) {         // primeiro b, depois a
  return {a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
          a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
          a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
          a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w};
}

inline Quat contrario(Quat q) { return {q.w, -q.x, -q.y, -q.z}; }

inline V3 girar(Quat q, V3 v) {                 // um lado, o ponto, o outro lado
  Quat r = q * Quat{0, v.x, v.y, v.z} * contrario(q);
  return {r.x, r.y, r.z};
}
```

Você não precisa decorar a multiplicação. Precisa saber **usar**:

```cpp usa.cpp
#include <print>
#include "quat.h"

float limpo(float v) { return std::round(v * 100) / 100 + 0.0f; }      // duas casas, sem "-0.00"

void mostrar(const char* nome, V3 v) {
  std::println("{:<24} ({:.2f}, {:.2f}, {:.2f})", nome, limpo(v.x), limpo(v.y), limpo(v.z));
}

int main() {
  const V3 frente{0, 0, 1}, emY{0, 1, 0}, emX{1, 0, 0};
  Quat virar = deEixo(emY, 90), subir = deEixo(emX, -90);

  mostrar("virar 90", girar(virar, frente));
  mostrar("virar e desvirar", girar(contrario(virar) * virar, frente));
  mostrar("vira, depois sobe", girar(subir * virar, frente));
  mostrar("sobe, depois vira", girar(virar * subir, frente));

  Quat q;                                       // dez giros de 9 graus
  for (int i = 0; i < 10; ++i) q = deEixo(emY, 9) * q;
  mostrar("dez vezes 9 graus", girar(q, frente));
}
```

```bash
g++ -std=c++23 usa.cpp -o usa && ./usa
```

```text saída
virar 90                 (1.00, 0.00, 0.00)
virar e desvirar         (0.00, 0.00, 1.00)
vira, depois sobe        (1.00, 0.00, 0.00)
sobe, depois vira        (0.00, 1.00, 0.00)
dez vezes 9 graus        (1.00, 0.00, 0.00)
```

Três coisas para notar:

**A leitura é da direita para a esquerda.** `subir * virar` vira primeiro e sobe depois. As duas ordens deram resultados diferentes, e isso é próprio dos giros em 3D, não um defeito.

**O contrário desfaz.** Trocar o sinal de x, y e z dá o giro ao contrário.

**Giros se acumulam.** Dez vezes 9 graus são os mesmos 90 graus.

## Onde ele brilha

| Tarefa | Como fica |
| --- | --- |
| Girar a nave um pouco por quadro | `giro = giro * deEixo({0, 1, 0}, 90 * dt)` |
| Girar em torno do eixo **do mundo** | O giro novo entra à **esquerda** |
| Girar em torno do eixo **da própria nave** | O giro novo entra à **direita** |
| Ir de uma pose a outra | `slerp(de, ate, t)`, em [Interpolação](/conceitos/interpolacao-lerp-slerp-e-easing) |

## Cuidados

**Refaça o tamanho.** Um quatérnion de giro tem tamanho 1. Depois de milhares de multiplicações, os arredondamentos o deixam com 1,0003, e o modelo começa a esticar. Divida os quatro números pelo tamanho de vez em quando.

**Dois nomes para a mesma pose.** q e -q (os quatro sinais trocados) são o mesmo giro. Ao misturar duas poses, escolha o sinal que dá o caminho curto: se o escalar entre eles for negativo, troque um.

**A ordem na memória.** Algumas bibliotecas guardam w primeiro e outras por último. A raylib escreve x, y, z, w.

A história completa, com a tabela de multiplicação e o porquê, está na trilha de matemática: [Quatérnios: girar em 3D](/conceitos/quaternios).

> [!atencao] Mexer nos números à mão
>
> Escrever `q.y = 0.5f` para "girar um pouco" não faz isso: quebra o tamanho e entorta tudo. Crie com eixo e ângulo, junte multiplicando e converta para três ângulos só para mostrar.
