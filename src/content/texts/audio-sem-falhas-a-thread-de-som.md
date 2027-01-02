> [!definicao]
>
> O som é produzido em uma **thread separada**. A placa de som avisa: "preciso das próximas 512 amostras". Uma função sua, o **callback de áudio**, enche o bloco e devolve. Isso se repete dezenas ou centenas de vezes por segundo, e **nunca pode atrasar**.

> [!analogia] A lenha na fogueira
>
> No acampamento, alguém cuida da fogueira. A cada dez minutos, põe uma tora. Se for buscar lenha no mato e demorar, o fogo **apaga**, e todos notam. Por isso a lenha fica empilhada **ao lado**, e quem cuida do fogo não sai para conversar. Com toras maiores dá para se distrair mais. Mas, se pedirem fogo alto agora, ele só cresce na **próxima** tora.

```animacao
lenha-na-fogueira-cpp
```

## O prazo

Um bloco de 512 amostras, a 48.000 por segundo, dura 512 ÷ 48.000 = **10,7 milésimos** de segundo. Esse é o prazo. Um quadro de vídeo atrasado passa despercebido. Um bloco de áudio atrasado vira um **estalo**, e o ouvido não perdoa.

| Bloco | Dura | Efeito |
| --- | --- | --- |
| 128 | 2,7 ms | Resposta ótima, pouca folga |
| 512 | 10,7 ms | Um meio-termo comum |
| 2.048 | 42,7 ms | Muita folga, e o tiro soa atrasado |

O programa simula dez minutos de áudio. Encher o bloco leva 1 décimo do tempo dele, e de vez em quando alguma coisa segura a thread:

```cpp folga.cpp
#include <print>
#include <random>

int main() {
  for (bool tropeca : {true, false}) {
    std::println("{}", tropeca ? "pedindo memória e travando dentro do callback:" : "sem esperar por ninguém:");
    for (int bloco : {128, 256, 512, 1024, 2048}) {
      std::mt19937 sorte(9);
      std::uniform_real_distribution<double> moeda(0, 1);
      const double prazo = bloco / 48.0;                        // milésimos de segundo
      const int pedidos = int(600'000 / prazo);                 // dez minutos
      int estalos = 0;
      for (int i = 0; i < pedidos; ++i) {
        double demora = prazo * 0.1;
        if (tropeca && moeda(sorte) < 0.002) demora += 30 * moeda(sorte);      // espera de até 30 ms
        estalos += demora > prazo;
      }
      std::println("  bloco de {:>4}: prazo de {:>4.1f} ms, {:>3} estalos", bloco, prazo, estalos);
    }
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra folga.cpp -o folga && ./folga
```

```text saída
pedindo memória e travando dentro do callback:
  bloco de  128: prazo de  2.7 ms, 432 estalos
  bloco de  256: prazo de  5.3 ms, 203 estalos
  bloco de  512: prazo de 10.7 ms,  79 estalos
  bloco de 1024: prazo de 21.3 ms,  22 estalos
  bloco de 2048: prazo de 42.7 ms,   0 estalos
sem esperar por ninguém:
  bloco de  128: prazo de  2.7 ms,   0 estalos
  bloco de  256: prazo de  5.3 ms,   0 estalos
  bloco de  512: prazo de 10.7 ms,   0 estalos
  bloco de 1024: prazo de 21.3 ms,   0 estalos
  bloco de 2048: prazo de 42.7 ms,   0 estalos
```

As esperas são sorteadas, com números escolhidos para a simulação. O padrão é o que interessa: bloco maior esconde tropeços, e a cura de verdade é **não tropeçar**.

## O que é proibido no callback

| Não faça | Porque |
| --- | --- |
| `new`, `push_back` que cresce | Pode esperar por uma trava do sistema |
| [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp) | O jogo pode estar com a chave, e dormindo |
| Ler arquivo | O disco demora o quanto quiser |
| `std::print` | Também trava e espera |
| Esperar o jogo terminar algo | Inverte quem manda |

Tudo de que o callback precisa já está pronto antes: o som carregado, a memória reservada.

## Como o jogo manda recados

Uma fila [sem trava](/conceitos/filas-sem-trava-lock-free-em-cpp), com **um** que escreve, o jogo, e **um** que lê, o áudio. O jogo põe "toque o som 3, volume 0,8". O callback, antes de encher o bloco, lê o que houver. Fila vazia? Segue em frente.

