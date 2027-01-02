> [!definicao]
>
> Um **job system** é o pool de threads feito sob medida para o quadro de um jogo. O trabalho é cortado em **jobs**, pedaços de poucos microssegundos a um ou dois milissegundos. Todos os núcleos pegam jobs até acabarem, **inclusive a thread principal**, e o quadro só segue quando o último termina.

> [!analogia] O mutirão da laje
>
> Para encher a laje, os vizinhos fazem um **mutirão**. Ninguém recebe "a sua parte" de manhã. Há um monte de baldes, e quem está livre **pega o próximo**. O forte leva vinte, o cansado leva oito, e acabam todos juntos. O dono da casa não fica olhando: carrega também.

```animacao
mutirao-da-laje-cpp
```

## Por que não uma thread por sistema

Parece natural: uma thread para a física, uma para o som, uma para os inimigos. Muitos jogos já foram assim. O problema é que o quadro passa a durar o tempo da **mais pesada**, e as outras esperam. Com dezesseis núcleos e quatro sistemas, doze ficam olhando. Cortando a física em quarenta pedaços, todos trabalham.

## Um parallel for

A operação mais útil é "faça isto para cada item, dividido". Este sistema pequeno a oferece:

```cpp jobs.h
#pragma once
#include <algorithm>
#include <atomic>
#include <functional>
#include <thread>
#include <vector>

class Jobs {
 public:
  explicit Jobs(int ajudantes) {
    for (int i = 0; i < ajudantes; ++i)
      equipe_.emplace_back([this](std::stop_token fim) {
        int vista = 0;
        while (true) {
          rodada_.wait(vista);                     // dorme até começar uma rodada nova
          vista = rodada_;
          if (fim.stop_requested()) return;
          pegarBaldes();
          if (--faltam_ == 0) faltam_.notify_one();
        }
      });
  }

  ~Jobs() {
    for (auto& t : equipe_) t.request_stop();
    ++rodada_;
    rodada_.notify_all();
  }

  // Chama f(de, ate) para pedaços de 0 a n, em todas as threads, e espera acabar.
  void paraCada(int n, int pedaco, const std::function<void(int, int)>& f) {
    f_ = &f; n_ = n; pedaco_ = pedaco;
    proximo_ = 0;
    faltam_ = int(equipe_.size());
    ++rodada_;
    rodada_.notify_all();
    pegarBaldes();                                 // o dono da casa também carrega
    for (int resta; (resta = faltam_) != 0;) faltam_.wait(resta);
  }

 private:
  void pegarBaldes() {
    for (int de; (de = proximo_.fetch_add(pedaco_)) < n_;) (*f_)(de, std::min(de + pedaco_, n_));
  }

  const std::function<void(int, int)>* f_ = nullptr;
  int n_ = 0, pedaco_ = 1;
  std::atomic<int> rodada_ = 0, proximo_ = 0, faltam_ = 0;
  std::vector<std::jthread> equipe_;
};
```

O coração é uma linha: `proximo_.fetch_add(pedaco_)`. É a [senha do açougue](/conceitos/atomic-em-cpp): cada thread puxa o começo do próximo pedaço, e ninguém recebe o mesmo.

## Usar no quadro

Alguns inimigos dão mais trabalho que outros, como na vida:

```cpp quadro.cpp
#include <algorithm>
#include <chrono>
#include <cmath>
#include <print>
#include "jobs.h"

float pensar(int i) {                              // os últimos dão 20 vezes mais trabalho
  float s = 0;
  int voltas = i > 9000 ? 4000 : 200;
  for (int k = 1; k < voltas; ++k) s += std::sin(float(i + k));
  return s;
}

int main() {
  Jobs jobs(3);                                    // 3 ajudantes e a principal
  std::vector<float> r(10'000);
  auto medir = [&](const char* nome, int pedaco) {
    std::vector<double> t;
    for (int i = 0; i < 11; ++i) {
      auto ini = std::chrono::steady_clock::now();
      jobs.paraCada(10'000, pedaco, [&](int de, int ate) { for (int k = de; k < ate; ++k) r[k] = pensar(k); });
      t.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - ini).count());
    }
    std::ranges::sort(t);
    std::println("{:<26} {:5.1f} ms", nome, t[5]);
  };
  medir("1 pedaço de 10000", 10'000);
  medir("4 pedaços de 2500", 2500);
  medir("100 pedaços de 100", 100);
  medir("10000 pedaços de 1", 1);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra quadro.cpp -o quadro && ./quadro
```

```text saída
1 pedaço de 10000           21.6 ms
4 pedaços de 2500           16.2 ms
100 pedaços de 100           6.7 ms
10000 pedaços de 1           8.2 ms
```

Com um pedaço só, uma thread faz tudo. Com quatro pedaços iguais, um deles ficou com **todos** os inimigos pesados, e três pessoas esperaram por uma. Com cem, quem acaba cedo pega mais um, e a carga se ajeita. Com dez mil, o ganho se mantém aqui porque cada item ainda é grande; com itens minúsculos, o tempo iria embora em puxar senhas.

Comece com pedaços que levem **uns cem microssegundos** e ajuste medindo.

## As regras de um job

- **Roda até o fim.** Não dorme, não lê disco, não espera mutex demorado.
- **Escreve só no que é dele.** O pedaço de 100 a 200 escreve nas casas de 100 a 200.
- **Lê o que ninguém está mudando.** Se precisa do vizinho, leia a cópia do quadro anterior, como no [Double Buffer](/conceitos/double-buffer-ler-um-escrever-no-outro-em-cpp).
- **Não pede memória**, se puder. O alocador geral é dividido por todos.

## Como as engines fazem

| Ideia | O que resolve |
| --- | --- |
| Roubo de tarefas (*work stealing*) | Cada thread tem a própria fila. Quem esvazia a sua rouba do fim da fila de outra. Menos disputa que uma fila só |
| [Dependências](/conceitos/dependencias-entre-tarefas-em-cpp) | "Animar só depois da física" |
| Fibras | Um job pode pausar no meio e deixar o núcleo livre. Usado por alguns estúdios grandes |
| Prioridade | O que o quadro atual precisa passa na frente |

A Unreal tem o *Task Graph* e o `ParallelFor`; a Unity, o *C# Job System*. Fora das engines, bibliotecas como a oneTBB e a enkiTS entregam isso pronto.

> [!atencao] Nem tudo se divide
>
> Se 30% do quadro precisa rodar em sequência, nem com mil núcleos o quadro fica mais de 3,3 vezes mais rápido. É a [lei de Amdahl](/conceitos/medir-antes-de-otimizar-em-cpp). Antes de dividir o que já é rápido, procure o que ainda está em fila indiana.
