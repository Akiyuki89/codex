> [!definicao]
>
> Uma **thread** é uma linha de execução: alguém lendo o seu código e obedecendo, instrução por instrução. Todo programa começa com uma. Criando outras, várias partes do programa andam **ao mesmo tempo**, cada uma em um núcleo do processador. Em C++ moderno, elas se criam com **`std::jthread`**.

> [!analogia] Chamar um ajudante
>
> Seu Tião precisa cozinhar a cola e lixar trinta rodas. Sozinho, faz uma coisa e depois a outra. Chamando a Ana, ele diz "**cuide da cola**" e começa a lixar na mesma hora. No fim do dia há uma regra: a oficina **só fecha quando a Ana terminar**. Trancar a porta com ela lá dentro seria um desastre.

```animacao
chamar-ajudante-cpp
```

## A primeira ajudante

```cpp cola.cpp
#include <chrono>
#include <print>
#include <thread>
using namespace std::chrono_literals;

void cozinharCola() {
  std::println("Ana: comecei a cola");
  std::this_thread::sleep_for(60ms);
  std::println("Ana: a cola está pronta");
}

int main() {
  std::jthread ana(cozinharCola);              // já começou!
  std::this_thread::sleep_for(20ms);
  std::println("Tião: lixando as rodas");
}                                              // aqui a main espera a Ana
```

```bash
g++ -std=c++23 -Wall -Wextra cola.cpp -o cola && ./cola
```

```text saída
Ana: comecei a cola
Tião: lixando as rodas
Ana: a cola está pronta
```

A mensagem do seu Tião saiu **no meio** das duas da Ana: os dois trabalharam juntos. E a `main` chegou ao fim antes dela, mas o destrutor da `jthread` **esperou**. Essa espera se chama *join*, e é o "j" do nome.

As pausas deixam a ordem clara no exemplo. Sem elas, **não há garantia** de quem fala primeiro.

## Ganhar tempo de verdade

Contar os números primos até dois milhões, primeiro com uma pessoa, depois com quatro:

```cpp primos.cpp
#include <array>
#include <chrono>
#include <print>
#include <thread>
#include <vector>

bool primo(int n) {
  if (n < 2) return false;
  for (int d = 2; d * d <= n; ++d) if (n % d == 0) return false;
  return true;
}

int contar(int de, int passo) {                 // olha um número a cada `passo`
  int quantos = 0;
  for (int n = de; n < 2'000'000; n += passo) quantos += primo(n);
  return quantos;
}

double comEquipe(int pessoas, int& total) {
  std::array<int, 4> parcial{};
  auto inicio = std::chrono::steady_clock::now();
  {
    std::vector<std::jthread> equipe;
    for (int i = 0; i < pessoas; ++i)
      equipe.emplace_back([&parcial, i, pessoas] { parcial[i] = contar(2 * i + 1, 2 * pessoas); });
  }                                             // o vetor morre e espera todo mundo
  total = 1;                                    // o 2, único primo par
  for (int p : parcial) total += p;
  return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count();
}

int main() {
  int total = 0;
  double uma = comEquipe(1, total);
  std::println("1 thread:  {:4.0f} ms, {} primos", uma, total);
  double quatro = comEquipe(4, total);
  std::println("4 threads: {:4.0f} ms, {} primos ({:.1f} vezes menos)", quatro, total, uma / quatro);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra primos.cpp -o primos && ./primos
```

```text saída
1 thread:   236 ms, 148933 primos
4 threads:   85 ms, 148933 primos (2.8 vezes menos)
```

O segredo é que ninguém precisa falar com ninguém. Cada thread escreve na **sua** casa do array, e a soma só acontece depois que todas acabaram. Organize o trabalho assim sempre que puder.

## Quantas threads criar

`std::thread::hardware_concurrency()` diz quantas a máquina roda de fato ao mesmo tempo. Para contas, passar disso não ajuda: elas se revezam nos mesmos núcleos. E criar uma thread custa dezenas de milionésimos de segundo, o que é caro para uma tarefa curta. Por isso jogos criam algumas no começo e as reaproveitam, com um [pool](/conceitos/pool-de-threads-em-cpp).

## E a std::thread?

É a versão de 2011. Ela exige que você chame `join()` à mão. Se esquecer, ou se uma exceção pular a linha, o programa é encerrado na hora:

```cpp antiga.cpp
#include <print>
#include <thread>

int main() {
  std::thread ana([] { std::println("trabalhando"); });
  std::this_thread::sleep_for(std::chrono::milliseconds(20));
}                                                 // faltou ana.join()
```

```bash
g++ -std=c++23 antiga.cpp -o antiga && ./antiga
```

```text saída
trabalhando
terminate called without an active exception
```

Você vai encontrá-la em muito código. Em código novo, use `jthread`.

## O que passar para a thread

- **Uma [lambda](/conceitos/lambdas-em-cpp)**, como acima. É o jeito mais claro.
- Os parâmetros são **copiados**. Para passar por referência, `std::ref(x)`; na lambda, `[&x]`.
- O que foi passado por referência precisa **viver mais** que a thread. Com a `jthread` declarada depois do dado, isso sai de graça: ela morre primeiro.

> [!atencao] Duas threads, um dado
>
> Enquanto cada thread cuida do seu, não há perigo. Se duas mexem na mesma variável e ao menos uma escreve, o resultado é [imprevisível](/conceitos/condicao-de-corrida-e-deadlock-em-cpp). Os próximos artigos são quase todos sobre isso.
