> [!definicao]
>
> **Wave Function Collapse** (WFC) é um método que monta um mapa com **peças que precisam encaixar**. Cada casa começa com todas as possibilidades. Uma decisão em um lugar corta opções em volta, e o efeito se espalha até sobrar uma peça por casa. O nome foi emprestado da física, mas não há física nenhuma ali.

> [!analogia] O sudoku
>
> No sudoku, cada casinha vazia ainda pode ser vários números. Você procura a que tem **menos opções**. Escreve um 7, e na mesma hora risca o 7 de toda a linha, da coluna e do quadrado. Uma delas fica com um número só, e isso risca outras. De vez em quando uma casinha fica **sem nenhum número possível**: algum palpite lá atrás estava errado.

```animacao
sudoku-do-mapa-cpp
```

## As peças e os encaixes

Vamos montar uma rede de canos. Cada peça tem quatro lados, com ou sem cano. A regra: lados que se tocam devem ser **iguais**, cano com cano, vazio com vazio.

Com um [bit por lado](/conceitos/operadores-de-bits-e-flags-em-cpp), a peça inteira cabe em um número: cima 1, direita 2, baixo 4, esquerda 8. A curva `└` abre para cima e para a direita, então é 1 + 2 = 3.

As opções de cada casa também são bits: um para cada peça ainda possível.

```cpp wfc.cpp
#include <array>
#include <bit>
#include <optional>
#include <print>
#include <random>
#include <string>
#include <vector>

struct Peca { const char* desenho; int lados; int peso; };      // cima 1, direita 2, baixo 4, esquerda 8
constexpr std::array<Peca, 12> pecas{{{" ", 0, 14}, {"─", 10, 4}, {"│", 5, 4}, {"└", 3, 2}, {"┌", 6, 2}, {"┐", 12, 2},
                                      {"┘", 9, 2}, {"├", 7, 1}, {"┬", 14, 1}, {"┤", 13, 1}, {"┴", 11, 1}, {"┼", 15, 1}}};
constexpr unsigned todas = (1u << pecas.size()) - 1;

class Montagem {
  int L, A;
  std::mt19937& motor;
  std::vector<unsigned> opcoes;

  // Peças que aceitam, no lado d, alguma das opções do vizinho.
  static unsigned combinam(unsigned doVizinho, int d) {
    bool comCano = false, semCano = false;
    for (std::size_t p = 0; p < pecas.size(); ++p)
      if (doVizinho >> p & 1) (pecas[p].lados >> ((d + 2) % 4) & 1 ? comCano : semCano) = true;
    unsigned r = 0;
    for (std::size_t p = 0; p < pecas.size(); ++p)
      if (pecas[p].lados >> d & 1 ? comCano : semCano) r |= 1u << p;
    return r;
  }
  bool espalhar(int inicio) {                                   // false: alguém ficou sem opção
    std::vector<int> pilha{inicio};
    while (!pilha.empty()) {
      const int c = pilha.back();
      pilha.pop_back();
      static constexpr int dx[]{0, 1, 0, -1}, dy[]{-1, 0, 1, 0};
      for (int d = 0; d < 4; ++d) {
        const int x = c % L + dx[d], y = c / L + dy[d];
        if (x < 0 || y < 0 || x >= L || y >= A) continue;
        unsigned& v = opcoes[std::size_t(y * L + x)];
        const unsigned novo = v & combinam(opcoes[std::size_t(c)], (d + 2) % 4);
        if (novo == v) continue;                                // nada mudou ali
        if (novo == 0) return false;
        v = novo;
        pilha.push_back(y * L + x);                             // mudou: avisa os vizinhos dele
      }
    }
    return true;
  }
  unsigned sortear(unsigned op) {                               // uma das opções, conforme o peso
    int total = 0;
    for (std::size_t p = 0; p < pecas.size(); ++p) if (op >> p & 1) total += pecas[p].peso;
    int n = int(motor() % unsigned(total));
    for (std::size_t p = 0;; ++p) if (op >> p & 1 && (n -= pecas[p].peso) < 0) return 1u << p;
  }
 public:
  Montagem(int l, int a, std::mt19937& m, unsigned permitidas = todas)
      : L(l), A(a), motor(m), opcoes(std::size_t(l * a), permitidas) {}
  std::optional<std::vector<std::string>> montar() {
    for (int c = 0; c < L * A; ++c) {                           // decisão pronta: nenhum cano sai do mapa
      const int fora = (c < L ? 1 : 0) | (c % L == L - 1 ? 2 : 0) | (c >= L * (A - 1) ? 4 : 0) | (c % L == 0 ? 8 : 0);
      for (std::size_t p = 0; p < pecas.size(); ++p) if (pecas[p].lados & fora) opcoes[std::size_t(c)] &= ~(1u << p);
    }
    for (int c = 0; c < L * A; ++c) if (!espalhar(c)) return std::nullopt;
    for (;;) {
      int melhor = -1, menos = 99, empates = 0;                 // a casa com menos opções; empate no sorteio
      for (int c = 0; c < L * A; ++c)
        if (int n = std::popcount(opcoes[std::size_t(c)]); n > 1) {
          if (n < menos) menos = n, melhor = c, empates = 1;
          else if (n == menos && motor() % unsigned(++empates) == 0) melhor = c;
        }
      if (melhor < 0) break;                                    // todas decididas
      opcoes[std::size_t(melhor)] = sortear(opcoes[std::size_t(melhor)]);
      if (!espalhar(melhor)) return std::nullopt;
    }
    std::vector<std::string> r(static_cast<std::size_t>(A));
    for (int c = 0; c < L * A; ++c) r[std::size_t(c / L)] += pecas[std::size_t(std::countr_zero(opcoes[std::size_t(c)]))].desenho;
    return r;
  }
};

int main() {
  std::mt19937 motor(2027);
  std::optional<std::vector<std::string>> mapa;
  while (!mapa) mapa = Montagem(64, 12, motor).montar();        // travou? outra vez
  for (const auto& l : *mapa) std::println("{}", l);

  const unsigned retasECurvas = 0b1111110;                      // só as peças 1 a 6
  for (auto [l, a] : {std::pair(16, 6), std::pair(64, 12), std::pair(64, 64)}) {
    int travou = 0;
    for (int i = 0; i < 100; ++i) travou += !Montagem(l, a, motor, retasECurvas).montar();
    std::println("só retas e curvas, {}x{}: travou em {} de 100", l, a, travou);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra wfc.cpp -o wfc && ./wfc
```

