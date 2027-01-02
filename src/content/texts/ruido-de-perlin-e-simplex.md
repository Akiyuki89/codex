> [!definicao]
>
> **Ruído**, na geração procedural, é uma função que recebe um lugar e devolve um número **com cara de acaso, mas sem saltos**: pontos próximos recebem valores próximos. O de **Perlin**, criado por Ken Perlin nos anos 1980, é o mais conhecido. O **Simplex** é uma versão posterior do mesmo autor.

> [!analogia] O lençol sobre as ripas
>
> Seu Tião espeta estacas no quintal, em quadrado, e prega em cada uma uma **ripa inclinada** para um lado qualquer. Depois estende um lençol encostado nas ripas. Perto de cada estaca, o pano segue a inclinação dela. No meio do caminho, passa **suave** de uma para a outra. As inclinações foram sorteadas, e mesmo assim o pano não tem nenhum degrau.

```animacao
lencol-sobre-as-ripas-cpp
```

## Como a conta funciona

Divida o plano em quadrados. Para um ponto qualquer:

1. ache os **quatro cantos** do quadrado em que ele está;
2. cada canto tem uma **direção** sorteada, sempre a mesma para aquele canto;
3. para cada canto, faça o [produto escalar](/conceitos/produto-escalar-e-produto-vetorial) da direção com o caminho do canto até o ponto: é a altura da ripa ali;
4. **misture** as quatro alturas, dando mais peso ao canto mais próximo.

O peso não é reto. Ele passa por uma curva que começa e termina devagar, 6t⁵ − 15t⁴ + 10t³. Sem ela, as divisas dos quadrados apareceriam como vincos.

```cpp ruido.h
#pragma once
#include <cmath>
#include <cstdint>

class Perlin {
  std::uint32_t semente;
  std::uint32_t embaralhar(int x, int y) const {
    std::uint32_t h = std::uint32_t(x) * 374761393u + std::uint32_t(y) * 668265263u + semente * 2246822519u;
    h = (h ^ (h >> 13)) * 1274126177u;
    return h ^ (h >> 16);
  }
  // Altura da ripa do canto (cx, cy) em um ponto a (dx, dy) dele
  float ripa(int cx, int cy, float dx, float dy) const {
    static constexpr float d = 0.70710678f;
    static constexpr float direcoes[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {d, d}, {-d, d}, {d, -d}, {-d, -d}};
    const auto& g = direcoes[embaralhar(cx, cy) & 7];
    return g[0] * dx + g[1] * dy;
  }
  static float curva(float t) { return t * t * t * (t * (t * 6 - 15) + 10); }
  static float misturar(float a, float b, float t) { return a + (b - a) * t; }
 public:
  explicit Perlin(std::uint32_t s = 0) : semente(s) {}
  float em(float x, float y) const {                     // perto de -0,7 a 0,7
    const int cx = int(std::floor(x)), cy = int(std::floor(y));
    const float dx = x - float(cx), dy = y - float(cy);
    const float u = curva(dx), v = curva(dy);
    const float cima = misturar(ripa(cx, cy, dx, dy), ripa(cx + 1, cy, dx - 1, dy), u);
    const float baixo = misturar(ripa(cx, cy + 1, dx, dy - 1), ripa(cx + 1, cy + 1, dx - 1, dy - 1), u);
    return misturar(cima, baixo, v);
  }
};
```

O `std::floor` importa: `int(-0.3)` dá 0, e não -1, e o mundo ficaria espelhado em torno do zero.

## Chuvisco contra colinas

À esquerda, sorteio puro. À direita, o ruído. Quanto mais cheia a letra, maior o valor:

```cpp comparar.cpp
#include <algorithm>
#include <print>
#include <random>
#include <string>
#include "ruido.h"

char letra(float v) { return " .:-=+*#%@"[std::clamp(int(v * 10), 0, 9)]; }        // v de 0 a 1

int main() {
  std::mt19937 motor(7);
  Perlin ruido(2027);
  const float escala = 0.09f;                                // quadrados de 11 letras
  float menor = 1, maior = -1;
  for (int y = 0; y < 16; ++y) {
    std::string a, b;
    for (int x = 0; x < 36; ++x) {
      a += letra(float(motor() % 1000) / 1000);
      const float v = ruido.em(float(x) * escala, float(y) * 2 * escala);           // letra é mais alta que larga
      menor = std::min(menor, v), maior = std::max(maior, v);
      b += letra(v * 0.7f + 0.5f);
    }
    std::println("{}   {}", a, b);
  }
  std::println("ruído de {:.2f} a {:.2f}; no canto (3, 5): {}", menor, maior, ruido.em(3, 5));
}
```

```bash
g++ -std=c++23 -Wall -Wextra comparar.cpp -o comparar && ./comparar
```

