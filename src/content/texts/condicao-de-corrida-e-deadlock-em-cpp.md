> [!definicao]
>
> Há **corrida de dados** quando duas threads acessam a mesma variável sem combinar a vez, e pelo menos uma escreve. Há **deadlock** quando duas threads ficam paradas para sempre, cada uma esperando o que a outra segura. O primeiro dá resultado errado. O segundo não dá resultado nenhum.

> [!analogia] O quadro do estoque e o corredor estreito
>
> No quadro está escrito **10 rodas**. Ana e Beto olham juntos. Ana pega uma, apaga e escreve 9. Beto pega uma, apaga e escreve... 9. Saíram duas, e o quadro diz que saiu uma. Isso é a corrida. Agora o **corredor estreito**: Ana vem de um lado, Beto do outro, cada um com uma caixa. Os dois dizem "só passo quando você recuar". Estão lá até hoje. É o deadlock.

```animacao
quadro-do-estoque-cpp
```

## A soma que some

```cpp corrida.cpp
#include <print>
#include <thread>

int main() {
  int rodas = 0;
  auto somar = [&rodas] {
    for (int i = 0; i < 1'000'000; ++i) {
      int li = rodas;                       // o que ++rodas faz por dentro
      li = li + 1;
      rodas = li;
    }
  };
  {
    std::jthread ana(somar), beto(somar);
  }
  std::println("esperado 2000000, deu {}", rodas);
}
```

```bash
g++ -std=c++23 -O0 corrida.cpp -o corrida
./corrida; ./corrida; ./corrida
```

```text saída
esperado 2000000, deu 1016864
esperado 2000000, deu 1460495
esperado 2000000, deu 1000054
```

Três execuções, três respostas, todas erradas. O que aconteceu, passo a passo:

| Ana | Beto | No quadro |
| --- | --- | --- |
| lê 10 | | 10 |
| | lê 10 | 10 |
| escreve 11 | | 11 |
| | escreve 11 | 11, e deveria ser 12 |

Usei `-O0` para o erro aparecer com força. Com `-O2`, o compilador pode juntar o laço em uma soma só, e o programa dá o resultado certo **quase sempre**. Isso é pior: o defeito vai para a casa do jogador. Em C++, uma corrida é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), e nenhuma resposta está garantida.

## Três consertos

1. **Não dividir.** Cada uma soma no seu, e junta-se no fim. É o mais rápido.
2. **Usar [`std::atomic`](/conceitos/atomic-em-cpp).** Para um número ou uma bandeira.
3. **Usar um [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp).** Para qualquer coisa maior, ou para dois dados que mudam juntos.

## O abraço da morte

Trocar itens entre dois baús exige as duas chaves. Uma thread troca A com B, e a outra, B com A:

```cpp trava.cpp
#include <chrono>
#include <mutex>
#include <print>
#include <thread>
using namespace std::chrono_literals;

struct Bau { std::timed_mutex chave; int moedas = 100; };

bool passar(Bau& de, Bau& para, int n) {
  std::unique_lock a(de.chave);                      // pega a primeira...
  std::this_thread::sleep_for(20ms);
  std::unique_lock b(para.chave, 200ms);             // ...e espera a segunda
  if (!b) return false;                              // desistiu depois de esperar
  de.moedas -= n;
  para.moedas += n;
  return true;
}

int main() {
  Bau a, b;
  bool um = false, dois = false;
  {
    std::jthread t1([&] { um = passar(a, b, 10); });
    std::jthread t2([&] { dois = passar(b, a, 5); });
  }
  std::println("as duas trocas deram certo? {}", um && dois);
}
```

```bash
g++ -std=c++23 -Wall -Wextra trava.cpp -o trava && ./trava
```

```text saída
as duas trocas deram certo? false
```

Usei uma chave com prazo para o exemplo terminar. Com `std::mutex`, sem prazo, as duas threads ficariam ali para sempre, e o jogo, congelado, sem mensagem de erro.

## O conserto

Peça **todas as chaves em uma linha**. O `std::scoped_lock` com vários mutexes usa uma estratégia que não trava, em qualquer ordem:

```cpp conserto.cpp
#include <mutex>
#include <print>
#include <thread>

struct Bau { std::mutex chave; int moedas = 100; };

void passar(Bau& de, Bau& para, int n) {
  std::scoped_lock chaves(de.chave, para.chave);     // as duas, ou nenhuma
  de.moedas -= n;
  para.moedas += n;
}

int main() {
  Bau a, b;
  {
    std::jthread t1([&] { for (int i = 0; i < 100'000; ++i) passar(a, b, 1); });
    std::jthread t2([&] { for (int i = 0; i < 100'000; ++i) passar(b, a, 1); });
  }
  std::println("a tem {}, b tem {}", a.moedas, b.moedas);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra conserto.cpp -o conserto && ./conserto
```

```text saída
a tem 100, b tem 100
```

Quando as chaves são pegas em lugares diferentes do código, combine uma **ordem** para o projeto: primeiro a do mundo, depois a do inventário, depois a do som. Quem respeita a ordem não se cruza no corredor.

## Como achar

- Corrida: o [ThreadSanitizer](/conceitos/threadsanitizer-em-cpp) aponta as duas linhas. Ligue-o nos testes.
- Deadlock: com o jogo congelado, pare-o no depurador e olhe onde **cada** thread está. Duas delas estarão dentro de um `lock`.

> [!atencao] Funcionou aqui não prova nada
>
> Um programa com corrida pode passar em mil testes e falhar no processador de outra pessoa. A garantia vem do desenho: para cada dado compartilhado, diga em voz alta **quem o protege**. Se não há resposta, há um defeito.
