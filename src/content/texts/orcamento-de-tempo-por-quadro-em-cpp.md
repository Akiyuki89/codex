> [!definicao]
>
> O **orçamento de quadro** é o tempo máximo para preparar um desenho, repartido entre as partes do jogo: tanto para a física, tanto para a inteligência dos inimigos, tanto para desenhar. Quem passa da sua parte precisa emagrecer, ou alguém cede espaço.

> [!analogia] Os envelopes do mês
>
> No dia do pagamento, a mãe da Ana separa o dinheiro em **envelopes**: aluguel, mercado, luz, passeio. Quando o do passeio acaba, acabou. Sem os envelopes, a conta só aparece no fim do mês, e ninguém sabe quem gastou. Ela guarda ainda um envelope **vazio de nome**, para o pneu que fura.

```animacao
envelopes-do-mes-cpp
```

## Quanto há para gastar

| Quadros por segundo | Tempo por quadro | Comum em |
| --- | --- | --- |
| 30 | 33,3 ms | Jogos de console com muito detalhe |
| 60 | 16,7 ms | A meta mais usada |
| 90 | 11,1 ms | Óculos de realidade virtual |
| 120 | 8,3 ms | Telas rápidas |

Não planeje usar tudo. O sistema, a música tocando no fundo e o antivírus também querem o processador. Mire em uns 80%.

## Os envelopes em código

Os tempos abaixo fazem de conta que vieram do [marcador](/conceitos/um-marcador-de-tempo-feito-a-mao-em-cpp):

```cpp envelopes.cpp
#include <print>
#include <string>
#include <vector>

struct Parte { std::string nome; double limite, gastou; };

int main() {
  const double quadro = 1000.0 / 60;
  std::vector<Parte> partes{
      {"entrada", 0.5, 0.1}, {"fisica", 3.0, 2.4}, {"inimigos", 2.5, 4.1},
      {"animacao", 2.0, 1.6}, {"desenho", 5.0, 4.4}};

  double limite = 0, total = 0;
  for (auto& p : partes) {
    std::string barra(int(p.gastou * 4), '#');
    std::println("{:<9} {:4.1f} de {:4.1f} ms {}{}", p.nome, p.gastou, p.limite, barra,
                 p.gastou > p.limite ? "  << passou" : "");
    limite += p.limite;
    total += p.gastou;
  }
  std::println("total {:.1f} ms; planejado {:.1f}; quadro {:.1f}; folga {:.1f}", total, limite, quadro, quadro - total);
}
```

```bash
g++ -std=c++23 -Wall -Wextra envelopes.cpp -o envelopes && ./envelopes
```

```text saída
entrada    0.1 de  0.5 ms 
fisica     2.4 de  3.0 ms #########
inimigos   4.1 de  2.5 ms ################  << passou
animacao   1.6 de  2.0 ms ######
desenho    4.4 de  5.0 ms #################
total 12.6 ms; planejado 13.0; quadro 16.7; folga 4.1
```

O quadro ainda cabe no tempo. Sem os envelopes, ninguém saberia que os inimigos passaram do combinado, e a surpresa viria no dia em que a física também crescesse.

## O que não cabe: fatias

Mil inimigos precisam decidir para onde ir. Decidir é caro, e andar é barato. Ninguém nota se cada um decide 15 vezes por segundo em vez de 60:

```cpp fatias.cpp
#include <algorithm>
#include <print>
#include <vector>

struct Inimigo { int decisoes = 0, passos = 0; };

int main() {
  std::vector<Inimigo> todos(1000);
  const int fatias = 4;

  for (int quadro = 0; quadro < 60; ++quadro) {
    int pensaram = 0;
    for (std::size_t i = quadro % fatias; i < todos.size(); i += fatias) {   // um em cada quatro
      ++todos[i].decisoes;
      ++pensaram;
    }
    for (auto& i : todos) ++i.passos;                                         // todos andam
    if (quadro < 4) std::println("quadro {}: {} pensaram, {} andaram", quadro, pensaram, todos.size());
  }
  std::println("em um segundo: {} decisões e {} passos cada", todos[0].decisoes, todos[0].passos);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra fatias.cpp -o fatias && ./fatias
```

```text saída
quadro 0: 250 pensaram, 1000 andaram
quadro 1: 250 pensaram, 1000 andaram
quadro 2: 250 pensaram, 1000 andaram
quadro 3: 250 pensaram, 1000 andaram
em um segundo: 15 decisões e 60 passos cada
```

O trabalho caro caiu para um quarto, e ficou **igual** em todos os quadros. Processar os mil a cada quatro quadros gastaria o mesmo no total, mas daria um quadro pesado e três leves: uma [travadinha](/conceitos/travadinhas-a-media-engana-em-cpp).

## Parar quando o tempo acaba

Para uma fila de tarefas de tamanho incerto, como montar pedaços do mapa, dê um **prazo** em vez de uma quantidade:

```cpp prazo.cpp
#include <chrono>
#include <deque>
#include <print>
#include <thread>
using namespace std::chrono_literals;

int main() {
  std::deque<int> fila;
  for (int i = 0; i < 10; ++i) fila.push_back(i);

  for (int quadro = 1; !fila.empty(); ++quadro) {
    auto prazo = std::chrono::steady_clock::now() + 4ms;
    int feitas = 0;
    while (!fila.empty() && std::chrono::steady_clock::now() < prazo) {
      std::this_thread::sleep_for(1500us);              // faz o papel de montar um pedaço
      fila.pop_front();
      ++feitas;
    }
    std::println("quadro {}, pedaços montados: {}", quadro, feitas);
  }
}
```

```bash
g++ -std=c++23 -O2 prazo.cpp -o prazo && ./prazo
```

```text saída
quadro 1, pedaços montados: 3
quadro 2, pedaços montados: 3
quadro 3, pedaços montados: 3
quadro 4, pedaços montados: 1
```

O prazo é conferido **entre** uma tarefa e outra. Uma tarefa de 10 ms passa por cima dele, então corte as tarefas em pedaços pequenos.

## Por que não falar em quadros por segundo

"Perdi 10 quadros por segundo" não diz quanto trabalho entrou. Cair de 200 para 190 é gastar 0,26 ms a mais. Cair de 40 para 30 é gastar **8,3 ms** a mais. Em milissegundos, as contas somam; em quadros por segundo, não.

> [!atencao] O orçamento vale na máquina fraca
>
> No computador de quem programa, tudo cabe. Escolha cedo o aparelho mais modesto que o jogo vai aceitar e meça **nele**, toda semana.
