> [!definicao]
>
> Um **grafo** é um desenho de **pontos** e **ligações**: cidades e estradas, salas e portas, casas de um mapa. O algoritmo de **Dijkstra**, criado pelo holandês Edsger Dijkstra, acha o caminho de **menor custo** de um ponto a todos os outros.

> [!analogia] O balde virado no pátio
>
> Seu Tião derrubou um balde no pátio. A água se espalha: molha primeiro o que está **mais perto**, depois o que vem em seguida. No cimento liso ela corre, no pedaço de grama ela se arrasta. Se você anotar a hora em que cada ladrilho ficou molhado, terá a distância de todos eles até o balde, com a grama já contada.

```animacao
balde-virado-no-patio-cpp
```

## O mapa que já é um grafo

O mapa do Faísca é feito de letras: `#` é parede, `.` é piso e `~` é tapete felpudo, onde as rodinhas sofrem. Não é preciso criar uma lista de ligações. As vizinhas de uma casa são a de cima, a de baixo, a da esquerda e a da direita.

| Terreno | Custo de entrar |
| --- | --- |
| Piso `.` | 1 |
| Tapete `~` | 5 |
| Parede `#` | Não entra |

O caminho mais **curto** nem sempre é o mais **barato**. Dar a volta no tapete, com mais passos, pode sair em conta.

## Como a água anda

1. Anote 0 na casa de partida e "infinito" nas outras.
2. Pegue a casa com o **menor** número ainda não resolvida.
3. Para cada vizinha, some o custo de entrar nela. Se deu menos do que estava anotado, corrija o número e anote **de onde veio**.
4. Repita até pegar o destino.

"Pegar a de menor número" é trabalho para a [fila de prioridade](/conceitos/pilha-fila-e-fila-de-prioridade-em-cpp).

```cpp caminho.cpp
#include <functional>
#include <limits>
#include <print>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using Mapa = std::vector<std::string>;
constexpr int INFINITO = std::numeric_limits<int>::max();

int custo(char c) { return c == '#' ? -1 : c == '~' ? 5 : 1; }

struct Busca {
  int colunas;
  std::vector<int> dist, veio;                                   // um número por casa

  Busca(const Mapa& m, int inicio) : colunas(int(m[0].size())) {
    int total = colunas * int(m.size());
    dist.assign(total, INFINITO);
    veio.assign(total, -1);
    using Item = std::pair<int, int>;                            // (custo até aqui, casa)
    std::priority_queue<Item, std::vector<Item>, std::greater<>> fila;
    dist[inicio] = 0;
    fila.push({0, inicio});
    while (!fila.empty()) {
      auto [d, casa] = fila.top();
      fila.pop();
      if (d > dist[casa]) continue;                              // anotação velha: já há uma melhor
      int l = casa / colunas, c = casa % colunas;
      for (auto [dl, dc] : {std::pair{-1, 0}, {1, 0}, {0, -1}, {0, 1}}) {
        int nl = l + dl, nc = c + dc;
        if (nl < 0 || nc < 0 || nl >= int(m.size()) || nc >= colunas) continue;
        int passo = custo(m[nl][nc]);
        if (passo < 0) continue;
        int viz = nl * colunas + nc;
        if (d + passo < dist[viz]) {
          dist[viz] = d + passo;
          veio[viz] = casa;
          fila.push({dist[viz], viz});
        }
      }
    }
  }
};

int main() {
  Mapa m{"...~~...",
         ".#.~~.#.",
         "...~~...",
         ".#.~~.#.",
         "...##...",
         "........"};
  const int inicio = 2 * 8 + 1, fim = 2 * 8 + 6;
  Busca b(m, inicio);

  for (int l = 0; l < int(m.size()); ++l) {
    for (int c = 0; c < b.colunas; ++c) {
      int d = b.dist[l * 8 + c];
      if (d == INFINITO) std::print("  #");
      else std::print("{:>3}", d);
    }
    std::println("");
  }
  for (int casa = fim; casa != -1; casa = b.veio[casa]) m[casa / 8][casa % 8] = '*';   // de trás para a frente
  std::println("\ncusto até o destino: {}", b.dist[fim]);
  for (auto& linha : m) std::println("{}", linha);
}
```

```bash
g++ -std=c++23 -Wall -Wextra caminho.cpp -o caminho && ./caminho
```

```text saída
  3  4  3  8 13 12 13 14
  2  #  2  7 12 11  # 13
  1  0  1  6 11 10 11 12
  2  #  2  7 12  9  # 11
  3  4  3  #  #  8  9 10
  4  5  4  5  6  7  8  9

custo até o destino: 11
...~~...
.#.~~.#.
.**~~**.
.#*~~*#.
..*##*..
..****..
```

Em linha reta seriam 5 passos, dois deles no tapete: 1 + 5 + 5 + 1 + 1 = **13**. A volta por baixo tem 11 passos no piso e custa **11**. O algoritmo preferiu a volta. Troque o 5 por 3 e ele atravessa o tapete.

## Por que confiar no resultado

A casa de menor número, quando sai da fila, está **definitivamente** resolvida. Qualquer outro jeito de chegar nela passaria por casas que já custam mais, e nenhum passo devolve custo. Essa garantia cai se houver custo **negativo**, um passo que "dá desconto". Nesse caso, Dijkstra pode errar.

A demonstração e a conta do tempo de execução estão em [Algoritmo de Dijkstra](/conceitos/algoritmo-de-dijkstra).

## Nem todo grafo é quadriculado

| Jogo | Pontos | Ligações |
| --- | --- | --- |
| Mapa de ladrilhos | Casas | Vizinhas |
| Jogo de estratégia | Cidades | Estradas, com a distância |
| Masmorra | Salas | Portas, e algumas pedem chave |
| [Planejamento GOAP](/conceitos/goap-planejamento-por-objetivos) | Mundos possíveis | Ações |

O laço é o mesmo nos quatro. Muda quem responde "quais são as vizinhas, e quanto custa ir".

## O custo é uma ferramenta de design

Custo não precisa ser tempo. Some 20 às casas vigiadas por uma torre, e os inimigos passam a desviar dela quando há outro caminho. Some um pouco às casas coladas na parede, e eles andam pelo meio do corredor.

> [!nao] Quando todos os passos custam igual
>
> Se não há tapete, a fila comum substitui a de prioridade e o algoritmo se chama [busca em largura](/conceitos/busca-em-largura). Faz o mesmo com menos trabalho.

> [!atencao] Espalhar para todo lado
>
> Dijkstra não sabe onde fica o destino. Para ir à sala ao lado, ele examina o mapa em volta inteiro. Se você procura **um** destino, pare ao retirá-lo da fila e use o [A*](/conceitos/busca-de-caminho-em-jogos), que tem noção de direção.
