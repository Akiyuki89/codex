> [!definicao]
>
> Uma **dependência** é a regra "B só começa quando A terminar". Anotando essas regras para todas as tarefas, forma-se um **grafo**: caixinhas ligadas por setas. Com ele, o programa descobre sozinho o que pode andar ao mesmo tempo.

> [!analogia] O bolo com cobertura
>
> Para o bolo, é preciso **misturar a massa**, **esquentar o forno**, **assar** e **cobrir**. A cobertura pode ser batida enquanto o bolo assa, e o forno esquenta enquanto se mistura. Mas assar antes de misturar não dá. Ninguém precisa de uma lista em ordem rígida; precisa saber **o que espera o quê**.

```animacao
bolo-com-cobertura-cpp
```

## O quadro como grafo

```text quem espera quem
entrada ──> física ──> colisão ──┐
        └─> inimigos ────────────┼──> desenho
som (não espera ninguém) ────────┘
```

Física e inimigos podem rodar juntos. O som anda por fora. O desenho espera todos.

## A conta que falta

Cada tarefa guarda um número: **quantas ainda faltam antes de mim**. Quando uma termina, desconta 1 de cada uma que a esperava. Quem chega a zero entra na fila:

```cpp grafo.h
#pragma once
#include <atomic>
#include <functional>
#include <latch>
#include <memory>
#include <semaphore>
#include <mutex>
#include <queue>
#include <string>
#include <thread>
#include <vector>

struct Tarefa {
  std::string nome;
  std::function<void()> f;
  std::vector<Tarefa*> depois;                 // quem espera por mim
  int antes = 0;                               // quantas eu espero
  std::atomic<int> faltam = 0;
};

class Grafo {
 public:
  Tarefa& criar(std::string nome, std::function<void()> f) {
    tarefas_.push_back(std::make_unique<Tarefa>());
    tarefas_.back()->nome = std::move(nome);
    tarefas_.back()->f = std::move(f);
    return *tarefas_.back();
  }

  static void ordem(Tarefa& primeiro, Tarefa& segundo) {
    primeiro.depois.push_back(&segundo);
    ++segundo.antes;
  }

  void rodar(int pessoas) {
    const int total = int(tarefas_.size());
    std::latch acabou(total);
    for (auto& t : tarefas_) t->faltam = t->antes;
    for (auto& t : tarefas_) if (t->antes == 0) entrar(t.get());
    std::vector<std::jthread> equipe;
    for (int i = 0; i < pessoas; ++i)
      equipe.emplace_back([&] {
        while (Tarefa* t = pegar()) {
          t->f();
          for (Tarefa* d : t->depois) if (--d->faltam == 0) entrar(d);
          acabou.count_down();
        }
      });
    acabou.wait();
    for (int i = 0; i < pessoas; ++i) entrar(nullptr);     // nulo quer dizer: pode ir
  }

 private:
  void entrar(Tarefa* t) { { std::scoped_lock l(m_); prontas_.push(t); } ha_.release(); }
  Tarefa* pegar() { ha_.acquire(); std::scoped_lock l(m_); Tarefa* t = prontas_.front(); prontas_.pop(); return t; }

  std::vector<std::unique_ptr<Tarefa>> tarefas_;
  std::queue<Tarefa*> prontas_;
  std::mutex m_;
  std::counting_semaphore<> ha_{0};
};
```

O `--d->faltam == 0` é atômico. Se duas tarefas terminarem no mesmo instante, **só uma** delas vê o zero, e a tarefa seguinte entra na fila uma vez só.

## Rodar

As pausas fazem o papel do trabalho:

```cpp quadro.cpp
#include <chrono>
#include <print>
#include "grafo.h"

int main() {
  using namespace std::chrono;
  auto inicio = steady_clock::now();
  std::mutex tela;
  Grafo g;
  auto tarefa = [&](const char* nome, int ms) -> Tarefa& {
    return g.criar(nome, [&, nome, ms] {
      std::this_thread::sleep_for(milliseconds(ms));
      int fim = int(duration_cast<milliseconds>(steady_clock::now() - inicio).count());
      std::scoped_lock l(tela);
      std::println("{:<9} terminou perto de {} ms", nome, (fim + 2) / 10 * 10);
    });
  };
  auto& entrada = tarefa("entrada", 10);
  auto& fisica = tarefa("física", 30);
  auto& inimigos = tarefa("inimigos", 50);
  auto& colisao = tarefa("colisão", 40);
  auto& som = tarefa("som", 60);
  auto& desenho = tarefa("desenho", 20);

  Grafo::ordem(entrada, fisica);
  Grafo::ordem(entrada, inimigos);
  Grafo::ordem(fisica, colisao);
  Grafo::ordem(colisao, desenho);
  Grafo::ordem(inimigos, desenho);
  Grafo::ordem(som, desenho);

  g.rodar(3);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra quadro.cpp -o quadro && ./quadro
```

```text saída
entrada   terminou perto de 10 ms
física    terminou perto de 40 ms
som       terminou perto de 60 ms
inimigos  terminou perto de 60 ms
colisão   terminou perto de 80 ms
desenho   terminou perto de 100 ms
```

Somadas, as tarefas levariam 210 ms. Com três threads, perto de 100.

## O caminho crítico

Por que 100 e não 70, que seria 210 dividido por três? Siga a corrente mais comprida: entrada (10) → física (30) → colisão (40) → desenho (20) = **100**. Ela se chama **caminho crítico**. Nem com mil núcleos o quadro fica menor que isso.

Daí vem um conselho valioso: acelerar os inimigos de 50 para 10 **não muda nada** no total. Só vale mexer em quem está no caminho crítico, ou quebrar uma tarefa dele em pedaços paralelos.

## De onde saem as setas

Olhe os dados:

| Se A... | e B... | Então |
| --- | --- | --- |
| Lê posições | Lê posições | Podem andar juntas |
| Escreve posições | Lê posições | Uma espera a outra |
| Escreve posições | Escreve posições | Uma espera a outra |
| Escreve posições | Escreve sons | Podem andar juntas |

Muitas engines pedem que cada sistema **declare** o que lê e o que escreve, e montam as setas sozinhas. É o que se vê em [Ordem dos sistemas](/conceitos/ordem-dos-sistemas-em-jogos).

> [!atencao] O círculo nunca começa
>
> Se A espera B, B espera C e C espera A, nenhuma chega a zero, e o programa para em silêncio. Confira o grafo ao montá-lo, na versão de desenvolvimento: se não há nenhuma tarefa com zero esperas, ou se sobrou alguma sem rodar, avise na hora.
