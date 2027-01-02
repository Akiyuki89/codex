> [!definicao]
>
> A **busca Monte Carlo em árvore**, ou **MCTS** (*Monte Carlo Tree Search*), escolhe uma jogada **experimentando**. Ela joga milhares de partidas rápidas, com lances sorteados, e anota os resultados. As jogadas que dão mais vitórias são examinadas com mais cuidado.

> [!analogia] As colherinhas da sorveteria
>
> São sete sabores, e a moça deixa provar com a colherinha. Você prova um pouco de **cada**. Dois são bons, e você pede **mais** desses. De vez em quando volta a um que provou uma vez só, porque uma colherinha engana. No fim, escolhe o que agradou em muitas provas. Ninguém precisou explicar a receita.

```animacao
colherinha-da-sorveteria-cpp
```

## Quatro passos, repetidos

**Uma volta da busca**

```fluxo
Selecionar | Desce na árvore pelas jogadas mais promissoras
Expandir | Acrescenta uma jogada ainda não testada
Simular | Joga sorteando até a partida acabar
Devolver | Sobe anotando vitória ou derrota em cada nó do caminho
```

"Promissora" mistura duas coisas: a **taxa de vitória** e a **curiosidade** por quem foi pouco testado. A fórmula mais usada, chamada UCT:

**vitórias ÷ visitas + 1,4 × √(ln(visitas do pai) ÷ visitas)**

Uma jogada com 6 vitórias em 10, quando o pai tem 100 visitas: 0,6 + 1,4 × √(4,6 ÷ 10) = 0,6 + 0,95 = **1,55**. Outra com 1 vitória em 2: 0,5 + 1,4 × √(4,6 ÷ 2) = 0,5 + 2,12 = **2,62**. A segunda é examinada agora, porque duas provas dizem pouco.

## Ligue 4

O tabuleiro tem sete colunas, e a ficha cai até o fundo. Vence quem alinhar quatro. Escrever uma boa avaliação para isso é trabalhoso. Com MCTS, as **regras** são o que o computador precisa saber:

```cpp ligue4.h
#pragma once
#include <array>
#include <string>
#include <vector>

struct Ligue4 {
  std::array<std::string, 7> coluna;                       // cada coluna é uma pilha de fichas
  char vez = 'X', ganhou = '.';

  char em(int c, int l) const { return c >= 0 && c < 7 && l >= 0 && l < int(coluna[c].size()) ? coluna[c][l] : '.'; }
  std::vector<int> jogadas() const {
    std::vector<int> r;
    if (ganhou == '.')
      for (int c = 0; c < 7; ++c) if (coluna[c].size() < 6) r.push_back(c);
    return r;                                              // vazio: a partida acabou
  }
  void jogar(int c) {
    coluna[c] += vez;
    int l = int(coluna[c].size()) - 1;
    for (auto [dc, dl] : {std::pair{1, 0}, {0, 1}, {1, 1}, {1, -1}}) {
      int n = 1;
      for (int s : {-1, 1})
        for (int k = 1; em(c + dc * k * s, l + dl * k * s) == vez; ++k) ++n;
      if (n >= 4) ganhou = vez;
    }
    vez = vez == 'X' ? 'O' : 'X';
  }
};
```

