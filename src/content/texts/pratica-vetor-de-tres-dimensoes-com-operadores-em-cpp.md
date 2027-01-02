> [!definicao]
>
> O **vetor de três dimensões**, ou `Vec3`, guarda x, y e z e sabe somar, multiplicar e medir. É o tipo mais usado em um jogo 3D. Nesta prática você escreve o seu, com [operadores](/conceitos/sobrecarga-de-operadores-em-cpp) e testes que rodam durante a compilação.

> [!analogia] A pipa no céu
>
> Para dizer onde a pipa está, três medidas: quantos passos para a **direita**, quantos para a **frente** e quantos metros para o **alto**. Com vento, ela muda nas três ao mesmo tempo. Ninguém fala "some os passos à direita, agora some os da frente, agora some a altura". Fala: "**a pipa foi para lá**".

```animacao
pipa-no-ceu-cpp
```

## O tipo

```cpp vec3.h
#pragma once
#include <cmath>

struct Vec3 {
  float x = 0, y = 0, z = 0;

  constexpr Vec3& operator+=(const Vec3& o) {
    x += o.x; y += o.y; z += o.z;
    return *this;
  }
  constexpr Vec3& operator-=(const Vec3& o) {
    x -= o.x; y -= o.y; z -= o.z;
    return *this;
  }
  constexpr Vec3& operator*=(float k) {
    x *= k; y *= k; z *= k;
    return *this;
  }
  constexpr Vec3 operator-() const { return {-x, -y, -z}; }

  friend constexpr Vec3 operator+(Vec3 a, const Vec3& b) { return a += b; }
  friend constexpr Vec3 operator-(Vec3 a, const Vec3& b) { return a -= b; }
  friend constexpr Vec3 operator*(Vec3 a, float k) { return a *= k; }
  friend constexpr Vec3 operator*(float k, Vec3 a) { return a *= k; }
  friend constexpr bool operator==(const Vec3&, const Vec3&) = default;
};

constexpr float dot(const Vec3& a, const Vec3& b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

constexpr Vec3 cross(const Vec3& a, const Vec3& b) {
  return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}

inline float length(const Vec3& v) { return std::sqrt(dot(v, v)); }

inline Vec3 normalized(const Vec3& v) {
  float tamanho = length(v);
  return tamanho > 0 ? v * (1 / tamanho) : Vec3{};
}

inline bool perto(const Vec3& a, const Vec3& b, float folga = 0.0001f) {
  Vec3 d = a - b;
  return dot(d, d) <= folga * folga;
}
```

Algumas escolhas merecem explicação:

- É uma **struct com campos abertos**. Qualquer trio de números é válido, então não há regra a proteger.
- Cada `+` usa o `+=`. A conta está escrita em um lugar só.
- `dot` e `cross` têm **nome**. Há dois jeitos de multiplicar vetores, e um `*` entre dois deixaria a dúvida. O que cada um quer dizer está em [Produto escalar e produto vetorial](/conceitos/produto-escalar-e-produto-vetorial).
- `normalized` cuida do vetor de tamanho zero, para não dividir por zero.
- Os nomes em inglês são os que toda biblioteca usa. Assim você lê qualquer engine.

## Testes que rodam ao compilar

Como as contas são [constexpr](/conceitos/constexpr-consteval-e-constinit-em-cpp), o compilador confere antes de existir programa:

```cpp testes.cpp
#include <type_traits>

#include "vec3.h"

constexpr Vec3 a{1, 2, 3}, b{4, 5, 6};

static_assert(a + b == Vec3{5, 7, 9});
static_assert(b - a == Vec3{3, 3, 3});
static_assert(a * 2 == Vec3{2, 4, 6});
static_assert(2 * a == a * 2);
static_assert(-a + a == Vec3{});
static_assert(dot(a, b) == 32);
static_assert(cross(Vec3{1, 0, 0}, Vec3{0, 1, 0}) == Vec3{0, 0, 1});
static_assert(sizeof(Vec3) == 12);
static_assert(std::is_trivially_copyable_v<Vec3>);

int main() {}
```

