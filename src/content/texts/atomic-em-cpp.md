> [!definicao]
>
> **`std::atomic<T>`** guarda um valor cujas operações são **indivisíveis**. Ler, somar 1 e escrever viram um gesto só, que nenhuma outra thread vê pela metade. Para um contador ou uma bandeira, ele substitui o [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp), e costuma ser mais rápido.

> [!analogia] A senha do açougue
>
> Na entrada do açougue há um **rolo de senhas**. Você puxa, sai o 57. Quem puxar depois leva o 58. É impossível dois fregueses saírem com o mesmo número, e não há um funcionário cuidando disso. **Pegar o papel e avançar o rolo são o mesmo gesto**.

```animacao
senha-do-acougue-cpp
```

## Contar sem perder

```cpp senhas.cpp
#include <atomic>
#include <print>
#include <thread>
#include <vector>

int main() {
  std::atomic<int> rolo = 1;
  std::vector<std::vector<int>> pegas(4);
  {
    std::vector<std::jthread> fregueses;
    for (auto& minhas : pegas)
      fregueses.emplace_back([&rolo, &minhas] {
        for (int i = 0; i < 50'000; ++i) minhas.push_back(rolo.fetch_add(1));   // devolve o de antes
      });
  }
  std::vector<bool> vista(200'001);
  int repetidas = 0;
  for (auto& lista : pegas)
    for (int s : lista) { repetidas += vista[s]; vista[s] = true; }
  std::println("próxima senha {}, repetidas {}", rolo.load(), repetidas);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra senhas.cpp -o senhas && ./senhas
```

```text saída
próxima senha 200001, repetidas 0
```

Esse gesto de "puxar o próximo número" é muito usado para dividir trabalho: cada thread pega o índice do próximo pedaço, como no [job system](/conceitos/job-system-para-jogos).

## As operações

| Escrita | O que faz |
| --- | --- |
| `a.load()` ou só `a` | Lê |
| `a.store(5)` ou `a = 5` | Escreve |
| `a.fetch_add(1)` ou `a++` | Soma e devolve o valor **de antes** |
| `++a` | Soma e devolve o valor novo |
| `a.exchange(x)` | Põe `x` e devolve o que havia |
| `a.compare_exchange_weak(esperado, novo)` | Troca **se** ainda vale o esperado |
| `a.wait(v)` e `a.notify_one()` | Dorme enquanto valer `v`; acorda quem dorme |

Cuidado com `a = a + 1`: são **duas** operações, uma leitura e uma escrita, com um buraco no meio. Use `a++` ou `a += 1`.

## Trocar se ninguém mexeu

Guardar o maior dano da partida exige ler, comparar e talvez escrever. Não há um `fetch_max` no C++23. Monta-se um com `compare_exchange`:

```cpp recorde.cpp
#include <atomic>
#include <print>
#include <thread>
#include <vector>

std::atomic<int> maior = 0;

void registrar(int dano) {
  int vi = maior.load();
  while (dano > vi && !maior.compare_exchange_weak(vi, dano)) {
    // alguém mudou no meio do caminho: vi já traz o valor novo; confira de novo
  }
}

int main() {
  {
    std::vector<std::jthread> equipe;
    for (int t = 0; t < 4; ++t)
      equipe.emplace_back([t] { for (int i = 0; i < 100'000; ++i) registrar((i * 7919 + t) % 99'991); });
  }
  std::println("maior dano: {}", maior.load());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra recorde.cpp -o recorde && ./recorde
```

```text saída
maior dano: 99990
```

Leia assim: "ponha `dano`, **se** lá ainda estiver `vi`. Se não estiver, me diga o que há, e eu decido de novo". O `weak` pode falhar sem motivo em alguns processadores, e por isso vive dentro de um laço.

## Uma bandeira

Para avisar que algo terminou, um `std::atomic<bool>` resolve. Um `bool` comum, **não**: é uma corrida, e com `-O2` o compilador pode ler uma vez só e nunca mais olhar. A palavra `volatile` também não conserta; em C++ ela serve para outra coisa.

```cpp bandeira.cpp
#include <atomic>
#include <print>
#include <string>
#include <thread>

int main() {
  std::string mapa;
  std::atomic<bool> pronto = false;
  std::jthread carregar([&] {
    mapa = "três salas e um corredor";
    pronto = true;                        // primeiro o dado, depois a bandeira
    pronto.notify_one();
  });
  pronto.wait(false);                     // dorme enquanto valer false
  std::println("{}", mapa);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra bandeira.cpp -o bandeira && ./bandeira
```

```text saída
três salas e um corredor
```

O texto não é atômico, e ainda assim a leitura é segura: quem viu a bandeira levantada vê tudo o que foi escrito antes dela. O motivo está em [Ordem de memória](/conceitos/ordem-de-memoria-em-cpp).

## Atomic ou mutex?

| Situação | Use |
| --- | --- |
| Um contador, uma bandeira, um índice | `std::atomic` |
| Uma lista, um texto, um mapa | Mutex |
| Dois valores que precisam mudar juntos | Mutex |
| `struct` pequena, de até 8 ou 16 bytes | Talvez `std::atomic`; confira `is_always_lock_free` |

Um `std::atomic` de um tipo grande compila, e esconde uma trava dentro.

> [!atencao] Dois certos não fazem um certo
>
> `if (vidas > 0) --vidas;` com `vidas` atômico ainda está errado: entre a pergunta e a subtração, outra thread pode ter gasto a última. Cada operação é indivisível; a **dupla** não é. Use `compare_exchange`, ou um mutex.
