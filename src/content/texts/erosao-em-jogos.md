> [!definicao]
>
> **Erosão** é a imitação do desgaste causado pela água e pela gravidade. Um terreno feito só de ruído tem colinas iguais para todos os lados. Depois da erosão aparecem **sulcos**, cristas e vales com fundo liso, porque a terra foi arrastada de cima para baixo.

> [!analogia] O castelo de areia depois da chuva
>
> Um castelo recém-feito tem paredes lisas. Vem uma chuva fina. Cada gota escorre pelo caminho mais inclinado, **leva uns grãos** e os deixa onde o chão fica plano. A segunda gota encontra o risquinho da primeira e desce por ele. Meia hora depois há **canaletas** nas paredes e um leque de areia em volta. Nenhuma gota sabia o desenho.

```animacao
castelo-depois-da-chuva-cpp
```

## A vida de uma gota

1. Cai em um lugar sorteado, com um pouco de água e sem terra.
2. Olha a inclinação e desce. Um tanto de **inércia** faz a curva ser suave.
3. Calcula quanta terra **consegue** carregar: mais, se está rápida e descendo.
4. Carrega menos do que pode? **Cava**. Carrega demais, ou o chão sobe? **Larga**.
5. Evapora um pouco. Depois de uns 40 passos, acaba.

```cpp erosao.h
#pragma once
#include <algorithm>
#include <cmath>
#include <random>
#include <vector>

struct Mapa {
  int lado;
  std::vector<float> h;
  explicit Mapa(int l) : lado(l), h(std::size_t(l * l)) {}
  float& em(int x, int y) { return h[std::size_t(y * lado + x)]; }
};

struct Canto { int x, y; float u, v; };                      // o quadrado e a posição dentro dele

inline float altura(Mapa& m, Canto c) {
  return (m.em(c.x, c.y) * (1 - c.u) + m.em(c.x + 1, c.y) * c.u) * (1 - c.v) +
         (m.em(c.x, c.y + 1) * (1 - c.u) + m.em(c.x + 1, c.y + 1) * c.u) * c.v;
}
inline void somar(Mapa& m, Canto c, float quanto) {          // divide entre os quatro pontos em volta
  m.em(c.x, c.y) += quanto * (1 - c.u) * (1 - c.v);
  m.em(c.x + 1, c.y) += quanto * c.u * (1 - c.v);
  m.em(c.x, c.y + 1) += quanto * (1 - c.u) * c.v;
  m.em(c.x + 1, c.y + 1) += quanto * c.u * c.v;
}

inline void chover(Mapa& m, int gotas, unsigned semente) {
  std::mt19937 motor(semente);
  auto sorteio = [&] { return float(motor() % 100000) / 100000 * float(m.lado - 2); };
  auto canto = [](float x, float y) { int i = int(x), j = int(y); return Canto{i, j, x - float(i), y - float(j)}; };
  const float inercia = 0.1f, capacidade = 6, cavar = 0.3f, largar = 0.3f, evapora = 0.02f;

  for (int g = 0; g < gotas; ++g) {
    float x = sorteio(), y = sorteio(), dx = 0, dy = 0, rapidez = 1, agua = 1, terra = 0;
    for (int passo = 0; passo < 40; ++passo) {
      const Canto c = canto(x, y);
      const float a = m.em(c.x, c.y), b = m.em(c.x + 1, c.y), d = m.em(c.x, c.y + 1), e = m.em(c.x + 1, c.y + 1);
      const float gx = (b - a) * (1 - c.v) + (e - d) * c.v, gy = (d - a) * (1 - c.u) + (e - b) * c.u;
      dx = dx * inercia - gx * (1 - inercia);
      dy = dy * inercia - gy * (1 - inercia);
      const float t = std::hypot(dx, dy);
      if (t < 1e-6f) break;                                  // chão plano: a gota para
      dx /= t, dy /= t;
      const float antes = altura(m, c), nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= float(m.lado - 2) || ny >= float(m.lado - 2)) break;
      const float desnivel = altura(m, canto(nx, ny)) - antes;            // negativo: desceu
      const float cabe = std::max(-desnivel, 0.01f) * rapidez * agua * capacidade;
      if (desnivel > 0 || terra > cabe) {
        const float solta = desnivel > 0 ? std::min(desnivel, terra) : (terra - cabe) * largar;
        somar(m, c, solta);
        terra -= solta;
      } else {
        const float tira = std::min((cabe - terra) * cavar, -desnivel);   // nunca cava mais que a descida
        somar(m, c, -tira);
        terra += tira;
      }
      rapidez = std::sqrt(std::max(0.0f, rapidez * rapidez - desnivel * 4));
      agua *= 1 - evapora;
      x = nx, y = ny;
    }
    if (terra > 0) somar(m, canto(x, y), terra);             // acabou: deixa ali o que trazia
  }
}
```

