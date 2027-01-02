> [!definicao]
>
> O processador faz somas e multiplicações em grande velocidade, várias por vez. **Divisões**, **raízes** e funções como o seno levam mais passos. O **hash** de um texto, usado para achá-lo em uma tabela, lê letra por letra. Um quadro com milhões dessas contas sente a diferença.

> [!analogia] A conta do restaurante
>
> Dividir a conta por **10** pessoas é andar com a vírgula. Por **2**, metade. Por **7**, alguém pede papel e caneta. A mesma operação, três esforços. E às vezes nem é preciso dividir: para saber se o dinheiro **dá**, compare 7 × 30 com o total, e a divisão some.

```animacao
conta-do-restaurante-cpp
```

## Os preços

Cada conta abaixo usa o resultado da anterior, para o processador não fazer várias ao mesmo tempo:

```cpp precos.cpp
#include <cmath>
#include <cstdint>
#include <print>
#include "medir.h"

volatile std::uint64_t semente = 1'000'003, divisor = 7;
volatile double fim;

template <class F>
double medir(F conta) {
  return medianaMs([&] {
    auto x = conta(decltype(conta(1))(semente));
    for (int i = 0; i < 5'000'000; ++i) x = conta(x);
    fim = double(x);
  });
}

int main() {
  std::uint64_t d = divisor;
  double df = double(d);
  double base = medir([](std::uint64_t x) { return (x ^ 0x9E3779B97F4A7C15) + 12345; });
  auto linha = [&](const char* nome, double ms) { std::println("{:<22} {:5.1f}", nome, ms / base); };
  linha("embaralhar e somar", base);
  linha("idem, e / 8", medir([](std::uint64_t x) { return (x ^ 0x9E3779B97F4A7C15) / 8 + 12345; }));
  linha("idem, e / 7 fixo", medir([](std::uint64_t x) { return (x ^ 0x9E3779B97F4A7C15) / 7 + 12345; }));
  linha("idem, e / d variável", medir([d](std::uint64_t x) { return (x ^ 0x9E3779B97F4A7C15) / d + 12345; }));
  linha("double: x * d + 1", medir([df](double x) { return x * (1 / df) + 1; }));
  linha("double: raiz(x) + 1", medir([](double x) { return std::sqrt(x) + 1; }));
  linha("double: seno(x) + 1", medir([](double x) { return std::sin(x) + 1; }));
}
```

```bash
g++ -std=c++23 -O2 precos.cpp -o precos && ./precos
```

```text saída
embaralhar e somar       1.0
idem, e / 8              1.4
idem, e / 7 fixo         4.6
idem, e / d variável     7.3
double: x * d + 1        3.2
double: raiz(x) + 1      9.5
double: seno(x) + 1     22.1
```

Os números são quantas vezes cada conta demora mais que a primeira, e mudam bastante entre processadores. O `medir.h` é o de [Medir antes de otimizar](/conceitos/medir-antes-de-otimizar-em-cpp).

Dividir por 8 é deslocar bits. Dividir por 7 **fixo** vira uma multiplicação por um número mágico, escolhido pelo compilador. Dividir por uma variável é a divisão de verdade.

## A raiz que não precisa existir

"O aspirador está a menos de 50 pontos do Faísca?" Não é preciso saber a distância. Se d < 50, então d² < 2.500:

```cpp perto.cpp
#include <cmath>
#include <print>
#include <random>
#include "medir.h"

struct Ponto { float x, y; };
volatile int achados;

int main() {
  std::mt19937 dado(7);
  std::vector<Ponto> p(1'000'000);
  for (auto& q : p) q = {float(dado() % 1000), float(dado() % 1000)};

  double a = medianaMs([&] { int n = 0; for (auto q : p) n += std::hypot(q.x - 500, q.y - 500) < 50; achados = n; });
  int comHypot = achados;
  double b = medianaMs([&] {
    int n = 0;
    for (auto q : p) { float dx = q.x - 500, dy = q.y - 500; n += dx * dx + dy * dy < 50 * 50; }
    achados = n;
  });
  std::println("hypot:     {:.2f} ms, {} perto", a, comHypot);
  std::println("quadrados: {:.2f} ms, {} perto ({:.0f} vezes menos)", b, int(achados), a / b);
}
```

```bash
g++ -std=c++23 -O2 perto.cpp -o perto && ./perto
```

```text saída
hypot:     1.87 ms, 7789 perto
quadrados: 0.18 ms, 7789 perto (10 vezes menos)
```

A mesma resposta. Parte do ganho vem da raiz; outra parte, de o `std::hypot` ser uma função cautelosa, que trata números gigantes sem estourar. Trocada por contas comuns, o compilador ainda faz várias por vez.

## Texto ou número

Um mapa com chave de texto precisa ler a palavra toda para calcular o hash, e comparar letra por letra no fim:

```cpp chaves.cpp
#include <print>
#include <string>
#include <unordered_map>
#include "medir.h"

volatile int guarda;

int main() {
  std::unordered_map<std::string, int> porNome;
  std::vector<int> porNumero(1000);
  std::vector<std::string> nomes;
  for (int i = 0; i < 1000; ++i) {
    nomes.push_back("texturas/inimigos/aspirador_" + std::to_string(i) + ".png");
    porNome[nomes[i]] = i;
    porNumero[i] = i;
  }
  double a = medianaMs([&] { int s = 0; for (int r = 0; r < 100; ++r) for (auto& n : nomes) s += porNome.at(n); guarda = s; });
  double b = medianaMs([&] { int s = 0; for (int r = 0; r < 100; ++r) for (int i = 0; i < 1000; ++i) { guarda = i; s += porNumero[guarda]; } guarda = s; });
  std::println("pelo nome:   {:.1f} ns cada", a * 1e6 / 100'000);
  std::println("pelo número: {:.1f} ns cada", b * 1e6 / 100'000);
}
```

```bash
g++ -std=c++23 -O2 chaves.cpp -o chaves && ./chaves
```

```text saída
pelo nome:   11.5 ns cada
pelo número: 0.3 ns cada
```

Por isso jogos procuram a textura pelo nome **uma vez**, ao carregar, e guardam um número. O quadro usa o número. A técnica está em [Identificadores e handles](/conceitos/identificadores-handles-guid-e-hash-de-nome).

## As irmãs baratas

| Cara | Barata | Condição |
| --- | --- | --- |
| `hypot(dx, dy) < r` | `dx*dx + dy*dy < r*r` | Só para comparar |
| `x / largura`, mil vezes | `float inv = 1 / largura;` e `x * inv` | Com vírgula; o último dígito pode mudar |
| `i % 64` | `i & 63` | Só potências de 2, sem negativos |
| `sin` de cada folha | Calcular uma vez e reaproveitar | Mesmo ângulo |
| Ângulo com `atan2` para saber o lado | [Produto escalar](/conceitos/produto-escalar-e-produto-vetorial) | Quando só o sinal interessa |

Com um tamanho **fixo** sem sinal, o compilador já troca `% 64` por `& 63`. A troca à mão só importa quando o tamanho é variável e você garante que é potência de 2.

> [!atencao] Clareza primeiro
>
> Trezentas raízes por quadro não mudam nada. Escreva `distancia(a, b) < 50` e, se o [profiler](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) apontar ali, troque por `distancia2(a, b) < 50 * 50`, com um nome que avise.