```cpp recados.h
#pragma once
#include <array>
#include <atomic>
#include <cstddef>

struct Recado { int som; float volume; };

template <std::size_t N>
class Fila {                                                   // um escreve, um lê
 public:
  bool por(Recado r) {
    const std::size_t f = fim_.load(std::memory_order_relaxed);
    if (f - inicio_.load(std::memory_order_acquire) == N) return false;      // cheia: o jogo decide o que fazer
    dados_[f % N] = r;
    fim_.store(f + 1, std::memory_order_release);              // só agora o outro lado enxerga
    return true;
  }
  bool tirar(Recado& r) {
    const std::size_t i = inicio_.load(std::memory_order_relaxed);
    if (i == fim_.load(std::memory_order_acquire)) return false;
    r = dados_[i % N];
    inicio_.store(i + 1, std::memory_order_release);
    return true;
  }

 private:
  std::array<Recado, N> dados_{};
  alignas(64) std::atomic<std::size_t> inicio_{0};
  alignas(64) std::atomic<std::size_t> fim_{0};
};
```

```cpp main.cpp
#include <chrono>
#include <cmath>
#include <print>
#include <thread>
#include "recados.h"

struct Voz { float fase = 0, hertz = 0, volume = 0; };

int main() {
  Fila<256> fila;
  int tocados = 0;
  float pico = 0;

  std::jthread audio([&](std::stop_token pare) {               // faz o papel da placa de som
    std::array<Voz, 8> vozes{};                                // memória reservada antes de começar
    std::array<float, 512> bloco;
    Recado r;
    bool resta = true;
    while (!pare.stop_requested() || resta) {
      resta = false;
      while (fila.tirar(r)) {                                  // 1. lê os recados, sem esperar
        vozes[tocados++ % vozes.size()] = {0, 200.0f + 50 * r.som, r.volume};
        resta = true;
      }
      for (float& a : bloco) {                                 // 2. enche o bloco
        a = 0;
        for (Voz& v : vozes) {
          a += v.volume * std::sin(v.fase);
          v.fase = std::fmod(v.fase + 6.2831853f * v.hertz / 48000, 6.2831853f);
          v.volume *= 0.9995f;                                 // some aos poucos
        }
        pico = std::max(pico, std::abs(a));
      }
      std::this_thread::sleep_for(std::chrono::milliseconds(2));
    }
  });

  int recusados = 0;
  for (int quadro = 0; quadro < 200; ++quadro) {               // o jogo, no ritmo dele
    for (int i = 0; i < 5; ++i) recusados += !fila.por({i, 0.1f});
    std::this_thread::sleep_for(std::chrono::milliseconds(1));
  }
  audio.request_stop();
  audio.join();
  std::println("pedidos: 1000, tocados: {}, recusados: {}", tocados, recusados);
  std::println("pico dentro do limite: {}", pico <= 1);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
pedidos: 1000, tocados: 1000, recusados: 0
pico dentro do limite: true
```

Os mil recados chegaram, e nenhum dos dois lados esperou pelo outro. Em um jogo, quem chama a função é a biblioteca de som, e o `sleep` não existe.

## E a música, que vem do disco?

Uma **terceira** thread lê o arquivo e enche um reservatório com alguns décimos de segundo. O callback só tira de lá. É a pilha de lenha. Na raylib, quem reabastece é o `UpdateMusicStream`, chamado a cada quadro, e por isso um quadro muito longo corta a música. Há o que fazer: carregar fases [em segundo plano](/conceitos/carregar-em-segundo-plano-sem-travar-em-cpp).

## Parâmetros que mudam aos pulos

Mudar o volume de 0,2 para 0,9 entre um bloco e outro cria um degrau na onda, que se ouve como um tique. Dentro do callback, leve o valor antigo até o novo **ao longo do bloco**.

> [!nao] Você vai precisar escrever isto?
>
> Para tocar efeitos e música, não: raylib, SDL, FMOD e Wwise já fazem. Conhecer o prazo serve para entender o estalo, e para quando você gerar som por código.

> [!atencao] Funciona no meu computador
>
> Em uma máquina folgada, um `mutex` no callback pode passar meses sem dar problema. Aí alguém joga com o navegador aberto, e o som picota. Procure as chamadas proibidas **lendo** o código, e não esperando o defeito.
