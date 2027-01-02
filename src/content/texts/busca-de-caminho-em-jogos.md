> [!definicao]
>
> O **A\*** (lê-se "a estrela") é a busca de caminho mais usada em jogos. Ela funciona como Dijkstra, com um acréscimo: para cada casa, soma o **custo até ali** com um **palpite do que falta**. Assim, examina primeiro as casas que parecem estar na direção certa.

> [!analogia] A torre da igreja
>
> Em uma cidade que você não conhece, o combinado é se encontrar na igreja. As ruas dão voltas, mas a **torre** aparece por cima das casas. Em cada esquina, você prefere a rua que **chega mais perto da torre**. Às vezes ela acaba em um muro, e você volta. Mesmo assim, ninguém procura a igreja começando pelo lado oposto da cidade.

```animacao
torre-da-igreja-cpp
```

## A conta

Para cada casa, três números:

- **g**: quanto já se gastou desde o início;
- **h**: o palpite do que falta, a **heurística**;
- **f = g + h**: a nota. A menor sai primeiro da fila.

Em uma grade sem diagonais, o palpite natural é a distância de quarteirão: linhas de diferença mais colunas de diferença. De (2, 3) até (5, 9): 3 + 6 = **9**. As paredes podem fazer o caminho real ser maior, e nunca menor. O palpite não exagera.

## O mesmo mapa, três buscas

O código muda em **uma linha** em relação a Dijkstra. O `peso` diz quanto confiar no palpite: 0 é Dijkstra, 1 é A*, mais que 1 é pressa.

```cpp astar.h
#pragma once
#include <algorithm>
#include <cstdlib>
#include <functional>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using Mapa = std::vector<std::string>;
struct Casa { int l, c; bool operator==(const Casa&) const = default; };
struct Resultado { std::vector<Casa> caminho; std::vector<Casa> examinadas; };

inline Resultado buscar(const Mapa& m, Casa ini, Casa fim, int peso = 1) {
  const int L = int(m.size()), C = int(m[0].size());
  auto id = [C](Casa k) { return k.l * C + k.c; };
  auto falta = [&](Casa k) { return std::abs(k.l - fim.l) + std::abs(k.c - fim.c); };

  std::vector<int> g(L * C, 1 << 30), veio(L * C, -1);
  std::vector<bool> fechada(L * C);
  struct Item {
    int f, g, casa;
    bool operator>(const Item& o) const { return f != o.f ? f > o.f : g < o.g; }   // empate: a mais avançada
  };
  std::priority_queue<Item, std::vector<Item>, std::greater<>> fila;
  g[id(ini)] = 0;
  fila.push({peso * falta(ini), 0, id(ini)});

  Resultado r;
  while (!fila.empty()) {
    int atual = fila.top().casa;
    fila.pop();
    if (fechada[atual]) continue;
    fechada[atual] = true;
    Casa k{atual / C, atual % C};
    r.examinadas.push_back(k);
    if (k == fim) {
      for (int x = atual; x != -1; x = veio[x]) r.caminho.push_back({x / C, x % C});
      std::ranges::reverse(r.caminho);
      return r;
    }
    for (Casa v : {Casa{k.l - 1, k.c}, {k.l + 1, k.c}, {k.l, k.c - 1}, {k.l, k.c + 1}}) {
      if (v.l < 0 || v.c < 0 || v.l >= L || v.c >= C || m[v.l][v.c] == '#') continue;
      int novo = g[atual] + 1;
      if (novo >= g[id(v)]) continue;
      g[id(v)] = novo;
      veio[id(v)] = atual;
      fila.push({novo + peso * falta(v), novo, id(v)});          // <- a linha que muda tudo
    }
  }
  return r;                                                     // caminho vazio: não há como chegar
}
```

