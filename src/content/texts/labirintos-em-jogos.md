> [!definicao]
>
> Um **labirinto** é uma grade em que se derrubam paredes até tudo ficar ligado. Chama-se **perfeito** quando há **um único** caminho entre quaisquer dois pontos: nenhuma região isolada, nenhuma volta. O algoritmo escolhido decide a personalidade: corredores longos ou muitos becos.

> [!analogia] A toupeira no jardim
>
> A toupeira cava para um lado qualquer, sempre em terra **que ainda não cavou**. Quando fica cercada pelos próprios túneis, ela **volta pelo caminho** até achar um ponto com terra virgem ao lado e continua dali. Ela só para ao voltar ao começo sem ter mais para onde ir. O jardim inteiro foi cavado, e há um só trajeto entre duas tocas.

```animacao
toupeira-no-jardim-cpp
```

## Cavar e voltar

Uma [pilha](/conceitos/pilha-fila-e-fila-de-prioridade-em-cpp) guarda o caminho de volta. No topo está a casa atual. Há vizinho não visitado? Derrube a parede e empilhe. Não há? Desempilhe.

O segundo método esquece a toupeira. Embaralhe **todas** as paredes e vá uma por uma: se ela separa duas regiões ainda não ligadas, derrube. Quem sabe se duas casas já estão ligadas é o [union-find](/conceitos/union-find).

```cpp labirinto.h
#pragma once
#include <algorithm>
#include <array>
#include <numeric>
#include <random>
#include <string>
#include <vector>

class Labirinto {
  std::mt19937 motor;
 public:
  int L, A;
  std::vector<std::array<bool, 4>> aberto;                   // direita, baixo, esquerda, cima
  static constexpr std::array<int, 4> dx{1, 0, -1, 0}, dy{0, 1, 0, -1};

  Labirinto(int l, int a, unsigned semente) : motor(semente), L(l), A(a), aberto(std::size_t(l * a)) {}
  int vizinho(int c, int d) const {                          // -1 se cai fora
    const int x = c % L + dx[std::size_t(d)], y = c / L + dy[std::size_t(d)];
    return x < 0 || y < 0 || x >= L || y >= A ? -1 : y * L + x;
  }
  void derrubar(int c, int d) {
    aberto[std::size_t(c)][std::size_t(d)] = true;
    aberto[std::size_t(vizinho(c, d))][std::size_t((d + 2) % 4)] = true;
  }
  int saidas(int c) const { return int(std::ranges::count(aberto[std::size_t(c)], true)); }

  void cavarEVoltar() {
    std::vector<char> visto(std::size_t(L * A), 0);
    std::vector<int> pilha{0};
    visto[0] = 1;
    while (!pilha.empty()) {
      const int c = pilha.back();
      std::vector<int> livres;
      for (int d = 0; d < 4; ++d) if (int v = vizinho(c, d); v >= 0 && !visto[std::size_t(v)]) livres.push_back(d);
      if (livres.empty()) { pilha.pop_back(); continue; }    // cercada: volta
      const int d = livres[motor() % livres.size()], v = vizinho(c, d);
      derrubar(c, d);
      visto[std::size_t(v)] = 1;
      pilha.push_back(v);
    }
  }
  void derrubarSorteadas() {
    std::vector<int> grupo(std::size_t(L * A));
    std::iota(grupo.begin(), grupo.end(), 0);
    auto raiz = [&](int c) { while (grupo[std::size_t(c)] != c) c = grupo[std::size_t(c)] = grupo[std::size_t(grupo[std::size_t(c)])]; return c; };
    std::vector<std::pair<int, int>> paredes;
    for (int c = 0; c < L * A; ++c) for (int d : {0, 1}) if (vizinho(c, d) >= 0) paredes.push_back({c, d});
    std::ranges::shuffle(paredes, motor);
    for (auto [c, d] : paredes)
      if (int a = raiz(c), b = raiz(vizinho(c, d)); a != b) { grupo[std::size_t(a)] = b; derrubar(c, d); }
  }
  void abrirBecos(int porCento) {
    for (int c = 0; c < L * A; ++c) {
      if (saidas(c) != 1 || int(motor() % 100) >= porCento) continue;
      std::vector<int> ds;
      for (int d = 0; d < 4; ++d) if (vizinho(c, d) >= 0 && !aberto[std::size_t(c)][std::size_t(d)]) ds.push_back(d);
      if (!ds.empty()) derrubar(c, ds[motor() % ds.size()]);
    }
  }
  int becos() const { int n = 0; for (int c = 0; c < L * A; ++c) n += saidas(c) == 1; return n; }

  std::vector<int> caminho(int de, int ate) const {          // busca em largura: o mais curto
    std::vector<int> veio(std::size_t(L * A), -1), fila{de};
    veio[std::size_t(de)] = de;
    for (std::size_t k = 0; k < fila.size(); ++k)
      for (int d = 0; d < 4; ++d)
        if (aberto[std::size_t(fila[k])][std::size_t(d)])
          if (int v = vizinho(fila[k], d); veio[std::size_t(v)] < 0) { veio[std::size_t(v)] = fila[k]; fila.push_back(v); }
    std::vector<int> r{ate};
    while (r.back() != de) r.push_back(veio[std::size_t(r.back())]);
    return r;
  }
  std::vector<std::string> desenhar(const std::vector<int>& marca) const {
    std::vector<std::string> m(std::size_t(A * 2 + 1), std::string(std::size_t(L * 2 + 1), '#'));
    for (int c = 0; c < L * A; ++c) {
      const int x = c % L * 2 + 1, y = c / L * 2 + 1;
      m[std::size_t(y)][std::size_t(x)] = std::ranges::contains(marca, c) ? '.' : ' ';
      for (int d : {0, 1}) if (aberto[std::size_t(c)][std::size_t(d)]) m[std::size_t(y + dy[std::size_t(d)])][std::size_t(x + dx[std::size_t(d)])] = ' ';
    }
    return m;
  }
};
```

