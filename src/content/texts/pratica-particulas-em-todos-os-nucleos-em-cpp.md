> [!definicao]
>
> Nesta prática, um milhão de faíscas voam, batem no chão e se apagam, com o trabalho dividido pelo [job system](/conceitos/job-system-para-jogos). O desafio não é dividir. É dividir **sem mudar o resultado**: o jogo precisa dar a mesma resposta em um computador de quatro núcleos e em um de dezesseis.

> [!analogia] Pintar a cerca comprida
>
> A cerca tem mil tábuas, e são quatro pintores. Dividir é imediato: cada um fica com um **trecho**. Os problemas aparecem nas sobras: um balde de tinta só (todos esperam), a lista de tábuas podres (todos escrevem no mesmo papel) e a emenda entre dois trechos. Resolvidos os três, a cerca fica **idêntica** à pintada por um só.

```animacao
cerca-comprida-cpp
```

## As três armadilhas

| Na versão de uma thread | Com várias | Conserto |
| --- | --- | --- |
| Um gerador de números sorteia tudo | Corrida, e a ordem do sorteio muda | O sorteio depende do **número da partícula** |
| `mortas.push_back(i)` | Corrida na lista | Uma lista por pedaço, juntadas no fim |
| `energia += ...` | Corrida na soma | Uma soma por pedaço |

## O código

O `jobs.h` é o do artigo [Job system para jogos](/conceitos/job-system-para-jogos). A arrumação é [SoA](/conceitos/aos-e-soa-em-cpp):

```cpp faiscas.h
#pragma once
#include <cmath>
#include <cstdint>
#include "jobs.h"

// Sorteia um número de 0 a 1 só a partir de (partícula, quadro). Não guarda nada.
inline float sorteio(std::uint32_t i, std::uint32_t quadro) {
  std::uint32_t h = i * 0x9E3779B1u ^ quadro * 0x85EBCA77u;
  h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12; h *= 0x297A2D39u; h ^= h >> 15;
  return float(h >> 8) / 16'777'216.0f;
}

class Faiscas {
 public:
  explicit Faiscas(int n) : n_(n), x(n), y(n), vx(n), vy(n), vida(n) { for (int i = 0; i < n; ++i) nascer(i, 0); }

  void passo(Jobs& jobs, std::uint32_t quadro) {
    const int pedaco = 8192;
    mortas_.resize((n_ + pedaco - 1) / pedaco);
    jobs.paraCada(n_, pedaco, [&](int de, int ate) {
      auto& minhas = mortas_[de / pedaco];                  // a lista deste pedaço
      minhas.clear();
      for (int i = de; i < ate; ++i) {
        float vento = std::sin(y[i] * 0.05f + quadro * 0.1f) * 3;
        float freio = std::exp(-0.01f * (vx[i] * vx[i] + vy[i] * vy[i]) * DT);
        vx[i] = (vx[i] + vento * DT) * freio;
        vy[i] = (vy[i] - 9.8f * DT) * freio;
        x[i] += vx[i] * DT;
        y[i] += vy[i] * DT;
        if (y[i] < 0) { y[i] = 0; vy[i] *= -0.5f; }
        vida[i] -= DT;
        if (vida[i] <= 0) minhas.push_back(i);
      }
    });
    renascidas = 0;
    for (auto& lista : mortas_) for (int i : lista) { nascer(i, quadro); ++renascidas; }   // em ordem
  }

  std::uint64_t controle() const {                          // muda se alguém sair do lugar
    std::uint64_t h = 0;
    for (int i = 0; i < n_; ++i) h = h * 31 + std::uint64_t(x[i] * 1000) + std::uint64_t(y[i] * 1000);
    return h;
  }

  int renascidas = 0;

 private:
  void nascer(int i, std::uint32_t quadro) {
    float s = sorteio(i, quadro), angulo = s * 6.2831f;
    x[i] = 500; y[i] = 1;
    vx[i] = std::cos(angulo) * 20; vy[i] = 10 + s * 15;
    vida[i] = 1 + sorteio(i, quadro + 7);
  }
  static constexpr float DT = 1 / 60.f;
  int n_;
  std::vector<float> x, y, vx, vy, vida;
  std::vector<std::vector<int>> mortas_;
};
```