```cpp main.cpp
#include <print>
#include "astar.h"

int main() {
  const Mapa mapa{"............................",
                  "..............#.............",
                  "..............#.............",
                  "..A...........#.........B...",
                  "..............#.............",
                  ".........######.............",
                  "............................",
                  "............................"};
  for (auto [nome, peso] : {std::pair{"Dijkstra (palpite 0)", 0}, {"A*", 1}, {"A* com pressa (palpite x3)", 3}}) {
    Resultado r = buscar(mapa, {3, 2}, {3, 24}, peso);
    std::println("{}: {} passos, {} casas examinadas", nome, r.caminho.size() - 1, r.examinadas.size());
    Mapa foto = mapa;
    for (Casa k : r.examinadas) foto[k.l][k.c] = ':';
    for (Casa k : r.caminho) foto[k.l][k.c] = '*';
    foto[3][2] = 'A';
    foto[3][24] = 'B';
    for (auto& linha : foto) std::println("  {}", linha);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
Dijkstra (palpite 0): 28 passos, 200 casas examinadas
  :::::::::::*****::::::::::::
  ::::::::::**::#**:::::::::..
  ::*********:::#:*********:..
  ::A:::::::::::#:::::::::B...
  ::::::::::::::#:::::::::::..
  :::::::::######:::::::::::..
  :::::::::::::::::::::::::::.
  ::::::::::::::::::::::::::..
A*: 28 passos, 74 casas examinadas
  .............***............
  ..:::::::::::*#*............
  .::::::::::::*#*............
  ::A***********#*********B...
  .:::::::::::::#.............
  ..:::::::######.............
  ............................
  ............................
A* com pressa (palpite x3): 28 passos, 37 casas examinadas
  .............***............
  ............:*#*............
  ..........:::*#*............
  ..A***********#*********B...
  ..........::::#.............
  .........######.............
  ............................
  ............................
```

Os dois-pontos são casas examinadas, e os asteriscos, o caminho. Os três acharam um caminho de mesmo tamanho. O que mudou foi o esforço.

## Escolher o palpite

| Como se anda | Heurística |
| --- | --- |
| Quatro direções | \|linhas\| + \|colunas\| (Manhattan) |
| Oito direções | O maior dos dois + 0,41 × o menor |
| Qualquer ângulo | Linha reta, com a raiz |
| Chão de custo variado | As acima, vezes o **menor** custo que existe |

Palpite que nunca exagera: caminho garantido. Palpite exagerado: busca mais curta e, às vezes, um caminho um pouco pior. Em jogo, quase ninguém nota 5% a mais de caminhada. Muita gente nota uma travada.

## Do quadriculado para a tela

O caminho sai em casas, e seguir casa por casa dá um andar de robô. Três cuidados:

1. **Ir ao centro da casa seguinte**, e passar para a próxima ao chegar perto, sem exigir o ponto exato.
2. **Cortar pontos à toa**: se dá para ir em linha reta da casa 1 à casa 6, jogue fora as do meio.
3. **Diagonais**: só permita se as duas casas vizinhas estiverem livres. Senão, o aspirador corta a quina da parede.

## Não refaça a cada quadro

Cinquenta inimigos buscando caminho 60 vezes por segundo são 3.000 buscas. Guarde o caminho e refaça quando o alvo mudar de casa, ou de meio em meio segundo. Espalhe os pedidos em uma fila, com poucas buscas por quadro.

Se **muitos** vão ao mesmo lugar, use [campos de fluxo](/conceitos/campos-de-fluxo-para-multidoes). Em mapas enormes, faça em dois níveis: primeiro entre regiões, depois dentro da região. O nome disso é busca hierárquica.

> [!nao] A teoria
>
> Por que o resultado é o melhor quando o palpite não exagera está em [A estrela](/conceitos/a-estrela).

> [!atencao] O destino sem caminho
>
> Se o alvo está cercado, a busca examina **tudo** o que alcança antes de desistir. É o pior caso, e costuma acontecer com todos os inimigos ao mesmo tempo. Ponha um limite de casas e, ao atingi-lo, mande o inimigo até a casa examinada mais próxima do alvo.