```text saída
*%#::-::@#.* ::@*=@++%%##-=.@*=@.=*.   ++++++======++++==---==+**#####*++==
=#--@*.=-@:-*-=.@:%=  :=.#=- +-::*-.   +****+++++++***++==--==++*###**+==--
@.%% =*++@++:@#.-=+*-.:.%.-+*%.-#* *   ++++++++++++++++==----===+++++==--::
##=.###=.%=#:.*@@*.:#%=#@*:+ +.@@:@=   =================---------====---::.
@*-#=#=-=%.@##-@ *+++%#- ++.  @: . @   =----========----=====------====---:
-++@-==*-*@#:-@# .:#- *:-=::.#@*#%++   ==--===+++===---===++===---===++===-
.#-%@.+-:%+=-. .%*.*#*=+=% +%:@#:**=   +====+++**+++===+++**+++===+++**+++=
 - * @**+:%.@-:=#%+##+@=@+%+.%*. *+-   *+++++**###***++*****+++==++++***++=
%+*-*@*%*.#:%=+#.%#.# = . @#@=*@-# .   *++++**##%%####***++++=======++++===
:%@:**+.*=:=#**% .-%=%*@***%=-%==%+*   ++===++*#######**++===-------=====--
.# -...+= :- + #@#%  :@+#:%+:*. -*%*   +==---=++******+++===--------------=
@%.-@@+%-=.%+==.#=:.+#@-#+*:#-@== .=   +=------==+++++++===================
@+#+ =-#==*%=@-.+: %+=*%=:@---.@- =:   +=--:::-------===++++***************
#@+-#**.: =*@#%*:-.%-=:=  %@:*.  @.%   ++=----------:---=++****###********#
@== %+=+#:@:-#:@.@ -# .:+#*.@-=-@%:    *++======----::::-==+***###********#
 #%**- %:@=%. +=++++.#+ %==:@@@-=%#:   *+++++++++==--::.::-=++*****++==++**
ruído de -0.44 a 0.44; no canto (3, 5): 0
```

Os dois são "aleatórios". Só o segundo poderia ser um terreno, uma nuvem ou uma mancha de ferrugem.

Veja o canto (3, 5): o valor é zero, e sempre será. Em cima de uma estaca, o caminho até ela tem tamanho zero. Este é o engano de quase todo iniciante: chamar `em(x, y)` com números **inteiros** e receber zero no mundo inteiro. Multiplique por uma escala antes.

## A escala

| Escala | Quadrado do tamanho de | Serve para |
| --- | --- | --- |
| 0,002 | 500 m | Continentes, clima |
| 0,02 | 50 m | Colinas |
| 0,2 | 5 m | Buracos e pedras |

Misturar várias é o próximo passo, em [Somar oitavas](/conceitos/somar-oitavas-fbm-em-jogos).

## E o Simplex?

O Perlin deixa marcas: as formas preferem correr na horizontal, na vertical e na diagonal da grade. Em três ou quatro dimensões, ele também fica caro, porque o número de cantos dobra a cada dimensão.

O Simplex troca os quadrados por **triângulos**, e em 3D por pirâmides de quatro faces:

| | Perlin | Simplex |
| --- | --- | --- |
| Cantos em 2D | 4 | 3 |
| Cantos em 3D | 8 | 4 |
| Cantos em 4D | 16 | 5 |
| Como junta | Mistura entre cantos | Soma: cada canto perde força com a distância até sumir |
| Marcas da grade | Visíveis | Bem menos |
| Código | Curto | Um pouco mais longo |

Houve uma patente sobre o Simplex em três ou mais dimensões para gerar texturas. Ela expirou em 2022. Por causa dela surgiu o **OpenSimplex**, parecido e livre, que ainda é muito usado.

Em 2D, para terrenos, os dois servem. O Simplex compensa em 3D (cavernas) e quando a grade aparece.

## Outros parentes

- **Ruído de valor:** sorteia a altura do canto, e não a inclinação. Mais curto e mais "quadrado".
- **Worley** ou celular: mede a distância até o ponto sorteado mais próximo. Dá escamas, pedras, rachaduras. É primo do [diagrama de Voronoi](/conceitos/diagrama-de-voronoi).

> [!nao] Precisa escrever o seu?
>
> Para aprender, sim. No jogo, a FastNoiseLite reúne todos esses em um arquivo só, com licença MIT. O `ruido.h` daqui dá conta dos exemplos deste módulo.

> [!atencao] Tempo como terceira dimensão
>
> Para uma nuvem que muda de forma, não troque a semente a cada quadro: ela piscaria. Use ruído 3D e ponha o **tempo** no lugar do z. Cada quadro é uma fatia vizinha da anterior.
