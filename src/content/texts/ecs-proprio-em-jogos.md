> [!definicao]
>
> O **ECS** da engine é formado pelo registro de entidades e por duas peças em volta: a **agenda**, que diz quais sistemas rodam e em que ordem, e a **fila de pedidos**, que adia criações e remoções para um momento seguro.

> [!analogia] A contagem no ônibus da excursão
>
> A professora conta as crianças nos bancos, uma por uma. Se alguém sobe no meio, a conta sai errada. Se alguém troca de banco, ela conta duas vezes. Então há uma regra: **durante a contagem, ninguém entra nem sai**. Quem chega espera na calçada. Terminou a fila de bancos, a porta abre.

```animacao
contagem-no-onibus-cpp
```

## De onde partimos

O registro está pronto. É o `ecs.h` de noventa e oito linhas da [prática do ECS](/conceitos/pratica-um-ecs-pequeno-em-cem-linhas), com `criar`, `apagar`, `por`, `pegar` e `cada`. Copie o arquivo para a pasta da engine. Não vamos mudar nenhuma linha dele.

Usando esse registro em um jogo, dois incômodos aparecem:

1. Quem chama os sistemas? Um `main` com vinte linhas, na ordem em que alguém lembrou.
2. O aspirador-mãe solta filhotes **durante** o laço que percorre os aspiradores, e a lista muda de lugar na memória no meio da leitura.

## As duas peças

```cpp mundo.h
#pragma once
#include <array>
#include <functional>
#include <string>
#include <utility>
#include <vector>
#include "ecs.h"

namespace bancada {
enum class Fase { Entrada, Simular, Reagir, Desenhar, Total };

class Mundo {
  std::vector<std::function<void(Ecs&)>> pedidos;
public:
  Ecs ecs;
  void depois(std::function<void(Ecs&)> f) { pedidos.push_back(std::move(f)); }
  int atender() {                                        // a porta do ônibus abre
    auto lista = std::exchange(pedidos, {});             // pedido feito aqui dentro fica para a próxima
    for (auto& f : lista) f(ecs);
    return int(lista.size());
  }
};

class Agenda {
public:
  using Sistema = std::function<void(Mundo&, float)>;
  void incluir(Fase f, std::string nome, Sistema s) { fases[std::size_t(f)].push_back({std::move(nome), std::move(s)}); }
  void rodar(Mundo& m, float dt) {
    for (auto& fase : fases) {
      for (auto& item : fase) item.sistema(m, dt);
      m.atender();                                       // só entre uma fase e outra
    }
  }
  std::string ordem() const {
    std::string t;
    for (const auto& fase : fases) {
      for (const auto& item : fase) t += item.nome + " ";
      t += "| ";
    }
    return t;
  }
private:
  struct Item { std::string nome; Sistema sistema; };
  std::array<std::vector<Item>, std::size_t(Fase::Total)> fases;
};
}
```

O `std::exchange` troca a lista de pedidos por uma vazia e devolve a antiga. Se um pedido criar outro pedido, o novo espera a próxima porta, e o laço termina sempre.

## Em uso

Um aspirador-mãe que solta um filhote por segundo, e poeira que some com o tempo:

