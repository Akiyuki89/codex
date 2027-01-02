> [!definicao]
>
> Um **pool de threads** é um grupo de threads criadas uma vez só, que esperam serviço em uma fila. Você entrega uma tarefa; a primeira que estiver livre a executa e volta a esperar. O C++ não traz um pronto, e um básico tem umas quarenta linhas.

> [!analogia] Os entregadores da pizzaria
>
> A pizzaria tem **três entregadores fixos**. As pizzas saem e vão para o balcão; quem volta da rua pega a próxima. Ninguém contrata, treina e demite uma pessoa **a cada pizza**. Em uma noite cheia, os pedidos esperam um pouco no balcão, e a rua não vira um engarrafamento de motos.

```animacao
entregadores-da-pizzaria-cpp
```

## A equipe

```cpp equipe.h
#pragma once
#include <condition_variable>
#include <functional>
#include <future>
#include <mutex>
#include <queue>
#include <thread>
#include <vector>

class Equipe {
 public:
  explicit Equipe(unsigned quantos) {
    for (unsigned i = 0; i < quantos; ++i)
      pessoas_.emplace_back([this](std::stop_token fim) { trabalhar(fim); });
  }

  // Entrega a tarefa e devolve um vale pelo resultado.
  template <class F>
  auto pedir(F f) {
    using R = std::invoke_result_t<F>;
    std::packaged_task<R()> pacote(std::move(f));
    std::future<R> vale = pacote.get_future();
    {
      std::scoped_lock chave(m_);
      fila_.emplace([p = std::move(pacote)]() mutable { p(); });
    }
    temServico_.notify_one();
    return vale;
  }

 private:
  void trabalhar(std::stop_token fim) {
    while (true) {
      std::move_only_function<void()> tarefa;
      {
        std::unique_lock chave(m_);
        if (!temServico_.wait(chave, fim, [this] { return !fila_.empty(); })) return;
        tarefa = std::move(fila_.front());
        fila_.pop();
      }
      tarefa();                                  // sem a chave na mão
    }
  }

  std::mutex m_;
  std::condition_variable_any temServico_;
  std::queue<std::move_only_function<void()>> fila_;
  std::vector<std::jthread> pessoas_;            // por último: para antes de a fila morrer
};
```

Você já conhece as peças: a fila com [variável de condição](/conceitos/variaveis-de-condicao-em-cpp), o [stop_token](/conceitos/parar-uma-thread-com-stop-token-em-cpp) que o destrutor da `jthread` aciona e o [future](/conceitos/futures-promises-e-async-em-cpp). A `std::move_only_function` é do C++23: guarda uma função que não pode ser copiada, como é o caso do `packaged_task`.

Ao fechar, a equipe termina a fila antes de ir embora. O `wait` só devolve "não" quando pediram a parada **e** não há mais nada a fazer.

## Usar

```cpp pizzas.cpp
#include <print>
#include <set>
#include "equipe.h"

int main() {
  std::vector<std::future<int>> vales;
  std::set<std::thread::id> quem;
  std::mutex m;
  {
    Equipe equipe(3);
    for (int i = 1; i <= 100; ++i)
      vales.push_back(equipe.pedir([i, &quem, &m] {
        { std::scoped_lock l(m); quem.insert(std::this_thread::get_id()); }
        std::this_thread::sleep_for(std::chrono::microseconds(200));
        return i * i;
      }));
  }                                              // termina tudo e dispensa a equipe
  long soma = 0;
  for (auto& v : vales) soma += v.get();
  std::println("soma {}, feita por {} threads", soma, quem.size());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra pizzas.cpp -o pizzas && ./pizzas
```

```text saída
soma 338350, feita por 3 threads
```

Cem tarefas, três threads. Os vales continuam valendo depois de a equipe ir embora.

## Quanto custa contratar

```cpp custo.cpp
#include <chrono>
#include <print>
#include "equipe.h"

template <class F>
double micros(F f) {
  auto i = std::chrono::steady_clock::now();
  f();
  return std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - i).count();
}

int main() {
  const int n = 6000;
  double novas = micros([] {                          // três por vez, uma thread para cada tarefa
    for (int i = 0; i < n; i += 3) std::jthread a([] {}), b([] {}), c([] {});
  });
  Equipe equipe(3);
  double pool = micros([&] {                          // as mesmas tarefas, na fila de três pessoas
    std::vector<std::future<void>> vales;
    for (int i = 0; i < n; ++i) vales.push_back(equipe.pedir([] {}));
    for (auto& v : vales) v.get();
  });
  std::println("thread nova: {:.1f} µs por tarefa; pool: {:.1f} µs", novas / n, pool / n);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra custo.cpp -o custo && ./custo
```

```text saída
thread nova: 28.3 µs por tarefa; pool: 3.3 µs
```

Essas tarefas não fazem nada: o que se vê é o custo de entregar. Com o pool ele cai várias vezes, e não some: há a chave, a fila, o vale e, às vezes, uma thread para acordar. Por isso a tarefa precisa ter **tamanho**. Mover uma partícula por tarefa é desperdício; mover um bloco de cinco mil compensa.

## Quantas pessoas

| O que fazem | Quantas |
| --- | --- |
| Contas | O número de núcleos, menos um para a thread principal |
| Esperar disco ou rede | Um pool separado, com mais gente, porque passam o tempo dormindo |

Não misture os dois. Três leituras de disco ocupariam a equipe toda, e as contas do quadro ficariam na fila.

> [!atencao] Esperar dentro da equipe trava a equipe
>
> Se as três pessoas pegaram tarefas que pedem outra tarefa e esperam o `get()`, não sobra ninguém para fazer a que falta. É um [deadlock](/conceitos/condicao-de-corrida-e-deadlock-em-cpp). Ou a tarefa não espera, ou quem espera ajuda a esvaziar a fila, como faz um [job system](/conceitos/job-system-para-jogos).
