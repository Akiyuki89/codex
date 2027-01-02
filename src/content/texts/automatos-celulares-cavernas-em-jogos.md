> [!definicao]
>
> Um **autômato celular** é uma grade em que cada casa muda de estado seguindo **uma regra sobre os vizinhos**, todas ao mesmo tempo. Para cavernas, a regra é: "se a maioria em volta é pedra, viro pedra; senão, viro chão". Repetida algumas vezes, ela junta os grãos soltos em paredes.

> [!analogia] O boné da turma
>
> No primeiro dia, metade da turma vem de boné, ao acaso. Cada aluno olha **quem senta em volta**. Se a maioria usa, no dia seguinte ele vem de boné. Se não, deixa em casa. Ninguém combinou nada com a escola inteira. Mas em uma semana há um **canto** da sala todo de boné e outro todo sem, com uma divisa torta entre eles.

```animacao
bone-da-turma-cpp
```

## A regra dos cinco

Com a própria casa incluída, são nove. Cinco ou mais pedras formam a maioria. Fora do mapa tudo conta como pedra, e assim a borda se fecha sozinha:

```cpp caverna.h
#pragma once
#include <cstddef>
#include <random>
#include <string>
#include <utility>
#include <vector>

using Mapa = std::vector<std::string>;                       // '#' pedra, ' ' chão

inline bool pedra(const Mapa& m, int x, int y) {
  return y < 0 || x < 0 || y >= int(m.size()) || x >= int(m[0].size()) || m[std::size_t(y)][std::size_t(x)] == '#';
}
inline Mapa sortear(int largura, int altura, int porCento, unsigned semente) {
  std::mt19937 motor(semente);
  Mapa m(std::size_t(altura), std::string(std::size_t(largura), ' '));
  for (auto& linha : m) for (char& c : linha) if (int(motor() % 100) < porCento) c = '#';
  return m;
}
inline Mapa passo(const Mapa& antes) {
  Mapa depois = antes;                                       // lê de um, escreve no outro
  for (int y = 0; y < int(antes.size()); ++y)
    for (int x = 0; x < int(antes[0].size()); ++x) {
      int n = 0;
      for (int dy = -1; dy <= 1; ++dy) for (int dx = -1; dx <= 1; ++dx) n += pedra(antes, x + dx, y + dy);
      depois[std::size_t(y)][std::size_t(x)] = n >= 5 ? '#' : ' ';
    }
  return depois;
}
// Mede cada região de chão e enche de pedra todas, menos a maior. Devolve quantas fechou.
inline int manterMaior(Mapa& m) {
  std::vector<std::vector<std::pair<int, int>>> regioes;
  Mapa visto = m;
  for (int y = 0; y < int(m.size()); ++y)
    for (int x = 0; x < int(m[0].size()); ++x) {
      if (pedra(visto, x, y)) continue;
      std::vector<std::pair<int, int>> r{{x, y}};
      visto[std::size_t(y)][std::size_t(x)] = '#';
      for (std::size_t k = 0; k < r.size(); ++k)
        for (auto [dx, dy] : {std::pair(1, 0), std::pair(-1, 0), std::pair(0, 1), std::pair(0, -1)}) {
          const int vx = r[k].first + dx, vy = r[k].second + dy;
          if (pedra(visto, vx, vy)) continue;
          visto[std::size_t(vy)][std::size_t(vx)] = '#';
          r.push_back({vx, vy});
        }
      regioes.push_back(std::move(r));
    }
  std::size_t maior = 0;
  for (std::size_t i = 1; i < regioes.size(); ++i) if (regioes[i].size() > regioes[maior].size()) maior = i;
  for (std::size_t i = 0; i < regioes.size(); ++i)
    if (i != maior) for (auto [x, y] : regioes[i]) m[std::size_t(y)][std::size_t(x)] = '#';
  return regioes.empty() ? 0 : int(regioes.size()) - 1;
}
```

O mapa novo é escrito em uma cópia. Se a mudança fosse feita no próprio mapa, uma casa já olharia vizinhos do dia seguinte, e a caverna ficaria puxada para um lado. É o [double buffer](/conceitos/double-buffer-ler-um-escrever-no-outro-em-cpp).

## De chuvisco a caverna

```cpp cavar.cpp
#include <algorithm>
#include <print>
#include "caverna.h"

int chao(const Mapa& m) {
  int n = 0;
  for (const auto& l : m) n += int(std::ranges::count(l, ' '));
  return n;
}
void mostrar(const char* titulo, const Mapa& m) {
  std::println("{}", titulo);
  for (const auto& l : m) std::println("{}", l);
}

int main() {
  Mapa m = sortear(70, 15, 45, 9);
  mostrar("sorteado, 45% de pedra", m);
  m = passo(m);
  mostrar("1 repetição", m);
  for (int i = 0; i < 4; ++i) m = passo(m);
  const int antes = chao(m), fechadas = manterMaior(m);
  mostrar("5 repetições, só a maior região", m);
  std::println("regiões fechadas: {}; chão: {} de {}", fechadas, chao(m), antes);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra cavar.cpp -o cavar && ./cavar
```

