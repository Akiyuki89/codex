> [!definicao]
>
> Uma **entidade** é uma coisa que existe na fase, e quase não tem nada dentro. Um **componente** é uma peça com uma capacidade: ter vida, andar, ser desenhado. O que a entidade é resulta das **peças que foram encaixadas** nela.

> [!analogia] O boneco de batata
>
> O boneco vem como uma batata de plástico cheia de furos. Ao lado, um saco de peças: olhos, bigode, chapéu, pernas. Ninguém fabrica "o boneco de bigode sem chapéu". **Encaixa-se o bigode** e pronto. Com dez peças dá para montar centenas de personagens.

```animacao
boneco-de-batata-cpp
```

## Onde a herança emperra

A primeira ideia costuma ser uma família: `Objeto`, dele `Inimigo`, dele `InimigoQueVoa` e `InimigoQueAtira`. Até o dia em que pedem um que **voa e atira**. De qual dos dois ele herda? E a caixa que tem vida, mas não é inimigo? E a torre que atira, mas não anda?

| Coisa | Posição | Movimento | Vida | Tiro |
| --- | --- | --- | --- | --- |
| Faísca | Sim | Sim | Sim | |
| Aspirador | Sim | Sim | Sim | |
| Torre | Sim | | Sim | Sim |
| Caixa | Sim | | Sim | |
| Bala | Sim | Sim | | |

Nenhuma árvore de classes desenha essa tabela sem repetir código. Como lista de peças, cada linha se escreve sozinha. A troca de família por peças já apareceu em [Composição no lugar da herança](/conceitos/composicao-no-lugar-da-heranca-em-cpp); aqui ela vira a base da engine.

## A entidade e as peças

```cpp entidade.h
#pragma once
#include <memory>
#include <string>
#include <utility>
#include <vector>

class Entidade;

class Componente {
public:
  virtual ~Componente() = default;
  virtual void atualizar(float) {}
  Entidade* dona = nullptr;
};

class Entidade {
  std::vector<std::unique_ptr<Componente>> pecas;
public:
  std::string nome;
  explicit Entidade(std::string n) : nome(std::move(n)) {}

  template <class T, class... A>
  T& por(A&&... a) {                                   // encaixa uma peça
    auto p = std::make_unique<T>(std::forward<A>(a)...);
    T& ref = *p;
    ref.dona = this;
    pecas.push_back(std::move(p));
    return ref;
  }

  template <class T>
  T* pegar() {                                         // nullptr se não tiver
    for (auto& p : pecas)
      if (auto* t = dynamic_cast<T*>(p.get())) return t;
    return nullptr;
  }

  void atualizar(float dt) {
    for (auto& p : pecas) p->atualizar(dt);
  }
};
```

O [`dynamic_cast`](/conceitos/static-cast-dynamic-cast-e-os-outros-casts-em-cpp) pergunta a cada peça "você é do tipo T?". Agora as peças. Cada uma cuida de um assunto só:

```cpp pecas.h
#pragma once
#include <print>
#include "entidade.h"

struct Posicao : Componente {
  float x;
  explicit Posicao(float x_) : x(x_) {}
};

struct Movimento : Componente {
  float porSegundo;
  explicit Movimento(float v) : porSegundo(v) {}
  void atualizar(float dt) override {
    if (auto* p = dona->pegar<Posicao>()) p->x += porSegundo * dt;     // usa a peça vizinha
  }
};

struct Vida : Componente {
  int pontos;
  explicit Vida(int p) : pontos(p) {}
};

struct Tiro : Componente {
  float recarga, falta = 0;
  explicit Tiro(float r) : recarga(r) {}
  void atualizar(float dt) override {
    if ((falta -= dt) > 0) return;
    falta = recarga;
    std::println("  {} atirou", dona->nome);
  }
};
```

E a fase, que só combina:

```cpp fase.cpp
#include "pecas.h"

int main() {
  std::vector<std::unique_ptr<Entidade>> fase;
  auto criar = [&](const char* n) -> Entidade& { return *fase.emplace_back(std::make_unique<Entidade>(n)); };

  Entidade& aspirador = criar("aspirador");
  aspirador.por<Posicao>(100);
  aspirador.por<Movimento>(-20);
  aspirador.por<Vida>(3);

  Entidade& torre = criar("torre");
  torre.por<Posicao>(50);
  torre.por<Vida>(5);
  torre.por<Tiro>(1.0f);

  criar("caixa").por<Posicao>(70);

  for (int q = 1; q <= 4; ++q) {
    std::println("meio segundo {}", q);
    if (q == 3) aspirador.por<Tiro>(1.0f);                       // pegou a arma no chão
    for (auto& e : fase) e->atualizar(0.5f);
  }

  for (auto& e : fase) {                                          // explosão: 2 de dano em quem tem vida
    auto* v = e->pegar<Vida>();
    if (v) v->pontos -= 2;
    std::println("{:<9} x {:>3}, {}", e->nome, e->pegar<Posicao>()->x,
                 v ? std::format("vida {}", v->pontos) : "sem vida para perder");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
meio segundo 1
  torre atirou
meio segundo 2
meio segundo 3
  aspirador atirou
  torre atirou
meio segundo 4
aspirador x  60, vida 1
torre     x  50, vida 3
caixa     x  70, sem vida para perder
```

O aspirador ganhou uma arma **no meio da partida**, com uma linha. Com herança, isso pediria criar outro objeto, de outra classe, e copiar tudo. E a explosão não perguntou "você é inimigo?". Ela perguntou "você tem vida?".

## Como as peças conversam

`Movimento` precisa de `Posicao`. Há três jeitos de buscar:

| Jeito | Quando |
| --- | --- |
| Pedir à dona toda vez, com `pegar` | Poucos objetos, ou peça que pode sumir |
| Pedir uma vez e guardar o ponteiro | Peça que nunca é retirada |
| Mandar um evento à entidade | Quem avisa não precisa saber quem ouve |

O teste `if (auto* p = ...)` não é enfeite. Um `Movimento` em uma entidade sem `Posicao` é erro de montagem, e convém avisar no registro em vez de falhar calado.

## Até onde isso vai

Esse é o modelo dos *GameObjects* da Unity e dos *Actors* com *Components* da Unreal. Ele é bom de usar: cada peça é uma classe pequena, e o editor mostra a lista para a pessoa encaixar.

O custo aparece com milhares de objetos. Cada peça mora em um canto da memória, e cada `atualizar` é uma [chamada virtual](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp). Quando isso pesa, existe outra forma de organizar as mesmas ideias, em que as peças viram dados puros e o comportamento sai delas: o [Entity Component System](/conceitos/entity-component-system-ecs).

> [!atencao] A peça que faz tudo
>
> Um componente `Jogador` com movimento, vida, tiro, inventário e som é a classe gigante de sempre, agora encaixada em um furo. Se você não consegue dizer o assunto da peça em duas palavras, divida.