As mortas renascem **na ordem dos pedaços**, e não na ordem em que as threads acabaram. É isso que mantém o resultado igual.

## Medir

```cpp medir.cpp
#include <chrono>
#include <print>
#include "faiscas.h"

int main() {
  double uma = 0;
  for (int threads : {1, 2, 3, 4}) {
    Jobs jobs(threads - 1);                                 // a principal também trabalha
    Faiscas f(1'000'000);
    std::vector<double> t;
    for (std::uint32_t q = 1; q <= 90; ++q) {
      auto ini = std::chrono::steady_clock::now();
      f.passo(jobs, q);
      t.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - ini).count());
    }
    std::uint64_t c = f.controle();
    std::ranges::sort(t);
    double ms = t[t.size() / 2];
    if (threads == 1) uma = ms;
    std::println("{} thread(s): {:5.1f} ms por quadro, {:.1f}x, controle {:016x}", threads, ms, uma / ms, c);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra medir.cpp -o medir && ./medir
```

```text saída
1 thread(s):   8.6 ms por quadro, 1.0x, controle a4e3e29b307d8cd5
2 thread(s):   4.5 ms por quadro, 1.9x, controle a4e3e29b307d8cd5
3 thread(s):   3.2 ms por quadro, 2.7x, controle a4e3e29b307d8cd5
4 thread(s):   2.3 ms por quadro, 3.7x, controle a4e3e29b307d8cd5
```

O controle é idêntico nas quatro linhas. Cada thread a mais ajudou, porque a conta de cada partícula é pesada: um seno e uma exponencial. Quatro threads não deram quatro vezes: a máquina tinha outros programas abertos, e reunir todo mundo no fim do quadro também custa.

## Quando não escala

Tirando o seno e a exponencial, sobra uma soma. Aí o processador termina antes de a memória entregar o próximo dado, e as quatro threads disputam o mesmo caminho até ela. Um exemplo com quatro listas grandes:

```cpp leve.cpp
#include <chrono>
#include <print>
#include "jobs.h"

int main() {
  const int n = 20'000'000;
  std::vector<float> x(n), y(n), vx(n, 1), vy(n, 1);
  double uma = 0;
  for (int threads : {1, 2, 4}) {
    Jobs jobs(threads - 1);
    std::vector<double> t;
    for (int r = 0; r < 15; ++r) {
      auto ini = std::chrono::steady_clock::now();
      jobs.paraCada(n, 65'536, [&](int de, int ate) { for (int i = de; i < ate; ++i) { x[i] += vx[i]; y[i] += vy[i]; } });
      t.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - ini).count());
    }
    std::ranges::sort(t);
    if (threads == 1) uma = t[7];
    std::println("{} thread(s): {:5.1f} ms, {:.1f}x", threads, t[7], uma / t[7]);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra leve.cpp -o leve && ./leve
```

```text saída
1 thread(s):  16.4 ms, 1.0x
2 thread(s):  10.5 ms, 1.6x
4 thread(s):   8.7 ms, 1.9x
```

O ganho fica longe de quatro. Nesse caso, o caminho é reduzir o que se lê: números menores, menos colunas, ou fazer **mais contas por passada**.

## Para continuar

- Rode com o [ThreadSanitizer](/conceitos/threadsanitizer-em-cpp) e uma quantidade menor.
- Troque o tamanho do pedaço de 8.192 para 500 e para 200.000, e explique os tempos.
- Desenhe na tela: veja [Partículas em C++](/conceitos/particulas-em-cpp), o projeto completo.

> [!atencao] Igual aqui, diferente ali
>
> Este controle vale para o **mesmo programa**, na mesma máquina ou em outra do mesmo tipo. Outro compilador, ou outro processador, pode arredondar o seno de um jeito diferente. Jogos em rede que dependem de contas idênticas precisam de [mais cuidado](/conceitos/ponto-fixo-e-contas-repetiveis).
