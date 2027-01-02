> [!definicao]
>
> Um **mapa de influência** é uma grade colocada sobre a fase, com um número em cada casa. O número diz **quanto** de alguma coisa chega até ali: perigo, força do time, interesse. Em vez de analisar cada inimigo, a IA lê o mapa.

> [!analogia] O cheiro de bolo pela casa
>
> O bolo saiu do forno. Na cozinha o cheiro é forte, no corredor é médio, no quarto quase não chega. Quem está no quarto, de olhos fechados, acha a cozinha andando para onde o cheiro **aumenta**. Se alguém abre um pote de tinta na sala, são dois cheiros misturados, e dá para dizer, em cada canto, **qual dos dois ganha**.

```animacao
cheiro-de-bolo-cpp
```

## Espalhar e somar

Cada unidade deixa um valor na casa em que está. Nas outras, o valor cai com a distância. Com força 9 e queda de 2 por casa, a quatro casas sobra 9 − 8 = **1**, e a cinco não sobra nada.

Os aspiradores somam, o time do Faísca subtrai. Cada casa termina com um saldo:

```cpp influencia.h
#pragma once
#include <cmath>
#include <span>
#include <vector>

struct Unidade { int l, c; float forca; };            // força negativa: do outro time

class Influencia {
 public:
  Influencia(int linhas, int colunas) : L(linhas), C(colunas), v_(linhas * colunas) {}

  void espalhar(std::span<const Unidade> unidades, float queda) {
    for (const Unidade& u : unidades)
      for (int l = 0; l < L; ++l)
        for (int c = 0; c < C; ++c) {
          float resta = std::abs(u.forca) - queda * std::hypot(float(l - u.l), float(c - u.c));
          if (resta > 0) em(l, c) += std::copysign(resta, u.forca);
        }
  }
  float& em(int l, int c) { return v_[l * C + c]; }
  float em(int l, int c) const { return v_[l * C + c]; }
  const int L, C;

 private:
  std::vector<float> v_;
};
```

```cpp main.cpp
#include <print>
#include "influencia.h"

int main() {
  const Unidade unidades[]{{2, 4, 9}, {5, 6, 9}, {1, 17, -9}, {6, 20, -9}, {4, 15, -5}};
  Influencia mapa(8, 24);
  mapa.espalhar(unidades, 1.5f);

  for (int l = 0; l < mapa.L; ++l) {
    for (int c = 0; c < mapa.C; ++c) {
      float v = mapa.em(l, c);
      // maiúscula: aspiradores. minúscula: time do Faísca. ponto: terra de ninguém
      std::print("{}", v > 6 ? 'A' : v > 2 ? 'B' : v > 0.3f ? 'C' : v < -6 ? 'a' : v < -2 ? 'b' : v < -0.3f ? 'c' : '.');
    }
    std::println("");
  }

  // Onde instalar a tomada do Faísca: o lugar mais protegido.
  int ml = 0, mc = 0;
  for (int l = 0; l < mapa.L; ++l)
    for (int c = 0; c < mapa.C; ++c)
      if (mapa.em(l, c) < mapa.em(ml, mc)) ml = l, mc = c;
  std::println("lugar mais seguro para o Faísca: linha {}, coluna {} ({:.1f})", ml, mc, mapa.em(ml, mc));
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
BBBBAAABBC..cbbbaaabbbc.
BBAAAAAABBC.cbbaaaaabbb.
BBAAAAAAABC.cbbaaaaaabbc
BBAAAAAAABBCcbaaaaaaaabb
BBAAAAAAABBCcbaaaaaaaabb
CBAAAAAAABBC.bbaaaaaaabb
CBBAAAAAABBC.ccbbaaaaabb
.CBBAAABBBBC...cbbbaaabb
lugar mais seguro para o Faísca: linha 3, coluna 17 (-10.3)
```

Você enxerga os dois territórios e a faixa vazia entre eles sem conhecer a posição de ninguém. O lugar mais seguro não é embaixo da unidade mais forte, e sim onde a proteção de várias se **soma**.

## O que perguntar ao mapa

| Pergunta da IA | Resposta no mapa |
| --- | --- |
| Onde é seguro recuar? | Casa com maior saldo do meu time |
| Onde está a frente de batalha? | Saldo perto de zero, com muita força dos dois lados |
| Onde o inimigo está fraco? | Pouca força dele, perto de algo que eu quero |
| Por onde passar sem ser visto? | Some o perigo ao custo do [A*](/conceitos/busca-de-caminho-em-jogos) |

A última é a mais útil no dia a dia: o caminho contorna a zona de tiro sem nenhuma regra nova.

## Combinar camadas

Use um mapa para cada assunto: perigo, baterias, distância até a base. Depois some com pesos:

**nota = 2 × baterias − 3 × perigo − 0,5 × distância**

A melhor casa é a de maior nota. Mudar a personalidade é mudar os pesos. Um aspirador medroso tem peso 6 no perigo, e um guloso tem 5 nas baterias. É a [Utility AI](/conceitos/utility-ai-em-jogos) aplicada a lugares.

## Parede não deixa passar cheiro

A conta acima usa a distância em linha reta, e o perigo atravessa paredes. Se isso incomoda, espalhe como em [Dijkstra](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo), de casa em casa, e o valor contorna os obstáculos.

Há um segundo jeito, por **passes**: a cada atualização, cada casa fica com uma mistura do seu valor e do maior valor das vizinhas, um pouco menor. O cheiro se espalha ao longo do tempo e demora a sumir, o que dá à IA uma **memória**: "há pouco havia gente ali".

## Quanto custa

Com casas de dois metros, um mapa de 200 por 200 metros tem 10.000 números. Recalcular algumas vezes por segundo não pesa. Três economias, se precisar: casas maiores, só a área em volta de cada unidade, e um mapa por quadro em rodízio.

> [!nao] Mostre em cores
>
> Desenhar o mapa sobre a fase, azul de um lado e vermelho do outro, ajuda a entender em segundos por que a IA recuou. Veja [Depurar a IA com desenho na tela](/conceitos/depurar-a-ia-com-desenho-na-tela).

> [!atencao] Influência do que não foi visto
>
> Se o mapa da IA inclui unidades que ela nunca viu, ela está trapaceando. Espalhe apenas as posições **conhecidas**, com a força diminuindo conforme a informação envelhece.
