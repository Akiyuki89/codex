> [!definicao]
>
> Uma estrutura é **sem trava** (*lock-free*) quando as threads não usam [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp), e uma thread parada no meio da tarefa **não impede** as outras de continuar. A mais útil, e a única que vale escrever à mão, é a fila de **um produtor e um consumidor**, conhecida pela sigla SPSC.

> [!analogia] O balcão giratório do sushi
>
> O cozinheiro põe pratos em um **balcão giratório**. O freguês, do outro lado, tira. Cada um cuida da sua ponta. Os dois nunca pedem licença. O cozinheiro só olha se **há lugar** à frente; o freguês, se **há prato**. Com um de cada lado, não há briga. Com três cozinheiros disputando o mesmo espaço vazio, alguém precisaria organizar.

```animacao
balcao-do-sushi-cpp
```

## A fila

Ela é uma [fila circular](/conceitos/fila-circular-feita-a-mao-em-cpp) com dois índices atômicos:

```cpp fila.h
#pragma once
#include <array>
#include <atomic>
#include <cstddef>
#include <optional>

// Um produtor, um consumidor. Capacidade: potência de 2.
template <class T, std::size_t Cap>
class FilaSPSC {
  static_assert((Cap & (Cap - 1)) == 0);

 public:
  bool por(const T& item) {                                        // só o produtor chama
    std::size_t f = fim_.load(std::memory_order_relaxed);          // o índice é meu
    if (f - inicio_.load(std::memory_order_acquire) == Cap) return false;   // cheia
    itens_[f & (Cap - 1)] = item;
    fim_.store(f + 1, std::memory_order_release);                  // publica o item
    return true;
  }

  std::optional<T> tirar() {                                       // só o consumidor chama
    std::size_t i = inicio_.load(std::memory_order_relaxed);
    if (i == fim_.load(std::memory_order_acquire)) return std::nullopt;     // vazia
    T item = itens_[i & (Cap - 1)];
    inicio_.store(i + 1, std::memory_order_release);               // devolve o lugar
    return item;
  }

 private:
  std::array<T, Cap> itens_{};
  alignas(64) std::atomic<std::size_t> inicio_ = 0;                // cada um na sua linha
  alignas(64) std::atomic<std::size_t> fim_ = 0;
};
```

Três ideias sustentam tudo:

- O produtor é o **único** que escreve em `fim_`. O consumidor é o único que escreve em `inicio_`. Ninguém disputa.
- O item é escrito **antes** de o índice andar. É a [carta antes da bandeira](/conceitos/ordem-de-memoria-em-cpp), com release e acquire.
- Os índices só crescem. O `& (Cap - 1)` acha a casa, e a diferença entre eles diz quantos itens há.

O `alignas(64)` evita o [falso compartilhamento](/conceitos/falso-compartilhamento-em-cpp) entre os dois.

## Testar e comparar

```cpp teste.cpp
#include <algorithm>
#include <chrono>
#include <mutex>
#include <print>
#include <queue>
#include <thread>
#include <vector>
#include "fila.h"

const int N = 2'000'000;

struct ComTrava {
  std::mutex m;
  std::queue<int> q;
  bool por(int v) { std::scoped_lock l(m); if (q.size() == 1024) return false; q.push(v); return true; }
  std::optional<int> tirar() {
    std::scoped_lock l(m);
    if (q.empty()) return std::nullopt;
    int v = q.front(); q.pop(); return v;
  }
};

template <class Fila>
void medir(const char* nome) {
  std::vector<double> tempos;
  bool emOrdem = true;
  for (int vez = 0; vez < 7; ++vez) {
    Fila fila;
    auto inicio = std::chrono::steady_clock::now();
    {
      std::jthread produtor([&] { for (int i = 0; i < N; ++i) while (!fila.por(i)) std::this_thread::yield(); });
      std::jthread consumidor([&] {
        for (int i = 0; i < N;) {
          auto v = fila.tirar();
          if (!v) { std::this_thread::yield(); continue; }
          emOrdem = emOrdem && *v == i++;
        }
      });
    }
    tempos.push_back(std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - inicio).count() / N);
  }
  std::ranges::sort(tempos);
  std::println("{:<10} {:5.1f} ns por item, todos em ordem: {}", nome, tempos[3], emOrdem);
}

int main() {
  medir<FilaSPSC<int, 1024>>("sem trava");
  medir<ComTrava>("com mutex");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
sem trava    5.3 ns por item, todos em ordem: true
com mutex  177.8 ns por item, todos em ordem: true
```

Dois milhões de itens passaram de uma thread para a outra, nenhum perdido ou trocado. A diferença de tempo existe, e quase nunca é ela o motivo da escolha.

## O motivo verdadeiro

A **thread de som** precisa entregar o próximo pedacinho de áudio em poucos milissegundos, sempre. Se ela espera por um mutex e quem o segura foi posto para dormir pelo sistema, o som **estala**. Com a fila sem trava, o pior caso é "não há nada novo", e a música segue. Veja [Áudio sem falhas](/conceitos/audio-sem-falhas-a-thread-de-som).

Outros usos em jogos: eventos de entrada, mensagens de log, comandos do jogo para a [thread de desenho](/conceitos/a-thread-do-jogo-e-a-thread-de-desenho).

## Onde a coisa complica

| Quem usa | Dificuldade |
| --- | --- |
| Um põe, um tira (SPSC) | A de cima |
| Muitos põem, um tira (MPSC) | Disputa pelo mesmo índice: `compare_exchange` e itens "meio prontos" |
| Muitos dos dois lados (MPMC) | Assunto de artigo científico |

Há ainda o problema **ABA**: uma thread lê o endereço A, dorme, outra apaga A e cria um item novo **no mesmo endereço**, e a primeira acorda achando que nada mudou. Nas filas de muitos, use uma biblioteca testada, como a `moodycamel::ConcurrentQueue`, ou um mutex com uma lista.

> [!nao] Sem trava não é sem espera
>
> O nome promete que **alguém** sempre avança, e não que **você** nunca repete a tentativa. Quando cada thread termina em um número fixo de passos, o nome é *wait-free*. A fila SPSC acima é desse segundo tipo.

> [!atencao] Um produtor quer dizer um
>
> Duas threads chamando `por()` na fila acima corrompem os itens, em silêncio. Escreva a regra no nome do tipo, como `FilaSPSC`, e rode o [ThreadSanitizer](/conceitos/threadsanitizer-em-cpp) nos testes.
