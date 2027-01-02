> [!definicao]
>
> Há dois jeitos de guardar mil partículas. **AoS** (*array of structs*) é um vetor em que cada item é a partícula completa. **SoA** (*struct of arrays*) é o contrário: uma struct com vários vetores, um só com os `x`, outro só com os `y`, e assim por diante.

> [!analogia] A pasta do aluno e o diário de classe
>
> Na secretaria há uma **pasta por aluno**, com foto, endereço, boletim e vacinas. Para conversar com a mãe do Beto, é perfeita. Para calcular a **média da turma**, seria preciso abrir quarenta pastas e ler uma linha de cada. Para isso a professora tem o **diário**: uma folha só de notas, uma embaixo da outra.

```animacao
pasta-e-diario-cpp
```

## Na memória

```text os mesmos dados, duas arrumações
AoS:  x0 y0 vx0 vy0 cor0 idade0 | x1 y1 vx1 vy1 cor1 idade1 | x2 ...

SoA:  x0 x1 x2 x3 x4 ...
      y0 y1 y2 y3 y4 ...
      idade0 idade1 idade2 ...
```

Para somar as idades, o AoS traz junto posição, velocidade e cor, e joga tudo fora. O SoA traz idades, e só idades.

## Medir

```cpp idades.cpp
#include <print>
#include "medir.h"

struct Particula {                              // AoS: 64 bytes, um fardo inteiro cada
  float x, y, z, vx, vy, vz, r, g, b, a, tamanho, giro, massa, idade, vida, brilho;
};

struct Particulas {                             // SoA
  std::vector<float> x, y, z, vx, vy, vz, r, g, b, a, tamanho, giro, massa, idade, vida, brilho;
};

int main() {
  const int n = 1'000'000;
  const float dt = 1 / 60.f;
  std::vector<Particula> aos(n);
  Particulas soa;
  soa.idade.resize(n);

  double a = medianaMs([&] { for (auto& p : aos) p.idade += dt; });
  double b = medianaMs([&] { for (float& i : soa.idade) i += dt; });
  std::println("AoS: {:.2f} ms", a);
  std::println("SoA: {:.2f} ms, {:.0f} vezes menos", b, a / b);
}
```

```bash
g++ -std=c++23 -O2 idades.cpp -o idades && ./idades
```

```text saída
AoS: 4.61 ms
SoA: 0.09 ms, 54 vezes menos
```

Envelhecer um milhão de partículas lê e escreve um campo de quatro bytes. No AoS, cada um deles custa um fardo de 64. No SoA, um fardo traz dezesseis idades, e o compilador ainda soma várias de uma vez, com [SIMD](/conceitos/simd-em-cpp).

O `medir.h` é o de [Medir antes de otimizar](/conceitos/medir-antes-de-otimizar-em-cpp).

## E quando se usa tudo?

Agora o contrário: pegar partículas **sorteadas** e ler todos os campos de cada uma. Aqui vale contar as faltas de cache, com o `cachegrind`:

```cpp sorteio.cpp
#include <array>
#include <cstdio>
#include <random>
#include <vector>

int main(int argc, char**) {
  const int n = 100'000;
  std::mt19937 dado(7);
  float soma = 0;
  if (argc == 1) {                                     // AoS
    std::vector<std::array<float, 16>> p(n);
    for (int k = 0; k < n; ++k) for (float c : p[dado() % n]) soma += c;
  } else {                                             // SoA
    std::array<std::vector<float>, 16> campo;
    for (auto& c : campo) c.resize(n);
    for (int k = 0; k < n; ++k) { int i = dado() % n; for (auto& c : campo) soma += c[i]; }
  }
  std::printf("%.0f\n", soma);
}
```

```bash
g++ -std=c++23 -O2 sorteio.cpp -o sorteio
valgrind --tool=cachegrind --cache-sim=yes ./sorteio      # AoS
valgrind --tool=cachegrind --cache-sim=yes ./sorteio x    # SoA
```

```text saída
AoS
D1  misses:       330,384  (  227,640 rd   + 102,744 wr)
SoA
D1  misses:     1,752,553  (1,648,321 rd   +   104,232 wr)
```

As leituras que faltaram estão em `rd`. Aqui o SoA perde feio: cada partícula sorteada obriga a visitar dezesseis listas.

## Como decidir

```ramos
Como o laço quente lê os dados?
Poucos campos, de todos os itens, em ordem -> SoA
Todos os campos, de um item por vez -> AoS
Campos que sempre andam juntos, como x e y -> Uma struct pequena para eles, e uma lista dela
Itens entram e saem o tempo todo -> AoS é mais cômodo; SoA precisa mexer em todas as listas
```

O terceiro caso é o mais comum em jogos: nem tudo junto, nem tudo separado. Uma lista de `Posicao{x, y}`, outra de `Velocidade{vx, vy}`, outra de `Aparencia`.

Há ainda o **AoSoA**, blocos de oito `x`, oito `y`, oito `idade`, e depois o próximo bloco. Ele junta as duas vantagens e dá mais trabalho. Aparece dentro de engines, raramente no código do jogo.

## SoA sem se perder

O risco do SoA é uma lista ficar com um item a mais que as outras. Esconda os vetores atrás de duas funções, `criar` e `remover`, que mexem em todos. Um exemplo completo, com C++ moderno, está em [A tabela de partículas](/conceitos/particulas-em-cpp-tabela).

> [!atencao] Não converta o jogo inteiro
>
> SoA deixa o código mais longo: `p.x[i]` no lugar de `p.x`, e nenhum objeto para passar a uma função. Reserve para as poucas listas enormes que o profiler mostrou.
