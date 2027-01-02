> [!definicao]
>
> **`std::visit`** pega um [std::variant](/conceitos/optional-variant-e-expected-em-cpp), descobre qual tipo está dentro e chama **a função certa** para ele. É outra forma de polimorfismo: sem herança, sem ponteiros e com a lista de tipos decidida de antemão.

> [!analogia] Um guichê por tipo de pacote
>
> No depósito dos correios há três guichês: cartas, caixas e tubos. Cada pacote que chega vai para **o seu**. Se um dia começarem a aceitar bicicletas, o gerente precisa abrir um guichê novo **antes** de a primeira bicicleta chegar. Ninguém descobre na hora, com a fila esperando.

```animacao
guiche-por-tipo-cpp
```

## Uma lambda para cada tipo

```cpp eventos.cpp
#include <print>
#include <string>
#include <variant>
#include <vector>

struct Andou { int passos; };
struct Recolheu { std::string item; };
struct Apanhou { int dano; };

using Evento = std::variant<Andou, Recolheu, Apanhou>;

template <typename... Fs>
struct overloaded : Fs... {
  using Fs::operator()...;
};

int main() {
  std::vector<Evento> partida{Andou{5}, Recolheu{"chave"}, Apanhou{12}, Andou{2}};

  for (const Evento& e : partida) {
    std::visit(overloaded{
                   [](const Andou& a) { std::println("andou {} passos", a.passos); },
                   [](const Recolheu& r) { std::println("pegou: {}", r.item); },
                   [](const Apanhou& a) { std::println("perdeu {} de vida", a.dano); },
               },
               e);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra eventos.cpp -o eventos && ./eventos
```

```text saída
andou 5 passos
pegou: chave
perdeu 12 de vida
andou 2 passos
```

A lista guarda os eventos **lado a lado**, sem `unique_ptr` e sem heap para cada um.

O `overloaded` é uma receita que quase todo projeto copia. Ele herda de todas as lambdas que recebe e fica com um `operator()` para cada tipo. Não precisa decorar: guarde em um `.h` e use. Os três pontos são os de [templates variádicos](/conceitos/templates-variadicos-e-fold-expressions-em-cpp).

## Esqueceu um? Não compila

```cpp falta.cpp
#include <variant>

struct Carta {};
struct Caixa {};
struct Bicicleta {};
using Pacote = std::variant<Carta, Caixa, Bicicleta>;

template <typename... Fs>
struct overloaded : Fs... { using Fs::operator()...; };

int main() {
  Pacote p = Carta{};
  std::visit(overloaded{[](const Carta&) {}, [](const Caixa&) {}}, p);
}
```

```bash
g++ -std=c++23 falta.cpp -o falta
```

```text saída
error: no type named ‘type’ in ‘struct std::invoke_result<overloaded<main()::<lambda(const Carta&)>, main()::<lambda(const Caixa&)> >, Bicicleta&>’
error: non-constant condition for static assertion
```

A mensagem é longa e fala dos bastidores, mas traz no fim o nome que ficou sem guichê: `Bicicleta`. O programa **não sai** enquanto houver um tipo sem guichê. Ao acrescentar um evento novo ao jogo, o compilador leva você a cada lugar que precisa tratá-lo.

## Devolver algo

O `visit` devolve o que a função devolver. Todos os caminhos precisam dar o mesmo tipo:

```cpp area.cpp
#include <print>
#include <variant>

struct Circulo { double raio; };
struct Retangulo { double l, a; };
using Forma = std::variant<Circulo, Retangulo>;

struct Area {
  double operator()(const Circulo& c) const { return 3.14159 * c.raio * c.raio; }
  double operator()(const Retangulo& r) const { return r.l * r.a; }
};

int main() {
  Forma a = Circulo{2}, b = Retangulo{3, 4};
  std::println("{:.2f} {:.2f}", std::visit(Area{}, a), std::visit(Area{}, b));
}
```

```bash
g++ -std=c++23 -Wall -Wextra area.cpp -o area && ./area
```

```text saída
12.57 12.00
```

Em vez de lambdas, um [objeto-função](/conceitos/objetos-funcao-e-operator-em-cpp) com nome: melhor quando a mesma conta é usada em vários lugares.

## Estados de um personagem

Cada estado tem os seus dados, e nenhum mistura com o outro:

```cpp estado.cpp
#include <print>
#include <variant>

struct Parado {};
struct Pulando { int quadros; };
struct Caido { int quadros; };
using Estado = std::variant<Parado, Pulando, Caido>;

struct Passo {
  Estado operator()(Parado) const { return Pulando{2}; }
  Estado operator()(Pulando p) const {
    if (p.quadros > 1) return Pulando{p.quadros - 1};
    return Caido{1};
  }
  Estado operator()(Caido c) const {
    if (c.quadros > 1) return Caido{c.quadros - 1};
    return Parado{};
  }
};

int main() {
  const char* nomes[] = {"parado", "pulando", "caído"};
  Estado e = Parado{};
  for (int i = 0; i < 5; ++i) {
    std::print("{} ", nomes[e.index()]);
    e = std::visit(Passo{}, e);
  }
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra estado.cpp -o estado && ./estado
```

```text saída
parado pulando pulando caído parado 
```

Um robô parado não tem "quadros restantes do pulo", nem por engano: o campo não existe nesse estado. A ideia cresce em [Máquinas de estados](/conceitos/maquinas-de-estados-finitos).

## variant ou virtual?

Imagine uma tabela com os tipos nas linhas e as ações nas colunas. A pergunta é: o que vai crescer?

| | `virtual` | `variant` + `visit` |
| --- | --- | --- |
| Acrescentar um tipo | Um arquivo novo, sem mexer no resto | Todo `visit` precisa de mais um caso |
| Acrescentar uma ação | Mexe em todas as classes | Uma função nova, sem mexer no resto |
| Onde ficam os objetos | Espalhados no heap | Lado a lado, na lista |
| Tipos criados por um plugin | Sim | Não |
| Bom para | Inimigos, telas, sons | Eventos, estados, comandos, mensagens de rede |

> [!nao] Todos do tamanho do maior
>
> Em uma lista de `variant`, cada vaga tem o tamanho do **maior** tipo. Se um evento tem 8 bytes e outro tem 4 mil, todos ocupam 4 mil. Guarde o grandalhão em um `unique_ptr`, dentro do `variant`.

> [!atencao] O auto que engole tudo
>
> Um caso `[](const auto&) {}` serve a qualquer tipo que não tenha o seu. É prático e desliga a cobrança: um tipo novo cai nele em silêncio. Use só quando "ignorar o resto" for mesmo a regra.