```cpp jogo.cpp
#include <print>
#include "mundo.h"

using namespace bancada;

struct Lugar { float x; };
struct Anda { float vx; };
struct SoltaFilhote { float falta; };
struct SomeEm { float segundos; };

void andar(Mundo& m, float dt) {
  m.ecs.cada<Lugar, Anda>([&](Entidade, Lugar& l, Anda& a) { l.x += a.vx * dt; });
}
void soltar(Mundo& m, float dt) {
  m.ecs.cada<Lugar, SoltaFilhote>([&](Entidade, Lugar& l, SoltaFilhote& s) {
    if ((s.falta -= dt) > 0) return;
    s.falta += 1;
    m.depois([x = l.x](Ecs& e) {                          // copia o número, não a referência
      const Entidade filhote = e.criar();
      e.por(filhote, Lugar{x});
      e.por(filhote, Anda{-2});
      e.por(filhote, SomeEm{1.5f});
    });
  });
}
void sumir(Mundo& m, float dt) {
  m.ecs.cada<SomeEm>([&](Entidade quem, SomeEm& s) {
    if ((s.segundos -= dt) <= 0) m.depois([quem](Ecs& e) { e.apagar(quem); });
  });
}

int main() {
  Mundo m;
  Agenda agenda;
  agenda.incluir(Fase::Reagir, "sumir", sumir);
  agenda.incluir(Fase::Simular, "andar", andar);
  agenda.incluir(Fase::Simular, "soltar", soltar);
  agenda.incluir(Fase::Desenhar, "mostrar", [](Mundo& mundo, float) {
    std::print("  mundo:");
    mundo.ecs.cada<Lugar>([](Entidade e, Lugar& l) { std::print("  #{} em {:.1f}", e.vaga, l.x); });
    std::println("");
  });
  std::println("ordem: {}", agenda.ordem());

  const Entidade mae = m.ecs.criar();
  m.ecs.por(mae, Lugar{10});
  m.ecs.por(mae, Anda{1});
  m.ecs.por(mae, SoltaFilhote{1});
  for (int i = 0; i < 6; ++i) agenda.rodar(m, 0.5f);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -fsanitize=address,undefined jogo.cpp -o jogo && ./jogo
```

```text saída
ordem: | andar soltar | sumir | mostrar | 
  mundo:  #0 em 10.5
  mundo:  #1 em 11.0  #0 em 11.0
  mundo:  #1 em 10.0  #0 em 11.5
  mundo:  #2 em 12.0  #0 em 12.0
  mundo:  #2 em 11.0  #0 em 12.5
  mundo:  #1 em 13.0  #0 em 13.0
```

O sistema `sumir` foi incluído primeiro e roda depois dos outros, porque a **fase** manda mais que a ordem de inclusão. Cada barra na linha `ordem` marca uma porta que abre.

Os filhotes nascem na porta, entre `Simular` e `Reagir`. Por isso já aparecem no mesmo quadro em que foram pedidos, mas só andam no seguinte.

## O cuidado com a captura

Veja o `[x = l.x]`. O pedido roda mais tarde, quando `l` pode apontar para outro lugar. Capture **números e entidades**, e nunca referências a componentes. Uma captura `[&]` em um pedido adiado é um defeito esperando a hora.

## Em que fase eu ponho?

| Fase | Pergunta que ela responde | Exemplos |
| --- | --- | --- |
| Entrada | O que foi pedido? | Ler botões, decidir a ação dos inimigos |
| Simular | O que aconteceu? | Mover, física, soltar filhotes |
| Reagir | E daí? | Dano, pontos, som, morrer |
| Desenhar | Como mostrar? | Montar a lista de desenho |

Quatro fases cobrem jogos pequenos. Quando duas coisas da mesma fase dependem uma da outra, a ordem de inclusão decide. O assunto inteiro está em [Ordem dos sistemas](/conceitos/ordem-dos-sistemas-em-jogos).

## O que uma engine grande acrescenta

| Recurso | Para quê |
| --- | --- |
| Cada sistema declara o que lê e o que escreve | Rodar juntos, em [várias threads](/conceitos/job-system-para-jogos), os que não se cruzam |
| Tempo medido por sistema | Saber quem gasta o orçamento do quadro |
| Ligar e desligar um sistema pelo nome | Depurar: "some o defeito sem a física?" |
| Filtro "com A e sem B" | Regras curtas |

A agenda acima já tem o nome e o lugar certo para os três primeiros: tudo passa por `rodar`.

> [!nao] E a EnTT?
>
> A troca do `ecs.h` pela [EnTT](/conceitos/entt-ecs-pronto-em-jogos) muda o miolo de cada sistema. A agenda, as fases e a fila de pedidos continuam iguais. Essas são as decisões da **sua** engine, e nenhuma biblioteca toma por você.

> [!atencao] Tudo em depois
>
> Adiar também tem preço: entre o pedido e a porta, o mundo mente. Um tiro que já acertou continua vivo até o fim da fase e pode acertar de novo. Para isso, mude um componente **na hora** (`vida = 0`, `acertou = true`) e deixe só a criação e a remoção para depois.
