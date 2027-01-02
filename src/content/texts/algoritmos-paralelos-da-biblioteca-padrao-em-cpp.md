> [!definicao]
>
> Desde o C++17, muitos [algoritmos da biblioteca padrão](/conceitos/algoritmos-da-biblioteca-padrao-em-cpp) aceitam uma **política de execução** como primeiro parâmetro. Escrevendo `std::execution::par`, você autoriza a biblioteca a dividir o trabalho entre os núcleos, sem criar nenhuma thread à mão.

> [!analogia] "Arrumem as carteiras"
>
> A professora pode dizer "João, sua carteira. Agora Maria. Agora Pedro..." e levar dez minutos. Ou pode dizer "**todos**, arrumem as carteiras". A tarefa é a mesma; mudou uma palavra. Só funciona porque cada um mexe **na própria** carteira. Se a ordem fosse "escrevam todos no mesmo canto do quadro", seria uma confusão.

```animacao
arrumem-as-carteiras-cpp
```

## Uma palavra a mais

```cpp carteiras.cpp
#include <algorithm>
#include <chrono>
#include <cmath>
#include <execution>
#include <print>
#include <random>
#include <vector>

template <class F>
double mediana(F f) {
  std::vector<double> t;
  for (int i = 0; i < 9; ++i) {
    auto ini = std::chrono::steady_clock::now();
    f();
    t.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - ini).count());
  }
  std::ranges::sort(t);
  return t[4];
}

int main() {
  std::vector<float> original(2'000'000);
  std::mt19937 dado(7);
  for (float& x : original) x = float(dado() % 1'000'000);

  auto v = original;
  double s1 = mediana([&] { v = original; std::sort(v.begin(), v.end()); });
  double s2 = mediana([&] { v = original; std::sort(std::execution::par, v.begin(), v.end()); });
  std::println("ordenar:    {:6.1f} ms, com par {:6.1f} ms ({:.1f} vezes menos)", s1, s2, s1 / s2);

  auto conta = [](float x) { return std::sin(x) * std::cos(x); };
  std::vector<float> r(v.size());
  double t1 = mediana([&] { std::transform(v.begin(), v.end(), r.begin(), conta); });
  double t2 = mediana([&] { std::transform(std::execution::par, v.begin(), v.end(), r.begin(), conta); });
  std::println("transformar:{:6.1f} ms, com par {:6.1f} ms ({:.1f} vezes menos)", t1, t2, t1 / t2);
}
```

No GCC, quem faz a divisão é uma biblioteca à parte, a **oneTBB**. No Ubuntu, o pacote é `libtbb-dev`, e ela se liga com `-ltbb`:

```bash
g++ -std=c++23 -O2 -Wall -Wextra carteiras.cpp -o carteiras -ltbb && ./carteiras
```

```text saída
ordenar:     112.2 ms, com par   34.5 ms (3.2 vezes menos)
transformar:   8.3 ms, com par    2.5 ms (3.3 vezes menos)
```

Rodei com o programa limitado a quatro núcleos. A conta independente rendeu mais que a ordenação, que precisa juntar os pedaços no fim.

Se a oneTBB **não** estiver instalada, o GCC compila do mesmo jeito e roda tudo em **uma** thread, sem avisar. Se o `par` não mudou nada no tempo, confira isso primeiro. No Visual Studio, a parte paralela já vem junto.

## As políticas

| Política | Autoriza |
| --- | --- |
| `std::execution::seq` | Nada. Em ordem, uma thread |
| `std::execution::par` | Várias threads |
| `std::execution::par_unseq` | Várias threads, e vários itens misturados na mesma thread ([SIMD](/conceitos/simd-em-cpp)) |
| `std::execution::unseq` | Uma thread, com itens misturados. Do C++20 |

Com as duas últimas, a função não pode usar mutex: dois itens intercalados na mesma thread travariam um ao outro.

## Somar é diferente

`std::accumulate` vai da esquerda para a direita, por contrato. A versão que pode ser dividida se chama **`std::reduce`**. E o `std::transform_reduce` faz a conta de cada item e soma, tudo em uma passada:

```cpp somar.cpp
#include <cmath>
#include <execution>
#include <functional>
#include <numeric>
#include <print>
#include <vector>

struct Inimigo { float x, y; int vida; };

int main() {
  std::vector<Inimigo> sala(1'000'000);
  for (int i = 0; i < 1'000'000; ++i) sala[i] = {float(i % 100), float(i % 50), i % 10};

  long vida = std::transform_reduce(std::execution::par, sala.begin(), sala.end(), 0L, std::plus<>{},
                                    [](const Inimigo& i) { return long(i.vida); });
  auto perto = std::count_if(std::execution::par, sala.begin(), sala.end(),
                             [](const Inimigo& i) { return i.x * i.x + i.y * i.y < 100; });
  std::println("vida somada {}, perto {}", vida, perto);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra somar.cpp -o somar -ltbb && ./somar
```

```text saída
vida somada 4500000, perto 80000
```

Com números inteiros, a soma é sempre igual. Com `float`, a ordem das somas muda o [último dígito](/conceitos/ponto-flutuante-e-precisao), e o resultado pode variar de uma execução para outra.

## O erro de sempre

```cpp errado.cpp trecho
int total = 0;
std::for_each(std::execution::par, v.begin(), v.end(),
              [&](int x) { total += x; });      // corrida: todos escrevem no mesmo lugar
```

A política não protege nada. Ela só **autoriza**; a promessa de que os itens são independentes é sua. Use `reduce`, e guarde o `for_each` para quando cada chamada escreve só no próprio item.

Uma exceção que escape da função, com qualquer política, encerra o programa.

## Em jogos

Eles são ótimos em ferramentas, no carregamento e em contas grandes que aparecem de vez em quando. Dentro do quadro, a maioria das engines prefere o próprio [job system](/conceitos/job-system-para-jogos), por poder escolher o tamanho dos pedaços e a prioridade, e por não dividir os núcleos com um segundo grupo de threads.

> [!nao] E com ranges?
>
> As versões de `std::ranges` não aceitam política até o C++23. O C++26, com publicação oficial pendente em janeiro de 2027, acrescenta isso.

> [!atencao] Lista pequena perde
>
> Dividir, acordar as threads e juntar tem um custo fixo. Com poucos milhares de itens e uma conta leve, a versão comum ganha. Meça com o tamanho de verdade.