## Duas personalidades

Os pontos marcam a solução, do canto de cima à esquerda até o de baixo à direita:

```cpp comparar.cpp
#include <print>
#include "labirinto.h"

int main() {
  Labirinto a(18, 8, 7), b(18, 8, 7);
  a.cavarEVoltar();
  b.derrubarSorteadas();
  const int fim = a.L * a.A - 1;
  const auto ca = a.caminho(0, fim), cb = b.caminho(0, fim);
  const auto da = a.desenhar(ca), db = b.desenhar(cb);
  std::println("{:<37}   {}", "cavar e voltar", "paredes sorteadas");
  for (std::size_t i = 0; i < da.size(); ++i) std::println("{}   {}", da[i], db[i]);
  std::println("solução: {} e {} casas; becos: {} e {}", ca.size(), cb.size(), a.becos(), b.becos());
  a.abrirBecos(70);
  std::println("cada beco do primeiro com 70% de chance de abrir: sobram {}, solução com {} casas", a.becos(), a.caminho(0, fim).size());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra comparar.cpp -o comparar && ./comparar
```

```text saída
cavar e voltar                          paredes sorteadas
#####################################   #####################################
#.#       #    . . . .#      . . . .#   #. . .  #     # #   #   #       #   #
# ### # ### ### ##### ####### ##### #   ### # ### ##### # ### ##### # # # # #
#. .# #   #   #.#. .#. . . . .# #. .#   # # #.# # #   #   #   #   # # # # # #
### # ### ### # # # ########### # ###   # ### # # ### ### # # # ### # ### # #
#. .#   #   # #. .#. . . .#. .#. .# #   # #  . . .# #   #   # #     #. .# # #
# ######### # ########### # # # ### #   # ### # # # ### # ########### # # ###
#.#  . . .#     #   #. . .#.#. .#. .#   #     # #. .#           #    .#.  # #
# # # ### ##### # ### ##### ##### # #   # ### ##### ### ############# # ### #
#.# #. .#. . .# #   #. .#. .#. .#.#.#   # #   #   #. .#. . .#. . . . .#. .# #
# ##### ##### # ### ### # ### # # # #   ####### # ### # # # # # ### # ### # #
#.#. .#. .#. .#       #.#. .#.#.#.#.#   #     # #    . .# #.#.# # # # #. .  #
# # # ### # ######### # ### # # # # #   ##### ########### # # # # # ### # ###
#. .#. . .#.#  . .#   #.# #.#.#.#.#.#   # #     #     #   #. .#   # # #.#   #
########### ### # ##### # # # # # # #   # # # # ### ####### ### ##### # #####
#          . . .#. . . .#  . .#. .#.#   #   # #             #         #. . .#
#####################################   #####################################
solução: 99 e 37 casas; becos: 14 e 38
cada beco do primeiro com 70% de chance de abrir: sobram 6, solução com 35 casas
```

O da esquerda tem corredores compridos e serpenteia. O da direita decide a toda hora, e os erros são curtos. O tamanho é o mesmo, e a sensação de jogar é outra.

| Quero | Uso |
| --- | --- |
| Corredores longos, tensão, perseguição | Cavar e voltar |
| Muitas decisões rápidas | Paredes sorteadas |
| Combate e fuga | Qualquer um, com quase todos os becos abertos |
| Salas dentro do labirinto | Abra as salas primeiro e gere o labirinto em volta |

## Abrir os becos

Em um labirinto perfeito, todo erro obriga a voltar. Derrubar uma parede no fundo de alguns becos cria **voltas**, e a última linha da saída mostra que o caminho até o fim também encurta. Um perseguidor pode aparecer pela frente, e o jogador pode escapar. Nos jogos de comer pontinhos, não há beco nenhum.

> [!atencao] Labirinto grande e vazio
>
> No papel, procurar a saída é o jogo. Andando em primeira pessoa, entre paredes iguais, cansa em poucos minutos. Mantenha pequeno, dê pontos de referência (uma luz, um som, uma cor por região) e ponha uma recompensa nos becos.
