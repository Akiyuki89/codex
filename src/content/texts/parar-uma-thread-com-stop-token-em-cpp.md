> [!definicao]
>
> Um **`std::stop_token`** ("ficha de parada") é um aviso que uma thread pode consultar para saber se pediram que ela termine. Quem está de fora chama **`request_stop()`**. A thread vê o pedido, arruma o que estava fazendo e sai por conta própria.

> [!analogia] O sinal do fim da aula
>
> Quando bate o **sinal**, ninguém arranca a caneta da mão do aluno. Ele termina a frase, fecha o estojo, põe a cadeira no lugar e sai. Arrancá-lo da cadeira no meio da conta deixaria tinta derramada e a torneira aberta. O sinal é um **pedido**; quem sabe a hora boa de parar é quem está trabalhando.

```animacao
sinal-do-fim-da-aula-cpp
```

## Pedir e conferir

Se o primeiro parâmetro da função é um `std::stop_token`, a `jthread` o preenche sozinha:

```cpp sinal.cpp
#include <chrono>
#include <print>
#include <thread>
using namespace std::chrono_literals;

void lixar(std::stop_token sinal) {
  int rodas = 0;
  while (!sinal.stop_requested()) {            // confere entre uma roda e outra
    std::this_thread::sleep_for(10ms);
    ++rodas;
  }
  std::println("guardei a lixa; {}", rodas > 0 ? "a última roda ficou inteira" : "nem comecei");
}

int main() {
  std::jthread ana(lixar);
  std::this_thread::sleep_for(55ms);
  std::println("Tião: por hoje chega");
  ana.request_stop();
  ana.join();
  std::println("Tião: porta fechada");
}
```

```bash
g++ -std=c++23 -Wall -Wextra sinal.cpp -o sinal && ./sinal
```

```text saída
Tião: por hoje chega
guardei a lixa; a última roda ficou inteira
Tião: porta fechada
```

Ninguém interrompeu uma roda no meio. O `while (!sinal.stop_requested())` é o lugar do `while (true)`.

## O destrutor já pede

Na verdade, as duas linhas `request_stop()` e `join()` são dispensáveis. O destrutor da `jthread` faz as duas, nessa ordem:

```cpp sozinho.cpp
#include <chrono>
#include <print>
#include <thread>
using namespace std::chrono_literals;

class Musica {
 public:
  Musica() : thread_([](std::stop_token sinal) {
    while (!sinal.stop_requested()) std::this_thread::sleep_for(5ms);
    std::println("música parada");
  }) {}

 private:
  std::jthread thread_;                         // por último: morre primeiro
};

int main() {
  Musica m;
  std::println("jogando");
  std::this_thread::sleep_for(20ms);
  std::println("fim da partida");
}
```

```bash
g++ -std=c++23 -Wall -Wextra sozinho.cpp -o sozinho && ./sozinho
```

```text saída
jogando
fim da partida
música parada
```

É [RAII](/conceitos/raii-em-cpp) aplicado a threads: a classe não pode ser destruída com alguém ainda trabalhando dentro dela. Declare a `jthread` como **último membro**. Os membros morrem de baixo para cima, e assim ela para antes de os dados que usa sumirem.

## E se ela estiver dormindo?

Uma thread que dorme por dez segundos só vê o sinal ao acordar. O remédio é uma espera que **acorda com o pedido**. A `std::condition_variable_any` aceita a ficha:

```cpp acorda.cpp
#include <chrono>
#include <condition_variable>
#include <mutex>
#include <print>
#include <thread>
using namespace std::chrono_literals;

int main() {
  auto inicio = std::chrono::steady_clock::now();
  {
    std::jthread salvar([](std::stop_token sinal) {
      std::mutex m;
      std::condition_variable_any cv;
      std::unique_lock trava(m);
      while (!cv.wait_for(trava, sinal, 10s, [&] { return sinal.stop_requested(); }))
        std::println("salvando a partida");
      std::println("recebi o sinal");
    });
    std::this_thread::sleep_for(30ms);
  }
  auto durou = std::chrono::steady_clock::now() - inicio;
  std::println("esperou menos de um segundo? {}", durou < 1s);
}
```

```bash
g++ -std=c++23 -Wall -Wextra acorda.cpp -o acorda && ./acorda
```

```text saída
recebi o sinal
esperou menos de um segundo? true
```

A salvaguarda roda a cada dez segundos e, mesmo assim, o programa fechou na hora. As peças dessa espera estão em [Variáveis de condição](/conceitos/variaveis-de-condicao-em-cpp).

## Três nomes

| Peça | Papel |
| --- | --- |
| `std::stop_source` | Quem pode **pedir**. A `jthread` tem uma dentro |
| `std::stop_token` | Quem pode **conferir**. Barato de copiar |
| `std::stop_callback` | Uma função que roda **quando** o pedido chega |

Você pode criar um `stop_source` próprio e entregar o token dele a várias threads. Um pedido só para todas: bom para "cancelar o carregamento da fase".

> [!atencao] Conferir de vez em quando
>
> Uma thread que calcula por cinco segundos sem olhar o token demora cinco segundos para sair. Confira a cada pedaço de trabalho, e não a cada conta: consultar também custa um pouco.
