> [!definicao]
>
> Um **`std::future<T>`** é a promessa de um valor do tipo `T` que alguém está preparando. Você segue a vida e, quando precisar, chama **`get()`**: se já está pronto, recebe; se não, espera. O **`std::async`** é o jeito mais curto de conseguir um.

> [!analogia] O aparelhinho da lanchonete
>
> Você pede o lanche e recebe um **aparelhinho que vibra**. Ele não mata a fome, mas **vale um lanche**. Você escolhe a mesa, busca o guardanapo. Quando vibra, troca-o pelo prato. E, se a cozinha queimou tudo, é ao devolver o aparelhinho que você **fica sabendo**.

```animacao
aparelhinho-da-lanchonete-cpp
```

## Pedir e receber

```cpp lanche.cpp
#include <chrono>
#include <future>
#include <print>
#include <string>
#include <thread>
using namespace std::chrono_literals;

std::string lerMapa(int fase) {
  std::this_thread::sleep_for(50ms);                 // faz o papel do disco
  return "mapa da fase " + std::to_string(fase);
}

int main() {
  auto inicio = std::chrono::steady_clock::now();

  std::future<std::string> um = std::async(std::launch::async, lerMapa, 1);
  std::future<std::string> dois = std::async(std::launch::async, lerMapa, 2);
  std::println("os dois pedidos saíram");

  std::println("{}; {}", um.get(), dois.get());
  auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(std::chrono::steady_clock::now() - inicio);
  std::println("menos de 100 ms? {}", ms < 100ms);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra lanche.cpp -o lanche && ./lanche
```

```text saída
os dois pedidos saíram
mapa da fase 1; mapa da fase 2
menos de 100 ms? true
```

Duas leituras de 50 ms couberam em menos de 100, porque andaram juntas. Não houve variável compartilhada, nem mutex. O valor **mudou de mão** dentro do future.

Escreva sempre `std::launch::async`. Sem isso, a biblioteca pode escolher rodar a função só no `get()`, na mesma thread, e a vantagem some em silêncio.

## Perguntar sem esperar

No quadro do jogo não se pode esperar. `wait_for` com tempo zero é uma pergunta:

```cpp pergunta.cpp
#include <chrono>
#include <future>
#include <print>
#include <thread>
using namespace std::chrono_literals;

int main() {
  auto mapa = std::async(std::launch::async, [] { std::this_thread::sleep_for(45ms); return 42; });

  int quadros = 0;
  while (mapa.wait_for(0ms) != std::future_status::ready) {
    ++quadros;                                        // o jogo segue desenhando
    std::this_thread::sleep_for(10ms);
  }
  std::println("o mapa {} chegou; nesse meio tempo, mais de 3 quadros? {}", mapa.get(), quadros > 3);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra pergunta.cpp -o pergunta && ./pergunta
```

```text saída
o mapa 42 chegou; nesse meio tempo, mais de 3 quadros? true
```

## Quando a cozinha queima

Uma exceção dentro de uma `jthread` derruba o programa. Dentro de um `async`, ela **viaja** pelo future:

```cpp queimou.cpp
#include <future>
#include <print>
#include <stdexcept>

int main() {
  auto f = std::async(std::launch::async, []() -> int { throw std::runtime_error("arquivo fase9.map sumiu"); });
  try {
    f.get();
  } catch (const std::exception& e) {
    std::println("não deu: {}", e.what());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra queimou.cpp -o queimou && ./queimou
```

```text saída
não deu: arquivo fase9.map sumiu
```

Se ninguém chama `get()`, o erro se perde calado.

## As outras duas peças

O future é a ponta de quem **recebe**. Do outro lado pode estar:

| Peça | Para quê |
| --- | --- |
| `std::async` | Cria a thread e liga tudo sozinho |
| `std::promise<T>` | Você entrega o valor à mão, com `set_value`, de onde quiser |
| `std::packaged_task` | Embrulha uma função: ao ser chamada, preenche o future. É a peça do [pool](/conceitos/pool-de-threads-em-cpp) |
| `std::shared_future<T>` | Várias threads podem ler o mesmo resultado |

```cpp promessa.cpp
#include <future>
#include <print>
#include <thread>

int main() {
  std::promise<int> promessa;
  std::future<int> vale = promessa.get_future();
  std::jthread carregador([&promessa] {
    promessa.set_value(7);                       // o aparelhinho vibra aqui
    // e a thread pode continuar com outra coisa
  });
  std::println("{}", vale.get());
}
```

```bash
g++ -std=c++23 -Wall -Wextra promessa.cpp -o promessa && ./promessa
```

```text saída
7
```

## Limites

- `get()` só vale **uma vez**. Depois dele, o future está vazio.
- Não há "quando estiver pronto, faça isto" no padrão. Para encadear tarefas, veja [Dependências entre tarefas](/conceitos/dependencias-entre-tarefas-em-cpp).
- Cada `async` costuma criar uma thread. Para centenas de tarefas pequenas, use um [pool](/conceitos/pool-de-threads-em-cpp).

O C++26, com publicação oficial pendente em janeiro de 2027, traz o `std::execution`, um conjunto novo para descrever e encadear tarefas. O GCC 15 usado aqui ainda não o tem.

> [!atencao] O vale jogado fora espera
>
> `std::async(std::launch::async, salvar);`, sem guardar o resultado, **não** roda em segundo plano. O future devolvido morre na mesma linha, e o destrutor dele espera a tarefa acabar. Guarde o future em um lugar que dure.
