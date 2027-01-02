> [!definicao]
>
> **Geração procedural** é criar conteúdo por meio de uma conta, e não à mão. A **semente** é o número inicial dessa conta. Com a mesma semente, o mesmo programa produz o **mesmo mundo**, até a última pedra. Por isso um mundo enorme cabe em um código de poucas letras.

> [!analogia] A receita de tricô
>
> A receita diz: "duas laçadas, três pontos, repita". Cabe em **uma folha** e rende um cachecol de dois metros. Quem seguir a mesma receita, em outra cidade, tricota um cachecol **igual**. Ninguém manda o cachecol pelo correio: manda a folha. E trocando o primeiro número, sai outro desenho.

```animacao
receita-de-trico-cpp
```

## O problema da ordem

O jeito direto é criar um [sorteador](/conceitos/numeros-aleatorios-com-random-em-cpp) com a semente e ir pedindo números. Ele funciona como uma fila: o terceiro número só sai depois dos dois primeiros.

Em um mundo [carregado em pedaços](/conceitos/carregar-o-mundo-em-pedacos-streaming), cada jogador anda por um caminho. Quem for primeiro para o norte tira os números em outra ordem e encontra **outro mundo**. Veja, e compare com a cura, que calcula o número a partir do **endereço** do pedaço:

```cpp ordem.cpp
#include <cstdint>
#include <print>
#include <random>
#include <vector>

struct Pedaco { int x, y; };

// Mistura a semente com o endereço. Números vizinhos viram resultados sem parentesco.
std::uint64_t misturar(std::uint64_t v) {
  v += 0x9e3779b97f4a7c15ull;
  v = (v ^ (v >> 30)) * 0xbf58476d1ce4e5b9ull;
  v = (v ^ (v >> 27)) * 0x94d049bb133111ebull;
  return v ^ (v >> 31);
}
std::uint64_t doLugar(std::uint64_t semente, int x, int y) {
  return misturar(misturar(semente ^ std::uint32_t(x)) ^ std::uint32_t(y));
}

int main() {
  const std::uint64_t semente = 2027;
  const std::vector<Pedaco> passeioA{{0, 0}, {1, 0}, {1, 1}}, passeioB{{1, 1}, {0, 0}, {1, 0}};

  for (const auto& passeio : {passeioA, passeioB}) {
    std::mt19937 fila(unsigned{semente});
    std::print("em fila:     ");
    for (Pedaco p : passeio) std::print("({},{}) tem {:>2} árvores   ", p.x, p.y, fila() % 100);
    std::println("");
  }
  for (const auto& passeio : {passeioA, passeioB}) {
    std::print("pelo lugar:  ");
    for (Pedaco p : passeio) std::print("({},{}) tem {:>2} árvores   ", p.x, p.y, doLugar(semente, p.x, p.y) % 100);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
em fila:     (0,0) tem 61 árvores   (1,0) tem 27 árvores   (1,1) tem 69 árvores   
em fila:     (1,1) tem 61 árvores   (0,0) tem 27 árvores   (1,0) tem 69 árvores   
pelo lugar:  (0,0) tem 11 árvores   (1,0) tem 70 árvores   (1,1) tem 30 árvores   
pelo lugar:  (1,1) tem 30 árvores   (0,0) tem 11 árvores   (1,0) tem 70 árvores   
```

Nas duas primeiras linhas, o pedaço (1,1) muda conforme o passeio. Nas duas últimas, ele é sempre o mesmo, visitado antes ou depois.

A conta usada, com esses números compridos, é conhecida como **splitmix64**. Ela embaralha os bits até que entradas parecidas deem saídas sem relação. Não serve para segredos, só para jogos.

## Vários números no mesmo lugar

Um pedaço precisa de muitos sorteios: quantas árvores, onde, de que tipo. Crie um sorteador **para aquele pedaço**, com a semente tirada do lugar. Dentro dele a ordem é sempre a mesma, porque é o mesmo código:

