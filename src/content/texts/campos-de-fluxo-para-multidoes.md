> [!definicao]
>
> Um **campo de fluxo** (em inglês, *flow field*) é um mapa de **setas**. Em cada casa há uma, apontando o próximo passo até o destino. Ninguém procura caminho: o inimigo lê a seta que está debaixo dele.

> [!analogia] As setas no chão do estádio
>
> Acabou o jogo, e quarenta mil pessoas querem sair. O estádio não entrega um mapa a cada uma. Ele pinta **setas no chão**. Em qualquer corredor, a pessoa olha para baixo e anda. Pintar as setas deu trabalho **uma vez**. Se um portão fecha, alguém repinta as setas daquele lado, e todos mudam de rumo.

```animacao
setas-no-chao-do-estadio-cpp
```

## Em duas etapas

1. **Distâncias.** Comece no destino e espalhe, como a água de [Dijkstra](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo). Cada casa fica sabendo a quantos passos está dele.
2. **Setas.** Em cada casa, aponte para a vizinha de **menor** distância.

Repare que a busca sai do destino, e não do inimigo. É esse detalhe que faz um campo servir a todos.

```cpp fluxo.h
#pragma once
#include <queue>
#include <string>
#include <utility>
#include <vector>

using Mapa = std::vector<std::string>;
struct Casa { int l, c; bool operator==(const Casa&) const = default; };
constexpr Casa VIZINHAS[] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

struct Campo {
  int L, C, examinadas = 0;
  std::vector<int> dist;                                 // passos até o destino; -1 não alcança

  Campo(const Mapa& m, Casa destino) : L(int(m.size())), C(int(m[0].size())), dist(L * C, -1) {
    std::queue<Casa> fila;
    dist[destino.l * C + destino.c] = 0;
    fila.push(destino);
    while (!fila.empty()) {
      Casa k = fila.front();
      fila.pop();
      ++examinadas;
      for (Casa d : VIZINHAS) {
        Casa v{k.l + d.l, k.c + d.c};
        if (v.l < 0 || v.c < 0 || v.l >= L || v.c >= C || m[v.l][v.c] == '#' || em(v) >= 0) continue;
        dist[v.l * C + v.c] = em(k) + 1;
        fila.push(v);
      }
    }
  }
  int em(Casa k) const { return dist[k.l * C + k.c]; }

  Casa seta(Casa k) const {                              // a vizinha mais perto do destino
    Casa melhor{0, 0};
    int menor = em(k);
    for (Casa d : VIZINHAS) {
      Casa v{k.l + d.l, k.c + d.c};
      if (v.l < 0 || v.c < 0 || v.l >= L || v.c >= C || em(v) < 0) continue;
      if (em(v) < menor) menor = em(v), melhor = d;
    }
    return melhor;
  }
};
```

O programa mostra as setas, solta 500 aspiradores e conta o trabalho:

```cpp main.cpp
#include <print>
#include <random>
#include "fluxo.h"

int main() {
  const Mapa mapa{"....................",
                  ".......#######......",
                  ".......#............",
                  ".......#.....#......",
                  "..######.....#......",
                  ".............#......"};
  const Casa destino{3, 9};
  Campo campo(mapa, destino);

  for (int l = 0; l < campo.L; ++l) {
    for (int c = 0; c < campo.C; ++c) {
      Casa s = campo.seta({l, c});
      bool alvo = Casa{l, c} == destino;
      std::print("{}", alvo ? "O" : mapa[l][c] == '#' ? "█" : s.l < 0 ? "↑" : s.l > 0 ? "↓" : s.c < 0 ? "←" : "→");
    }
    std::println("");
  }

  std::mt19937 sorte(7);
  std::uniform_int_distribution<int> sl(0, campo.L - 1), sc(0, campo.C - 1);
  int chegaram = 0, passos = 0, separado = 0;
  for (int i = 0; i < 500; ++i) {
    Casa k;
    do k = {sl(sorte), sc(sorte)}; while (campo.em(k) < 0);
    separado += Campo(mapa, destino).examinadas;             // se cada um fizesse a sua busca
    while (!(k == destino)) {
      Casa s = campo.seta(k);
      k = {k.l + s.l, k.c + s.c};
      ++passos;
    }
    ++chegaram;
  }
  std::println("{} chegaram, em {} passos somados", chegaram, passos);
  std::println("casas examinadas: {} com um campo, {} com uma busca para cada um", campo.examinadas, separado);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
↓↓↓↓↓→→→→→→→→→↓↓↓↓↓↓
↓↓↓↓↓↑↑███████↓↓↓↓↓↓
↓↓↓↓↓↓↑█↓↓↓↓↓←←←←←←←
↓↓←←←←←█→O←←←█↑↑↑↑↑↑
↓↓██████↑↑↑↑↑█↑↑↑↑↑↑
→→→→→→→→↑↑↑↑↑█↑↑↑↑↑↑
500 chegaram, em 4968 passos somados
casas examinadas: 102 com um campo, 51000 com uma busca para cada um
```

Siga com o dedo uma seta qualquer: ela leva ao `O` sem bater em nada. A comparação da última linha é dura de propósito: o A* examinaria menos casas por aspirador. Ainda assim, seriam 500 buscas contra uma.

## Setas com mais direções

Quatro direções deixam a multidão em fila de robôs. Duas melhorias:

- usar **oito vizinhas**, com custo 1,41 na diagonal;
- **misturar** as setas das quatro casas em volta da posição exata do inimigo, como na [interpolação](/conceitos/interpolacao-lerp-slerp-e-easing). O rumo muda aos poucos, e o andar fica redondo.

## Quando refazer

| Situação | O que fazer |
| --- | --- |
| O alvo mudou de casa | Refazer, no máximo algumas vezes por segundo |
| Construíram uma parede | Refazer |
| O alvo andou dentro da mesma casa | Nada |
| O mapa é enorme | Dividir em blocos e calcular só os blocos por onde se passa |

Em um jogo de defesa de torres, o destino é fixo e as paredes mudam pouco. É o caso ideal, usado no [projeto de tower defense](/conceitos/projeto-tower-defense).

## Campo ou A*?

| | A* | Campo de fluxo |
| --- | --- | --- |
| Poucos inimigos, destinos diferentes | Melhor | Desperdício |
| Muitos inimigos, um destino | Pesa | Melhor |
| Memória | O caminho de cada um | Um número por casa, por destino |
| Inimigo empurrado para fora da rota | Precisa buscar de novo | Lê a seta da casa nova |

A última linha surpreende quem usa pela primeira vez. Uma explosão espalha a multidão, e todos retomam o caminho no quadro seguinte.

> [!nao] Seta não vê colega
>
> O campo desvia de paredes, e não de outros inimigos. Duzentos aspiradores na mesma porta se empilham. Some a ele a separação de [Desviar de outros agentes](/conceitos/desviar-de-outros-agentes).

> [!atencao] A casa sem seta
>
> Áreas fechadas ficam com distância -1. Um inimigo que nasce ali não tem para onde ir e precisa de um plano: esperar, teletransportar ou nem nascer. Trate esse caso ao criar o inimigo.