```bash
g++ -std=c++23 -Wall -Wextra testes.cpp -o testes && echo "tudo certo"
```

```text saída
tudo certo
```

Troque o 32 por 33 e compile de novo: o erro aponta a linha. As duas últimas travas garantem que o tipo é só três números em sequência, o formato que a placa de vídeo aceita.

## Usar: uma bateria que voa até Faísca

```cpp ima.cpp
#include <print>

#include "vec3.h"

int main() {
  Vec3 faisca{0, 0, 0};
  Vec3 bateria{3, 0, 4};
  const float velocidade = 2.0f;
  const float dt = 0.5f;

  for (int quadro = 1; !perto(bateria, faisca, 0.1f) && quadro <= 10; ++quadro) {
    Vec3 falta = faisca - bateria;
    float passo = velocidade * dt;
    bateria += passo < length(falta) ? normalized(falta) * passo : falta;
    std::println("quadro {}: ({:.1f}, {:.1f}, {:.1f}), faltam {:.1f}", quadro,
                 bateria.x, bateria.y, bateria.z, length(faisca - bateria));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra ima.cpp -o ima && ./ima
```

```text saída
quadro 1: (2.4, 0.0, 3.2), faltam 4.0
quadro 2: (1.8, 0.0, 2.4), faltam 3.0
quadro 3: (1.2, 0.0, 1.6), faltam 2.0
quadro 4: (0.6, 0.0, 0.8), faltam 1.0
quadro 5: (0.0, 0.0, 0.0), faltam 0.0
```

Leia a linha do meio em voz alta: "a direção do que falta, vezes o passo". Sem operadores seriam três linhas quase iguais, uma por eixo, e um erro de digitação no z passaria despercebido.

A condição `passo < length(falta)` impede a bateria de passar do alvo e ficar tremendo em volta dele.

## Por que existe a função perto

```cpp folga.cpp
#include <print>

#include "vec3.h"

int main() {
  Vec3 soma;
  for (int i = 0; i < 10; ++i) soma += Vec3{0.1f, 0, 0};
  std::println("igual?  {}", soma == Vec3{1, 0, 0});
  std::println("perto?  {}", perto(soma, Vec3{1, 0, 0}));
}
```

```bash
g++ -std=c++23 -Wall -Wextra folga.cpp -o folga && ./folga
```

```text saída
igual?  false
perto?  true
```

Dez vezes 0,1 não dá exatamente 1 em um `float`. O `==` serve para valores copiados, não para valores calculados. O motivo está em [Comparar números com tolerância](/conceitos/comparar-numeros-com-tolerancia).

Repare também que `perto` compara os **quadrados** das distâncias. Assim ela dispensa a raiz quadrada, que é a parte cara da conta.

## Agora você

1. Escreva `operator/` por um número e decida o que fazer com o zero.
2. Escreva `reflect(v, normal)`, para a bala que ricocheteia, com a receita de [Projetar e refletir](/conceitos/projetar-e-refletir-vetores).
3. Transforme `Vec3` em um template `Vec<T>`, com `T` restrito por um [concept](/conceitos/concepts-em-cpp) a números com vírgula.
4. Ensine o `std::println` a mostrar um `Vec3`, com uma [especialização](/conceitos/especializacao-de-templates-em-cpp) de `std::formatter`.

> [!nao] Preciso escrever o meu?
>
> Para um jogo de verdade, use uma biblioteca pronta, como a [GLM](/conceitos/glm-a-biblioteca-de-matematica-pronta): ela é testada há anos e cobre matrizes e rotações. Escrever uma vez serve para saber o que há dentro dela.

> [!atencao] Cada engine, um eixo para cima
>
> Nesta prática, ninguém disse se o alto é o y ou o z. Na Unity é o y; na Unreal, o z. Ao trazer posições de outro programa, confira antes, ou a casa aparece deitada.