```cpp sorteio.h
#pragma once
#include <cstdint>
#include <string_view>

inline std::uint64_t misturar(std::uint64_t v) {
  v += 0x9e3779b97f4a7c15ull;
  v = (v ^ (v >> 30)) * 0xbf58476d1ce4e5b9ull;
  v = (v ^ (v >> 27)) * 0x94d049bb133111ebull;
  return v ^ (v >> 31);
}

class Sorteio {
  std::uint64_t estado;
 public:
  explicit Sorteio(std::uint64_t semente) : estado(semente) {}
  std::uint64_t cru() { return misturar(estado++); }
  int entre(int a, int b) { return a + int(cru() % std::uint64_t(b - a + 1)); }   // com as duas pontas
  double fracao() { return double(cru() >> 11) / 9007199254740992.0; }            // de 0 até 1, sem o 1
  bool chance(double c) { return fracao() < c; }
};

// Transforma um texto em número: "arvores", "FAISCA-7"...
constexpr std::uint64_t doTexto(std::string_view t) {
  std::uint64_t h = 14695981039346656037ull;
  for (char c : t) h = (h ^ std::uint8_t(c)) * 1099511628211ull;
  return h;
}
inline std::uint64_t derivar(std::uint64_t mundo, std::string_view sistema, int x = 0, int y = 0) {
  return misturar(misturar(misturar(mundo ^ doTexto(sistema)) ^ std::uint32_t(x)) ^ std::uint32_t(y));
}
```

Este arquivo aparece nos próximos artigos. Ele evita as distribuições do C++ de propósito: elas podem dar resultados diferentes em cada compilador, e um mundo de Windows não bateria com o de Linux.

## Uma semente para cada sistema

Imagine as árvores e os baús tirando números da mesma fila. Você acrescenta **uma** árvore, e todos os baús do mundo mudam de lugar. O `derivar` evita isso: cada sistema tem um nome, e o nome entra na conta.

```cpp derivar.cpp
#include <print>
#include "sorteio.h"

void pedaco(std::uint64_t mundo, int x, int y, int arvoresAMais) {
  Sorteio arvores(derivar(mundo, "arvores", x, y)), baus(derivar(mundo, "baus", x, y));
  const int quantas = arvores.entre(3, 9) + arvoresAMais;
  for (int i = 0; i < quantas; ++i) arvores.cru();                 // posição de cada uma
  const int bx = baus.entre(0, 31), by = baus.entre(0, 31);        // um de cada vez, em ordem
  std::println("({},{}): {:>2} árvores; baú em ({}, {})", x, y, quantas, bx, by);
}

int main() {
  const std::uint64_t mundo = doTexto("FAISCA-7");                 // o código que o jogador digitou
  pedaco(mundo, 4, -2, 0);
  pedaco(mundo, 4, -2, 5);                                         // versão nova, com mais árvores
  pedaco(doTexto("FAISCA-8"), 4, -2, 0);
}
```

```bash
g++ -std=c++23 -Wall -Wextra derivar.cpp -o derivar && ./derivar
```

```text saída
(4,-2):  7 árvores; baú em (8, 22)
(4,-2): 12 árvores; baú em (8, 22)
(4,-2):  5 árvores; baú em (17, 15)
```

Mais árvores, e o baú não saiu do lugar. Já uma letra diferente no código do mundo mudou tudo.

Repare que o endereço `-2` funciona. Lugares negativos são comuns, e vale testá-los.

## O que quebra a repetição

| Causa | Cuidado |
| --- | --- |
| Usar a hora ou `random_device` no meio da geração | Só para criar a semente inicial |
| Percorrer um `unordered_map` | A ordem varia: use `vector` ou `map` |
| Dois sorteios dentro da mesma chamada: `f(s.cru(), s.cru())` | O C++ não garante qual sai primeiro: guarde em variáveis antes |
| Duas threads tirando do mesmo sorteador | Um sorteador por pedaço |
| `float` e `std::sin` em máquinas diferentes | Último algarismo pode mudar: veja [ponto fixo](/conceitos/ponto-fixo-e-contas-repetiveis) |
| Geração que consulta o que o jogador fez | Gere primeiro, aplique as mudanças depois |

## Mundos antigos, gerador novo

Você melhora a conta das montanhas e lança uma atualização. Quem tem um mundo salvo encontra um **penhasco** na divisa entre o que já visitou e o que ainda não. Guarde no save a semente **e a versão do gerador**. Mantenha a versão velha no código, ou grave os pedaços já visitados por inteiro.

> [!nao] Mostre a semente
>
> Deixe o código do mundo visível na tela de pausa. Os jogadores trocam mundos bonitos entre si. E quem relata um defeito já manda junto o jeito de repeti-lo.

> [!atencao] Semente 1, 2, 3
>
> Não use `semente + x` para o pedaço x. Nesse caso, o pedaço 5 do mundo 10 é igual ao pedaço 4 do mundo 11. Sempre passe pelo embaralhamento antes de juntar.