O limite `-desnivel` é importante. Uma gota que cave mais do que desceu faz um buraco atrás de si, e o terreno se enche de espetos.

## Onde cavou e onde encheu

O terreno tem 200 por 200 pontos, e caem 20 mil gotas. Cada letra do mapa resume um pedacinho: `v` foi cavado, `#` foi aterrado, e o ponto mudou pouco. O programa também conta os **sulcos**: pontos mais baixos que os dois vizinhos de lados opostos.

```cpp chuva.cpp
#include <numeric>
#include <print>
#include <string>
#include "erosao.h"
#include "fbm.h"

int sulcos(Mapa& m) {
  int n = 0;
  for (int y = 1; y < m.lado - 1; ++y)
    for (int x = 1; x < m.lado - 1; ++x) {
      const float a = m.em(x, y);
      n += (a < m.em(x - 1, y) && a < m.em(x + 1, y)) || (a < m.em(x, y - 1) && a < m.em(x, y + 1));
    }
  return n;
}

int main() {
  Mapa m(200);
  Perlin ruido(8);
  for (int y = 0; y < m.lado; ++y)
    for (int x = 0; x < m.lado; ++x)
      m.em(x, y) = 40 + 60 * fbm(ruido, float(x) * 0.015f, float(y) * 0.015f, {.quantas = 3, .persistencia = 0.3f});
  Mapa original = m;
  chover(m, 20'000, 1);

  for (int j = 0; j < 22; ++j) {
    std::string linha;
    for (int i = 0; i < 66; ++i) {
      float mudou = 0;
      for (int y = j * 9; y < j * 9 + 9; ++y)
        for (int x = i * 3; x < i * 3 + 3; ++x) mudou += (m.em(x, y) - original.em(x, y)) / 27;
      linha += mudou < -1 ? 'v' : mudou > 1 ? '#' : mudou < -0.3f ? '.' : ' ';
    }
    std::println("{}", linha);
  }
  auto soma = [](const Mapa& a) { return std::accumulate(a.h.begin(), a.h.end(), 0.0); };
  std::println("terra total: antes {:.0f}, depois {:.0f}", soma(original), soma(m));
  std::println("sulcos: antes {}, depois {}", sulcos(original), sulcos(m));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra chuva.cpp -o chuva && ./chuva
```

