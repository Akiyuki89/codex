> [!definicao]
>
> São três ferramentas do C++20 para threads se esperarem. O **semáforo** conta vagas. O **latch** ("trinco") abre quando uma contagem chega a zero, uma vez só. A **barrier** ("barreira") segura todo mundo até o grupo estar completo, e depois começa de novo.

> [!analogia] O estacionamento, a van e a trilha
>
> O **estacionamento** tem três vagas: o quarto carro espera alguém sair. A **van** da excursão parte quando os cinco lugares encherem, e parte uma vez só. Na **trilha**, o grupo combina: em cada placa, todos esperam o último chegar, tomam água e seguem juntos até a próxima placa.

```animacao
estacionamento-van-e-trilha-cpp
```

## Semáforo: três vagas

Seis texturas para ler, e o disco rende melhor com no máximo duas leituras por vez:

```cpp vagas.cpp
#include <algorithm>
#include <atomic>
#include <chrono>
#include <print>
#include <semaphore>
#include <thread>
#include <vector>
using namespace std::chrono_literals;

int main() {
  std::counting_semaphore<2> vagas(2);
  std::atomic<int> dentro = 0, recorde = 0;
  {
    std::vector<std::jthread> leitores;
    for (int i = 0; i < 6; ++i)
      leitores.emplace_back([&] {
        vagas.acquire();                          // ocupa uma vaga, ou espera
        int agora = ++dentro;
        for (int r = recorde; agora > r && !recorde.compare_exchange_weak(r, agora);) {}
        std::this_thread::sleep_for(10ms);        // faz o papel da leitura
        --dentro;
        vagas.release();                          // libera
      });
  }
  std::println("no máximo {} ao mesmo tempo", recorde.load());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra vagas.cpp -o vagas && ./vagas
```

```text saída
no máximo 2 ao mesmo tempo
```

O `<2>` é o máximo que ele aceita, e o `(2)`, quantas vagas há no começo. A linha do `compare_exchange` guarda o recorde com segurança; ela é explicada em [std::atomic](/conceitos/atomic-em-cpp).

O `std::binary_semaphore` tem uma vaga só e serve de **aviso**: uma thread faz `release()`, a outra estava em `acquire()`. Ao contrário da [sineta](/conceitos/variaveis-de-condicao-em-cpp), o aviso fica guardado se ninguém estiver esperando.

## Latch: a van

O jogo só começa quando som, mapa e inimigos estiverem prontos:

```cpp van.cpp
#include <chrono>
#include <latch>
#include <print>
#include <thread>
#include <vector>
using namespace std::chrono_literals;

int main() {
  std::latch faltam(3);
  std::vector<std::jthread> equipe;
  for (int ms : {30, 10, 20})
    equipe.emplace_back([&faltam, ms] {
      std::this_thread::sleep_for(std::chrono::milliseconds(ms));
      std::println("parte de {} ms pronta", ms);
      faltam.count_down();
    });

  faltam.wait();                                  // abre quando a conta chega a zero
  std::println("pode começar");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra van.cpp -o van && ./van
```

```text saída
parte de 10 ms pronta
parte de 20 ms pronta
parte de 30 ms pronta
pode começar
```

Por que não usar `join`? Porque as threads podem **continuar vivas** depois. O latch espera o **trabalho**, e não o fim da thread. Ele não volta: chegou a zero, ficou aberto.

## Barrier: a trilha

Em uma simulação, todos calculam as forças, e **só depois de todos** alguém move. Cada passo tem duas fases, e isso se repete:

```cpp trilha.cpp
#include <array>
#include <barrier>
#include <print>
#include <thread>
#include <vector>

int main() {
  std::array<int, 4> x{0, 10, 20, 30}, novo{};
  int passo = 0;

  // Esta função roda uma vez por encontro, com todos parados.
  auto trocar = [&]() noexcept {
    x = novo;
    ++passo;
    std::println("passo {}: {} {} {} {}", passo, x[0], x[1], x[2], x[3]);
  };
  std::barrier placa(4, trocar);

  std::vector<std::jthread> equipe;
  for (int i = 0; i < 4; ++i)
    equipe.emplace_back([&, i] {
      for (int p = 0; p < 3; ++p) {
        novo[i] = (x[i] + x[(i + 1) % 4]) / 2;      // lê o vizinho, que não pode mudar agora
        placa.arrive_and_wait();
      }
    });
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra trilha.cpp -o trilha && ./trilha
```

```text saída
passo 1: 5 15 25 15
passo 2: 10 20 20 10
passo 3: 15 20 15 10
```

O resultado é igual em toda execução, apesar das quatro threads. Enquanto calculam, todos só **leem** `x` e cada um escreve na própria casa de `novo`. A troca acontece com todo mundo parado na placa. Essa ideia de ler um e escrever no outro é o [Double Buffer](/conceitos/double-buffer-ler-um-escrever-no-outro-em-cpp).

## Qual usar

```ramos
O que você precisa?
Limitar quantos fazem algo ao mesmo tempo -> counting_semaphore
Avisar outra thread, sem perder o aviso -> binary_semaphore
Esperar várias tarefas acabarem, uma vez -> latch
Andar em fases, todos juntos, várias vezes -> barrier
Esperar por uma pergunta mais complicada -> condition_variable
Proteger um dado -> mutex. Nenhum destes serve para isso
```

> [!atencao] Quem não chega trava o grupo
>
> Se uma das threads da barreira sai do laço antes das outras, as demais esperam para sempre. Quem vai embora precisa avisar, com `arrive_and_drop()`, que diminui o tamanho do grupo.