```text saída
sorteado, 45% de pedra
    #    # #  ##      # # #   # ##     #   #      #######  #     #    
## ### #    #  # #  ### #   # ###    ##  ###     ##  ####   #  ###   #
###   # ##     #   #  # # #          # ##     ####    # #    ##  #  ##
# #    #     ## ## #  ###  # #    ##  ###   # # ## ##  ####   # #  ## 
##       ###    #    ###   #  #   ###  ######    # #    ## #  ###  ###
#  ##    # ###  ### #    #####  ## #  ## #  #  # #  #  #### # ###    #
   #   ### # ###    ## #   ## #  # #    # # #### ####  ### ## ## #### 
# ## # ## ## ## ##  ### ### #######  ##  ##     # ####  # ## #   ###  
  ######  #  ##    ##  ##    ####### # ##  # # #   ##  ##  ###       #
  # #  #    #      ##### ##  ## ##   ##  ###    # ###   #  ## #     ##
#  # ####     ###     # # # # # #   ##  ##     #   # # ###   ## ##    
   # # ## #####  ##     # ## #   ###### # ## #      #  #  ## #   #  # 
  ##  ## #### ##    ##   # #  ##  #        ####   #          # ## # # 
  ###  #  ####        #     #### #### # ##  ###   # ## #      #   ##  
 # # #  #    ####     # ##    ## # #    ## # ##  ####  ## ### #  ##   
1 repetição
####### # #######   ###### # #####   ########    ######### ##  ####  #
##                   # # #     #      #          ##  ####       #    #
###             #    ###              ###      ####   ####     ##   ##
##                    ##           #  ####     ####    ###    ##   ###
##        # #   ##    ##  ###     ##  #### #    # #    ####   ###   ##
#       #####        ##   ####    ##   #######  # ##   ##### ####  ###
#  ##   ##########  ##   ##########      #      #####  ############# #
  ### ##### ####    #####   #######      #    #   ###  #######    ## #
  ######     #     #######   ######  ##  ##       ###      ###       #
   #####            ######   #####  ### ###        ##  ##   ##       #
    # ###    #         # ### #   #  ###  ##        ##   #   ##       #
    # ##########         ###       ###      #                 # ##   #
  ### #########             ###  #####     ####                    # #
  ###     ######             #### ##        ###   ##             ###  
#################    #####  ########## ######### ############### ### #
5 repetições, só a maior região
#################   ##############   ########  #######################
###                  ####             #####     ######################
##                    ##              ####      ####  ################
##                    ##              ####      ###    ###############
##                    ##   ##         #####     ###    ###############
#        #####       ###  ####   #     ####      ###   ###############
#      ########     ##### #########     ##       ####  ###############
   ###########      ######  #######              ####   #######    ###
   #######          ######   ######               ##       ###      ##
   #######           ######   ####  ##                               #
   #######              ##         ###                               #
#  ############                   ####                               #
################             ##  #####      ##                      ##
################            ###########    ####   ##             #####
#################    #################################################
regiões fechadas: 2; chão: 545 de 565
```

Ninguém desenhou os salões nem os estreitos. Eles apareceram de uma regra que só enxerga uma casa de distância.

## Os bolsões

A regra não sabe se a caverna está ligada. Quase sempre sobram bolsões fechados. Para achá-los, a função `manterMaior` faz um **preenchimento**: sai de um ponto de chão e se espalha pelos vizinhos, como tinta. O que foi alcançado é uma região.

| O que fazer com os bolsões | Quando |
| --- | --- |
| Encher de pedra | Se a região maior já tem bom tamanho |
| Ligar com um túnel | Se ela ficou pequena: cave entre os dois pontos mais próximos |
| Deixar fechado | Como segredo, com uma parede que pode ser quebrada |
| Descartar o mapa | Se a maior região não chegar a, digamos, 40% da área |

## Os botões

| Ajuste | Efeito |
| --- | --- |
| 40% de pedra no início | Um salão enorme com colunas |
| 45% | Salas e passagens |
| 50% | Muitos bolsões pequenos |
| Menos repetições | Contorno áspero, pedrinhas soltas |
| Exigir 6 no lugar de 5 | Cavernas mais abertas |

Mude de 1 em 1 por cento. Poucos pontos separam um campo aberto de uma parede maciça.

## Além das cavernas

A mesma máquina, com outras regras, faz muita coisa em jogos:

- **fogo** que passa para a casa vizinha se ela tem mato, e vira cinza;
- **água e areia** em que cada grão desce se o lugar de baixo está livre;
- **vegetação** que avança onde há terra úmida;
- o **Jogo da Vida**, de John Conway, o mais famoso deles.

Nesses casos ela roda **durante** a partida. Atualize só as casas perto de alguma mudança, e não o mapa inteiro.

> [!nao] Em pedaços
>
> Cinco repetições fazem uma casa depender de outras a até cinco de distância. Para gerar um [pedaço](/conceitos/carregar-o-mundo-em-pedacos-streaming) que combine com o vizinho, calcule com **cinco casas a mais** em cada lado, sorteadas pelo endereço, e recorte. O descarte de bolsões enxerga só aquele pedaço, e pode fechar uma passagem que continuava no vizinho.

> [!atencao] Passagem de uma casa
>
> O gerador adora estreitos de uma casa só. Se o herói ou o chefe da fase ocupa duas, ele entala. Verifique com o tamanho de quem vai andar: trate como pedra todo chão colado na parede e veja se ainda há caminho.
