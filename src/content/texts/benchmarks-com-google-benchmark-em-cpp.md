> [!definicao]
>
> Um **benchmark** é um teste de velocidade com regras: o mesmo trabalho, nas mesmas condições, repetido até o resultado parar de balançar. O **Google Benchmark** é uma biblioteca que cuida dessa parte chata: aquecer, repetir, dividir e montar a tabela.

> [!analogia] Duas serras, a mesma tábua
>
> Seu Tião quer saber qual serra corta mais depressa. Não adianta testar uma em pinho e a outra em peroba, nem dar um corte só em cada. Ele separa **tábuas iguais**, faz cem cortes com uma, cem com a outra, e divide o tempo por cem.

```animacao
duas-serras-cpp
```

## A primeira prova

A dúvida: procurar um item em uma lista de 1.000 é mais rápido com `std::vector` ordenado ou com `std::unordered_map`?

```cpp prova.cpp
#include <algorithm>
#include <benchmark/benchmark.h>
#include <unordered_map>
#include <vector>

static void VetorOrdenado(benchmark::State& estado) {
  std::vector<int> v(estado.range(0));
  for (int i = 0; i < int(v.size()); ++i) v[i] = i * 7;
  int alvo = 0;
  for (auto _ : estado) {                       // só isto é cronometrado
    alvo = (alvo + 7 * 31) % (int(v.size()) * 7);
    bool achou = std::ranges::binary_search(v, alvo);
    benchmark::DoNotOptimize(achou);
  }
}

static void TabelaHash(benchmark::State& estado) {
  std::unordered_map<int, int> m;
  int n = estado.range(0);
  for (int i = 0; i < n; ++i) m[i * 7] = i;
  int alvo = 0;
  for (auto _ : estado) {
    alvo = (alvo + 7 * 31) % (n * 7);
    bool achou = m.contains(alvo);
    benchmark::DoNotOptimize(achou);
  }
}

BENCHMARK(VetorOrdenado)->Arg(10)->Arg(1000)->Arg(100'000);
BENCHMARK(TabelaHash)->Arg(10)->Arg(1000)->Arg(100'000);
BENCHMARK_MAIN();
```

```bash
g++ -std=c++23 -O2 prova.cpp -o prova -lbenchmark
./prova
```

```text saída
---------------------------------------------------------------
Benchmark                     Time             CPU   Iterations
---------------------------------------------------------------
VetorOrdenado/10           4.15 ns         4.15 ns    105522518
VetorOrdenado/1000         34.6 ns         34.6 ns     12040615
VetorOrdenado/100000       49.3 ns         49.3 ns      8620603
TabelaHash/10              5.66 ns         5.66 ns     73951268
TabelaHash/1000            5.42 ns         5.42 ns     78502723
TabelaHash/100000          6.15 ns         5.85 ns     65612006
```

Como ler:

| Coluna | Quer dizer |
| --- | --- |
| `VetorOrdenado/1000` | A prova e o tamanho usado |
| Time | Tempo de relógio por volta, em nanossegundos (bilionésimos de segundo) |
| CPU | Tempo em que o processador trabalhou de fato para ela |
| Iterations | Quantas voltas a biblioteca decidiu dar |

O vetor cresce com o tamanho, porque cada busca corta a lista ao meio mais vezes. A tabela quase não muda. Com dez itens, a diferença é tão pequena que não vale a escolha: fique com o que deixa o código mais claro.

## As peças

- `for (auto _ : estado)` é o trecho medido. O que vem antes dele é preparação e **não entra** na conta.
- `benchmark::DoNotOptimize(x)` diz ao compilador: "faça de conta que alguém vai usar `x`".
- `->Arg(1000)` passa um tamanho, que chega em `estado.range(0)`.

## O benchmark de mentira

O que acontece sem o `DoNotOptimize`?

```cpp engano.cpp
#include <benchmark/benchmark.h>

static int somar(int n) {
  int s = 0;
  for (int i = 0; i < n; ++i) s += i * i;
  return s;
}

static void Jogada(benchmark::State& estado) {
  for (auto _ : estado) somar(10'000);
}

static void Usada(benchmark::State& estado) {
  int n = 10'000;
  for (auto _ : estado) {
    benchmark::DoNotOptimize(n);
    benchmark::DoNotOptimize(somar(n));
  }
}

BENCHMARK(Jogada);
BENCHMARK(Usada);
BENCHMARK_MAIN();
```

```bash
g++ -std=c++23 -O2 -w engano.cpp -o engano -lbenchmark && ./engano
```

```text saída
-----------------------------------------------------
Benchmark           Time             CPU   Iterations
-----------------------------------------------------
Jogada          0.000 ns        0.000 ns   1000000000000
Usada            3559 ns         3559 ns        81849
```

Dez mil contas em **zero** nanossegundo. O compilador viu que ninguém usava o resultado e apagou o trabalho todo. Desconfie sempre de um número bom demais. Repare que o `n` também passou pelo `DoNotOptimize`: com um número conhecido, o compilador poderia fazer a conta antes, durante a compilação.

## Saber se a diferença é real

Rode cada prova várias vezes e olhe o resumo:

```text no terminal
./prova --benchmark_repetitions=10 --benchmark_report_aggregates_only=true
```

Ele mostra média, mediana e desvio. Se o desvio é maior que a diferença entre as duas, elas estão **empatadas**.

> [!atencao] A bancada não é a oficina
>
> No benchmark, a função roda sozinha, com tudo já perto do processador. No jogo, ela divide a [memória rápida](/conceitos/cache-da-cpu-e-localidade-em-cpp) com mil outras coisas. Use o benchmark para escolher entre duas formas, e o [profiler](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) para saber se a escolha importou.