```cpp mcts.h
#pragma once
#include <cmath>
#include <deque>
#include <random>
#include "ligue4.h"

struct No {
  int jogada = -1, pai = -1, visitas = 0;
  float vitorias = 0;                                      // de quem fez esta jogada
  std::vector<int> filhos, faltam;
};

inline std::deque<No> pensar(const Ligue4& inicio, int partidas, std::mt19937& sorte) {
  auto sortear = [&](auto& v) { return std::uniform_int_distribution<std::size_t>(0, v.size() - 1)(sorte); };
  std::deque<No> nos(1);
  nos[0].faltam = inicio.jogadas();

  for (int i = 0; i < partidas; ++i) {
    Ligue4 j = inicio;
    int n = 0;
    while (nos[n].faltam.empty() && !nos[n].filhos.empty()) {                    // 1. selecionar
      int melhor = -1;
      float nota = -1;
      for (int f : nos[n].filhos) {
        float v = nos[f].vitorias / nos[f].visitas + 1.4f * std::sqrt(std::log(float(nos[n].visitas)) / nos[f].visitas);
        if (v > nota) nota = v, melhor = f;
      }
      n = melhor;
      j.jogar(nos[n].jogada);
    }
    if (!nos[n].faltam.empty()) {                                                // 2. expandir
      std::size_t k = sortear(nos[n].faltam);
      int c = nos[n].faltam[k];
      nos[n].faltam.erase(nos[n].faltam.begin() + k);
      j.jogar(c);
      nos.push_back({.jogada = c, .pai = n, .filhos = {}, .faltam = j.jogadas()});
      nos[n].filhos.push_back(int(nos.size()) - 1);
      n = int(nos.size()) - 1;
    }
    char autor = j.vez == 'X' ? 'O' : 'X';                                       // quem jogou por último
    for (auto op = j.jogadas(); !op.empty(); op = j.jogadas()) j.jogar(op[sortear(op)]);   // 3. simular
    for (; n != -1; n = nos[n].pai, autor = autor == 'X' ? 'O' : 'X') {          // 4. devolver
      ++nos[n].visitas;
      nos[n].vitorias += j.ganhou == '.' ? 0.5f : j.ganhou == autor ? 1 : 0;
    }
  }
  return nos;
}

inline int escolher(const std::deque<No>& nos) {                                 // a mais visitada
  int melhor = nos[0].filhos[0];
  for (int f : nos[0].filhos) if (nos[f].visitas > nos[melhor].visitas) melhor = f;
  return nos[melhor].jogada;
}
```

O primeiro teste: O tem três fichas na coluna 2 e ameaça fechar. Depois, trinta partidas contra um jogador que sorteia.

```cpp main.cpp
#include <print>
#include "mcts.h"

int main() {
  std::mt19937 sorte(3);
  Ligue4 j;
  for (int c : {3, 2, 3, 2, 6, 2}) j.jogar(c);                                   // vez de X
  for (int partidas : {50, 5000}) {
    auto nos = pensar(j, partidas, sorte);
    std::print("{:>4} partidas, visitas por coluna:", partidas);
    std::array<int, 7> v{};
    for (int f : nos[0].filhos) v[nos[f].jogada] = nos[f].visitas;
    for (int x : v) std::print(" {:>4}", x);
    std::println("  -> coluna {}", escolher(nos));
  }
  int vitorias = 0;
  for (int p = 0; p < 30; ++p) {
    Ligue4 g;
    for (auto op = g.jogadas(); !op.empty(); op = g.jogadas())
      g.jogar(g.vez == 'X' ? escolher(pensar(g, 300, sorte)) : op[sorte() % op.size()]);
    vitorias += g.ganhou == 'X';
  }
  std::println("contra lances sorteados: {} vitórias em 30", vitorias);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
  50 partidas, visitas por coluna:    5    5   13    7    6   10    4  -> coluna 2
5000 partidas, visitas por coluna:  105  103 4356  113  113  109  101  -> coluna 2
contra lances sorteados: 30 vitórias em 30
```

Com 50 partidas as visitas ainda estão espalhadas. Com 5.000, quase todas foram para a coluna que impede a derrota. Ninguém ensinou "bloqueie três em linha": nas outras colunas, ele perdia.

## MCTS ou minimax?

| | Minimax | MCTS |
| --- | --- | --- |
| Precisa de avaliação da posição | Sim | Não |
| Muitas jogadas por vez | Sofre | Aguenta melhor |
| Armadilhas de poucos lances | Vê todas até a profundidade | Pode deixar passar |
| Parar no meio | Só com aprofundamento gradual | A qualquer hora |

O programa AlphaGo, que venceu um dos maiores jogadores de Go em 2016, juntou MCTS com redes neurais: elas sugerem jogadas e avaliam posições no lugar do sorteio puro.

> [!nao] Uma partida por quadro
>
> Como a busca pode parar em qualquer ponto, um jogo a divide: 2 milissegundos por quadro, enquanto a animação do adversário pensando continua lisa.

> [!atencao] Escolher pela taxa, e não pelas visitas
>
> Uma jogada testada uma vez, com uma vitória, tem 100%. No fim, escolha a **mais visitada**. Foi nela que a busca insistiu.