```text saída
..##### .vvvvvv.vvvv . ########## .vvv..v.vvv.  ##      # ########
. ####### .vvv.... ############### .....vv.###########  vvvvvvvvvv
. ####### vvvv..vv..     .vvv....vvv.   ..  ########### vvvvvvvvvv
vv ##   ..vvv..v.v.vvvvvv..vvv....  .vvvv.v.. # .v. ####  .vvvv. .
.v. ##  vvvv.v..v.... ..   .vvvvvv.. ...v....vvvvvvv.....vvvvv.vv.
vvv.    .v...vvvv.vv. .vvvvvvv.   vv.vvvvvv.vvvvvv.......vv..vvvvv
.vvv          .v......vvv...  ##### .  ###    .vvvv...   ....vv.  
vv.  .....vvvvvvv.vv.vvvv.  #################### .vvvvv..vvvvv. ##
.  #        .   #  .    .. #######################...vvvvvvvv ####
. ###################### v.. ###     .     ######  .. ..vvv.######
 ##########   ##  ..   .vv.v   vvv. ..vvv.vvvvvvvvvvv.vv.  #######
########   . .vvvvvvvvvvv...v.vv....     ..vv......vvvvvv  #######
  #######     .vvvvv..v..   ......vv..  ...vv..vv......vv.  . ####
vv ########   ..vvvvvv.vvv.......vvvvvvvvvvvvvv.......vvvvvvvvvv  
vv. #######  vvvv...vv...vvvvvvvvvv.  ##   ....  ..vvvvvvvvvvvvv #
vvvv.      .vv..vvvv  ## .vvv.vvvv ####   . ...  #   vvvvv..vvvv #
vvvvvvvvvvvv...v. ##########  .  #### # ...v. # ##### vvvv.vvvv. #
..v.vvvvvvvvvv #######################  .v.v ##########vvvv...  ##
.vvv.....v.v.. ##### ###  #################   ######### vvvv.v... 
vvv.    .....v....v.   #vv.....v.  ####### ..      # vvvvv ...  ##
.vv ### vv..vvvvvvvvvvvvvvv...vvvv ##### #  .v.vvvvvvvvvv..   ####
  ####### .vv.. ..vvv.v.v.###   .. ### .vv.vvvvvvvvvvvvvvvvvvvv. #
terra total: antes 1559544, depois 1559544
sulcos: antes 1468, depois 15352
```

As encostas foram cavadas, e a terra delas encheu as baixadas, que ficaram planas e largas. Os sulcos passaram de uns 1.500 para mais de 15 mil: a superfície lisa do ruído virou encosta riscada pela água.

A terra total não mudou, e esse é um bom **teste**. Se ela crescer ou sumir, há um defeito na conta.

## A erosão do barranco

A outra erosão é a **térmica**: pedras soltas rolam quando a encosta é inclinada demais. Para cada ponto, compare com os vizinhos. Se a diferença passar do limite, mova metade do excesso para baixo:

```cpp
const float excesso = m.em(x, y) - m.em(vx, vy) - limite;     // limite: a inclinação que a terra aguenta
if (excesso > 0) { m.em(x, y) -= excesso / 2; m.em(vx, vy) += excesso / 2; }
```

Repita algumas dezenas de vezes. Os penhascos ganham um monte de pedras no pé. Use limites diferentes para areia e para rocha.

## Os botões

| Número | Se aumentar |
| --- | --- |
| Gotas | Mais marcas. Comece com uma ou duas por ponto do mapa |
| Inércia | Curvas mais abertas, menos canaletas |
| Capacidade | Sulcos mais fundos |
| Evaporação | Gotas de vida curta: só o alto é marcado |
| Passos | Os sulcos chegam mais longe no vale |

Cavar em um **raio** de três ou quatro pontos, e não só nos quatro vizinhos, deixa os sulcos largos e naturais. É a primeira melhoria a fazer.

> [!nao] Erosão e mundo sem fim
>
> Uma gota atravessa vários pontos e pode cruzar a divisa de um [pedaço](/conceitos/carregar-o-mundo-em-pedacos-streaming). Se cada pedaço chove sozinho, a divisa fica marcada. Gere cada um com uma **borda sobrando**, chova em tudo e recorte o meio. Ou aplique a erosão só em mapas de tamanho fixo.

> [!atencao] Um resultado por máquina
>
> Cada gota muda o chão da próxima. Uma diferença mínima no `float` se espalha, e dois computadores podem acabar com vales diferentes. Se todos precisam do mesmo mapa, gere uma vez e **distribua o resultado**, em vez da semente.
