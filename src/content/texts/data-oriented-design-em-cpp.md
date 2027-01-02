> [!definicao]
>
> **Data-Oriented Design** (projeto orientado a dados) é um jeito de planejar o programa a partir de três perguntas: que dados entram, que dados saem e como transformar uns nos outros gastando pouco. A forma das classes é consequência da resposta, e não o ponto de partida.

> [!analogia] O carteiro
>
> O carteiro recebe mil cartas misturadas. Se pegar **uma por vez** e for até a casa, atravessa o bairro mil vezes. Antes de sair, ele **separa por rua**, na ordem das casas. As cartas são as mesmas e as pernas também. Mudou a arrumação, e a tarde virou uma caminhada só.

```animacao
carteiro-por-rua-cpp
```

## As perguntas antes da classe

O pensamento comum é "um inimigo **é** um objeto, com tudo dele dentro". O orientado a dados pergunta:

| Pergunta | Resposta no jogo do Faísca |
| --- | --- |
| Quantos são? | Milhares de aspiradores |
| O que se lê todo quadro? | Posição e velocidade |
| O que se lê raramente? | Nome, falas, desenho do ícone |
| O que se faz com todos ao mesmo tempo? | Andar |
| E só com alguns? | Recarregar, quem está na tomada |

## Quente e frio

Os dados lidos todo quadro são **quentes**. Os outros são **frios**. Guardados juntos, os frios ocupam lugar nos [fardos de 64 bytes](/conceitos/cache-da-cpu-e-localidade-em-cpp) e empurram os quentes para longe:

```cpp quente.cpp
#include <memory>
#include <print>
#include <random>
#include <string>
#include "medir.h"

// Um objeto com tudo dentro, criado um a um.
struct Aspirador {
  std::string nome = "modelo turbo de chão";
  float x = 0, y = 0, vx = 1, vy = 2;
  int vida = 10;
  std::string falas[3];
};

// O que se lê todo quadro...
struct Movimento { float x = 0, y = 0, vx = 1, vy = 2; };
// ...e o resto, no mesmo índice de outra lista.
struct Ficha { std::string nome = "modelo turbo de chão"; int vida = 10; std::string falas[3]; };

int main() {
  const int n = 200'000;
  const float dt = 1 / 60.f;

  std::vector<std::unique_ptr<Aspirador>> soltos;
  for (int i = 0; i < n; ++i) soltos.push_back(std::make_unique<Aspirador>());
  std::ranges::shuffle(soltos, std::mt19937(7));      // como fica depois de muito criar e apagar

  std::vector<Movimento> movimentos(n);
  std::vector<Ficha> fichas(n);

  double a = medianaMs([&] { for (auto& p : soltos) { p->x += p->vx * dt; p->y += p->vy * dt; } });
  double b = medianaMs([&] { for (auto& m : movimentos) { m.x += m.vx * dt; m.y += m.vy * dt; } });
  std::println("objeto completo: {} bytes, {:.2f} ms", sizeof(Aspirador), a);
  std::println("parte quente:    {} bytes, {:.2f} ms ({:.0f} vezes menos)", sizeof(Movimento), b, a / b);
}
```

```bash
g++ -std=c++23 -O2 quente.cpp -o quente && ./quente
```

```text saída
objeto completo: 152 bytes, 1.92 ms
parte quente:    16 bytes, 0.07 ms (28 vezes menos)
```

A conta é a mesma, `x += vx * dt`. Mudou o lugar onde os números moram. Com 16 bytes por aspirador, cada fardo traz quatro deles.

Quem precisa do nome do aspirador 42 lê `fichas[42]`. O índice faz o papel do objeto.

## Separar por situação

Outro hábito: em vez de perguntar a cada um "você está recarregando?", guarde os que recarregam **em outra lista**.

```cpp listas.cpp
#include <print>
#include <vector>

struct Robo { float bateria; };

int main() {
  std::vector<Robo> andando{{5}, {80}, {3}, {60}}, naTomada;

  for (int quadro = 1; quadro <= 3; ++quadro) {
    for (auto& r : andando) r.bateria -= 2;            // ninguém aqui está na tomada
    for (auto& r : naTomada) r.bateria += 10;          // e aqui, todos estão

    for (std::size_t i = 0; i < andando.size();) {     // muda de lista quem precisa
      if (andando[i].bateria > 0) { ++i; continue; }
      naTomada.push_back(andando[i]);
      andando[i] = andando.back();
      andando.pop_back();
    }
    std::println("quadro {}: {} andando, {} na tomada", quadro, andando.size(), naTomada.size());
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra listas.cpp -o listas && ./listas
```

```text saída
quadro 1: 4 andando, 0 na tomada
quadro 2: 3 andando, 1 na tomada
quadro 3: 2 andando, 2 na tomada
```

Os dois laços principais não têm `if`. Cada um faz uma coisa só, com todos os da sua lista. Estar na lista **é** o estado. A remoção usa a [troca com o último](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp).

## Contra as classes?

Não. Classes continuam boas para o que existe em pouca quantidade ou tem regras próprias: a janela, o som, o menu. A mudança vale para o que existe **aos milhares** e roda **todo quadro**.

| Parte do jogo | Como arrumar |
| --- | --- |
| Partículas, balas, inimigos | Listas de dados, funções que tratam todos |
| O chefão da fase | Uma classe, com calma |
| Menu, opções, inventário | O que deixar o código mais claro |

Levada até o fim, essa ideia chega ao [Entity Component System](/conceitos/entity-component-system-ecs), em que cada tipo de dado tem a própria lista e cada regra é uma função.

> [!atencao] Comece medindo
>
> Reorganizar os dados mexe em muitos arquivos. Faça isso na parte que o [profiler](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) apontou. Com trinta inimigos na tela, a versão com objetos já sobra.
