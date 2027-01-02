> [!definicao]
>
> O **produto escalar** (em inglês, *dot product*) mede **quanto dois vetores concordam**: o resultado é um número. O **produto vetorial** (*cross product*) acha **uma direção em pé** sobre os dois: em 3D, o resultado é outro vetor.

> [!analogia] A lanterna e o parafuso
>
> Aponte a **lanterna** direto para a parede: luz forte. Incline: luz fraca. De lado: nada. O escalar é a força dessa luz. Agora o **parafuso**: você gira a chave de um lado para o outro, na horizontal, e ele se move em uma **terceira** direção, para dentro da madeira. O vetorial é para onde o parafuso vai.

```animacao
lanterna-e-parafuso-cpp
```

## Escalar: multiplique e some

(1, 0) com (0,8, 0,6): 1 × 0,8 + 0 × 0,6 = **0,8**.

Com direções de tamanho 1, o resultado é fácil de ler:

| Resultado | Quer dizer |
| --- | --- |
| 1 | Mesma direção |
| Perto de 0,7 | Uns 45 graus |
| 0 | Ângulo reto |
| Menor que 0 | Está atrás |
| -1 | Direção contrária |

Esse número é o **cosseno** do ângulo entre os dois. Não é preciso calcular o ângulo para usar.

## O aspirador enxerga o Faísca?

O aspirador olha para um lado e enxerga 45 graus para cada lado do olhar. O cosseno de 45 graus é 0,707. A pergunta "está no campo de visão?" vira "o escalar é maior que 0,707?".

```cpp visao.cpp
#include <cmath>
#include <numbers>
#include <print>

struct V2 { float x = 0, y = 0; };

V2 normalizar(V2 v) {
  float t = std::hypot(v.x, v.y);
  return t > 0 ? V2{v.x / t, v.y / t} : V2{};
}
float escalar(V2 a, V2 b) { return a.x * b.x + a.y * b.y; }
float vetorial(V2 a, V2 b) { return a.x * b.y - a.y * b.x; }   // em 2D sobra um número

int main() {
  const V2 aspirador{0, 0}, olhar{1, 0};                       // olha para a direita
  const float limite = std::cos(45 * std::numbers::pi_v<float> / 180);

  for (V2 alvo : {V2{10, 0}, V2{10, 5}, V2{10, -5}, V2{2, 10}, V2{-10, 1}}) {
    V2 ate = normalizar({alvo.x - aspirador.x, alvo.y - aspirador.y});
    float frente = escalar(olhar, ate), lado = vetorial(olhar, ate);
    std::println("alvo ({:>3}, {:>2}): escalar {:>5.2f} {} | vetorial {:>5.2f} {}", alvo.x, alvo.y,
                 frente, frente > limite ? "vê    " : "não vê", lado,
                 lado > 0 ? "abaixo" : lado < 0 ? "acima" : "reto");
  }
}
```

```bash
g++ -std=c++23 visao.cpp -o visao && ./visao
```

```text saída
alvo ( 10,  0): escalar  1.00 vê     | vetorial  0.00 reto
alvo ( 10,  5): escalar  0.89 vê     | vetorial  0.45 abaixo
alvo ( 10, -5): escalar  0.89 vê     | vetorial -0.45 acima
alvo (  2, 10): escalar  0.20 não vê | vetorial  0.98 abaixo
alvo (-10,  1): escalar -1.00 não vê | vetorial  0.10 abaixo
```

A última linha é quem está **atrás**: o escalar ficou negativo.

## De que lado?

O escalar não separa a esquerda da direita: (10, 5) e (10, -5) deram o mesmo número. Quem separa é o vetorial. Em 2D ele é uma conta só, **ax × by − ay × bx**, e o que interessa é o **sinal**. Na tela, com o y para baixo, positivo é girar no sentido do relógio.

É assim que um míssil decide para que lado virar, e que se descobre se um ponto está de um lado ou de outro de uma linha.

## Vetorial em 3D

Com três números, a conta é feita um eixo por vez, e cada eixo usa os **outros dois**:

- x = ay × bz − az × by
- y = az × bx − ax × bz
- z = ax × by − ay × bx

Teste com (1, 0, 0) e (0, 1, 0): x = 0 − 0, y = 0 − 0, z = 1 × 1 − 0. Deu **(0, 0, 1)**: a partir de "direita" e "cima", ele achou a terceira direção.

```cpp normal.cpp
#include <print>

struct V3 { float x = 0, y = 0, z = 0; };
V3 menos(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
V3 vetorial(V3 a, V3 b) {
  return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}

int main() {
  V3 a{0, 0, 0}, b{0, 0, 4}, c{4, 0, 0};                 // um triângulo deitado no chão
  V3 n = vetorial(menos(b, a), menos(c, a));
  std::println("em pé sobre o triângulo: ({}, {}, {})", n.x, n.y, n.z);
  V3 i = vetorial(menos(c, a), menos(b, a));             // ordem trocada
  std::println("na ordem contrária:      ({}, {}, {})", i.x, i.y, i.z);
}
```

```bash
g++ -std=c++23 normal.cpp -o normal && ./normal
```

```text saída
em pé sobre o triângulo: (0, 16, 0)
na ordem contrária:      (0, -16, 0)
```

Essa direção em pé se chama **normal** e diz para onde a face "olha". A luz usa a normal para saber se a face está clara ou escura, e a placa de vídeo, para pular faces de costas. Trocar a ordem vira a normal para dentro, e o objeto aparece do avesso.

O tamanho do resultado, aqui 16, também serve: é o dobro da área do triângulo, como mostra [Área com produto vetorial](/conceitos/area-com-produto-vetorial).

## Qual usar

| Pergunta do jogo | Conta |
| --- | --- |
| Está na frente ou atrás? | Sinal do escalar |
| Está dentro do cone de visão? | Escalar maior que o cosseno do limite |
| Quanta luz a face recebe? | Escalar da normal com a direção da luz |
| Virar para a esquerda ou para a direita? | Sinal do vetorial 2D |
| Para onde a face aponta? | Vetorial 3D de duas arestas |

> [!atencao] Esquecer de normalizar
>
> Com vetores de tamanho qualquer, o escalar mistura ângulo e distância, e o inimigo passa a "enxergar" melhor quem está longe. Para comparar com um cosseno, os dois precisam ter tamanho 1. Para olhar só o **sinal**, não precisa.
