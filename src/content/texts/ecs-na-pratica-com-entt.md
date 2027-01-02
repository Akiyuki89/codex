> [!definicao]
>
> A **EnTT** é uma biblioteca de [ECS](/conceitos/entity-component-system-ecs) para C++, gratuita e de código aberto. O centro dela é o **registry**, o registro que guarda todas as entidades e todos os componentes. Você cria, encaixa dados e percorre, sem escrever a parte de dentro.

> [!analogia] O fichário comprado pronto
>
> Na papelaria existe um fichário com **divisórias, etiquetas e índice**. Dá para fazer um em casa, com papelão e cola. O comprado já vem com a aba que não rasga e com a folha de "emprestado para". Você escreve as fichas, e a arrumação é problema dele.

```animacao
fichario-pronto-cpp
```

## Trazer para o projeto

É uma biblioteca só de cabeçalhos: não há nada para ligar no fim. Com o [CMake](/conceitos/dependencias-com-fetchcontent-em-cpp):

```cmake
FetchContent_Declare(entt
  GIT_REPOSITORY https://github.com/skypjack/entt.git
  GIT_TAG v4.0.0
  GIT_SHALLOW TRUE)
FetchContent_MakeAvailable(entt)
target_link_libraries(faisca PRIVATE EnTT::EnTT)
```

A versão 4.0, usada aqui, pede C++20 ou mais novo. Os componentes são structs comuns. Não é preciso herdar nem registrar nada.

## Criar, encaixar, percorrer

```cpp mundo.cpp
#include <entt/entt.hpp>
#include <print>

struct Posicao { float x, y; };
struct Velocidade { float vx, vy; };
struct Vida { int pontos; };
struct Congelado {};                                   // uma marca, sem dados

void mover(entt::registry& r, float dt) {
  // quem tem as duas, menos quem está congelado
  for (auto [e, p, v] : r.view<Posicao, const Velocidade>(entt::exclude<Congelado>).each()) {
    p.x += v.vx * dt;
    p.y += v.vy * dt;
  }
}

int main() {
  entt::registry r;

  auto faisca = r.create();
  r.emplace<Posicao>(faisca, 0.f, 0.f);
  r.emplace<Velocidade>(faisca, 30.f, 10.f);
  r.emplace<Vida>(faisca, 5);

  auto aspirador = r.create();
  r.emplace<Posicao>(aspirador, 100.f, 0.f);
  r.emplace<Velocidade>(aspirador, -20.f, 0.f);

  mover(r, 1);
  r.emplace<Congelado>(aspirador);                     // levou um jato de gelo
  mover(r, 1);

  for (auto [e, p] : r.view<Posicao>().each())
    std::println("entidade {}: ({}, {}){}", entt::to_integral(e), p.x, p.y, r.all_of<Congelado>(e) ? " congelado" : "");

  if (auto* vida = r.try_get<Vida>(aspirador)) std::println("vida {}", vida->pontos);
  else std::println("o aspirador não tem vida");

  r.remove<Congelado>(aspirador);
  mover(r, 1);
  std::println("descongelado, x = {}", r.get<Posicao>(aspirador).x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mundo.cpp -o mundo && ./mundo
```

```text saída
entidade 1: (80, 0) congelado
entidade 0: (60, 20)
o aspirador não tem vida
descongelado, x = 60
```

Repare na ordem em que os dois aparecem: o último criado veio primeiro. A view percorre do fim para o começo, e isso é de propósito, como se vê a seguir. Um jogo não deve depender dessa ordem; quando ela importa, peça `r.sort<Componente>(...)`.

O `const Velocidade` diz "só vou ler". Não muda o resultado, e deixa claro para quem lê e para as ferramentas de paralelismo.

## O vocabulário

| Chamada | Faz |
| --- | --- |
| `r.create()` / `r.destroy(e)` | Cria e apaga a entidade com tudo que ela tem |
| `r.emplace<T>(e, ...)` | Encaixa um componente que ela **não** tinha |
| `r.emplace_or_replace<T>(e, ...)` | Encaixa ou troca |
| `r.get<T>(e)` | Lê; a entidade **precisa** ter |
| `r.try_get<T>(e)` | Ponteiro, ou `nullptr` se não tiver |
| `r.all_of<A, B>(e)` / `r.any_of<A, B>(e)` | Pergunta |
| `r.remove<T>(e)` | Tira, se houver |
| `r.view<A, B>()` | Todas as que têm os dois |

## Apagar no meio do laço

Balas acertam, inimigos morrem, tudo isso dentro de um laço. A EnTT permite apagar **a entidade que está sendo visitada**, e é para isso que serve andar de trás para a frente:

```cpp limpeza.cpp
#include <entt/entt.hpp>
#include <print>

struct Vida { int pontos; };

int main() {
  entt::registry r;
  entt::entity alvo{entt::null};
  for (int i = 1; i <= 5; ++i) {
    auto e = r.create();
    r.emplace<Vida>(e, i);
    if (i == 1) alvo = e;                               // o míssil guardou este número
  }

  for (auto [e, v] : r.view<Vida>().each())
    if ((v.pontos -= 2) <= 0) r.destroy(e);

  std::println("sobraram {}", r.view<Vida>().size());
  std::println("o alvo ainda existe? {}", r.valid(alvo) ? "sim" : "não");

  auto novo = r.create();                               // ocupa a vaga de alguém que saiu
  std::println("mesma vaga do alvo? {}", entt::to_entity(novo) == entt::to_entity(alvo) ? "sim" : "não");
  std::println("é o mesmo? {}", novo == alvo ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -Wall -Wextra limpeza.cpp -o limpeza && ./limpeza
```

```text saída
sobraram 3
o alvo ainda existe? não
mesma vaga do alvo? sim
é o mesmo? não
```

O número da entidade tem duas partes: a **vaga** e a **versão**. Quando a vaga é reaproveitada, a versão muda. Por isso o míssil que guardou o número antigo não sai perseguindo um estranho: `valid` responde não. É a mesma ideia da geração no [Object Pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).

Criar entidades novas **do mesmo tipo** durante o laço já pede mais cuidado: a lista pode crescer e mudar de lugar. Anote os nascimentos em um `std::vector` e crie depois do laço.

## Avisos de nascimento e morte

O registry avisa quando um componente entra ou sai. É útil para ligar o ECS ao que mora fora dele, como o corpo na biblioteca de física:

```cpp
r.on_construct<CorpoFisico>().connect<&criarCorpo>();
r.on_destroy<CorpoFisico>().connect<&apagarCorpo>();
```

As funções recebem `(entt::registry&, entt::entity)`. Use para **ligar e desligar recursos**. Regra de jogo escondida nesses avisos é difícil de achar depois.

> [!nao] O resto da biblioteca
>
> A EnTT traz ainda grupos, agenda de sistemas, eventos e reflexão. Comece com `registry` e `view`; elas resolvem um jogo inteiro. Uma visão mais ampla está em [EnTT: ECS pronto](/conceitos/entt-ecs-pronto-em-jogos).

> [!atencao] Guardar a referência
>
> `auto& p = r.emplace<Posicao>(e, ...)` devolve uma referência para dentro de uma lista que cresce. Depois de outro `emplace<Posicao>`, ela pode apontar para memória antiga. Guarde o **número** da entidade e peça o componente de novo quando precisar.