```text saída
               ┌─┐                  ┌──┬┐                  ┌─┬─┐
 ┌─┬─┬──┬───┬─┐│ │    ┌┐ ┌┐      ┌┬┬┘  ││  ┌──┐            │ │ │
 ├─┘ │  └──┐└─┴┴┐└──┐┌┘└─┴┘    ┌┐││├─┬─┼┴─┐│  │            │ │ │
 └┐  │   ┌─┤    ├┐  ├┴─┬┐   ┌┬┬┤│└┴┤ │ │  │├┬─┘            │ └┬┘
  │┌┬┤  ┌┼─┘  ┌─┤└──┼┬┐││   └┘└┘│  └─┘ └─┐├┘│ ┌────┬──┐    │  │ 
  ││└┼┐ └┤  ┌┐└─┤┌──┘│└┴┼─┐     └─┐┌─┐ ┌┬┘│┌┼─┘   ┌┼┬┐│    │  │ 
  ││ ││ ┌┘  │└──┘└┐ ┌┤ ┌┼─┘       ││ │┌┴┘ ││└─┐   ││└┼┘ ┌┐┌┘┌─┘ 
  ││ ││ └───┼──┬──┼┐││┌┴┤    ┌───┐└┼─┼┘  ┌┼┘┌─┴───┴┴┐│  │└┴┬┼─┐ 
  └┼─┼┤┌────┤┌─┘  ├┴┴┤│┌┘    ├┬┐ └─┘ │   │├┐│       │├──┘┌┐│└┐│ 
 ┌─┘ ├┤│    ││    │  └┴┘    ┌┴┘│     │ ┌─┤├┼┤       └┤┌┐ │└┘ └┤ 
┌┘   │││    └┤┌┬──┘      ┌──┴┐ │┌────┴┐└─┴┼┴┤        │└┤ └────┘ 
└────┘└┘     └┴┘         └───┘ └┴─────┘   └─┘        └─┘        
só retas e curvas, 16x6: travou em 3 de 100
só retas e curvas, 64x12: travou em 18 de 100
só retas e curvas, 64x64: travou em 20 de 100
```

Siga qualquer cano: ele nunca termina no ar e nunca sai do mapa. Ninguém conferiu o desenho pronto. O encaixe foi garantido em cada escolha.

## Quando trava

As últimas linhas contam outra história. Com **menos peças**, sem a casa vazia e sem os cruzamentos, às vezes sobra uma casa que pediria algo inexistente, como "cano só para cima". E o risco cresce com o tamanho do mapa. Aí há três saídas:

| Saída | Como | Serve quando |
| --- | --- | --- |
| **Recomeçar** | Joga tudo fora e tenta com outros números | Mapas pequenos. É o do exemplo |
| **Voltar atrás** | Guarda o estado antes de cada escolha e desfaz as últimas | Mapas grandes |
| **Dar mais peças** | Acrescenta a que faltava, como uma ponta fechada | Dá para desenhar mais uma |

Em mapas enormes, gere por blocos, com uma borda em comum: se um travar, refaça só ele. E ponha um limite de tentativas em todo laço que recomeça. O do exemplo não tem, porque o conjunto completo não travou nenhuma vez nos testes deste artigo. Em um jogo, tenha o limite mesmo assim.

## De onde vêm as regras

- **À mão**, como aqui: cada lado recebe uma etiqueta, e lados de etiqueta igual combinam. Com "grama", "areia" e "água" já se monta uma costa.
- **De um exemplo:** o programa lê um desenho pequeno, feito por um artista, e anota quem apareceu ao lado de quem. Foi o que tornou famoso o trabalho de Maxim Gumin, publicado em 2016 com código aberto.

O peso de cada peça controla o clima do mapa. Aumente o do vazio e a rede fica rala.

## Prender antes de começar

O ponto forte do método é aceitar **decisões prontas**. O exemplo já fez isso ao proibir canos saindo pela borda. Dá para fixar mais: a porta aqui, a praça no centro, água em toda a volta. Espalhe o efeito, e o resto se ajeita em volta. Um editor de fases pode funcionar assim: o artista pinta três pontos, e o programa completa.

## O que ele não sabe

| Ele garante | Ele não garante |
| --- | --- |
| Cada peça combina com as vizinhas | Que dá para ir da entrada à saída |
| As proporções parecem com o exemplo | Que há uma só chave, ou um chefe |
| Variedade local | Interesse: longe, tudo se parece |

Para o que é global, use outra técnica antes ou depois. Gere o percurso com um [grafo de salas](/conceitos/geracao-de-masmorras-em-jogos), fixe esse caminho e deixe o WFC vestir o resto. No fim, [confira se há solução](/conceitos/garantir-que-a-fase-tem-solucao).

> [!atencao] Regra demais
>
> Com cinquenta peças e encaixes rígidos, tudo trava, e é difícil achar a culpada. Comece com cinco, veja funcionando e acrescente uma por vez. Registre em que peça e em que casa a montagem falhou: a mais repetida mostra o que falta.
