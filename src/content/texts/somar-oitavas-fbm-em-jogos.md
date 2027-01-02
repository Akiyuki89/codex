> [!definicao]
>
> **fBm** (do inglês *fractal Brownian motion*) é somar várias camadas do mesmo ruído. A primeira faz as montanhas. A segunda, com formas da metade do tamanho e metade da força, faz os morros. As seguintes fazem pedras e grãos. Cada camada se chama **oitava**, como na música.

> [!analogia] A serra, a grosa e a lixa
>
> Para esculpir um cavalo de madeira, seu Tião começa com a **serra** e tira pedaços grandes. Depois vem a **grosa**, com marcas médias. Por fim a **lixa**, que mexe só na casca. Se começasse pela lixa, nunca chegaria à forma. E se parasse na serra, teria um bloco com jeito de cavalo.

```animacao
serra-grosa-e-lixa-cpp
```

## Camada por camada

```cpp fbm.h
#pragma once
#include "ruido.h"

struct Oitavas {
  int quantas = 5;
  float lacunaridade = 2.0f;                         // cada camada tem o dobro do detalhe
  float persistencia = 0.5f;                         // e metade da força
};

inline float fbm(const Perlin& r, float x, float y, Oitavas o = {}) {
  float soma = 0, forca = 1, total = 0;
  for (int i = 0; i < o.quantas; ++i) {
    soma += r.em(x, y) * forca;
    total += forca;
    forca *= o.persistencia;
    x = x * o.lacunaridade + 37.3f;                  // desloca, para as camadas não se alinharem no zero
    y = y * o.lacunaridade + 91.7f;
  }
  return soma / total;                               // mesma faixa, não importa quantas somou
}
```

O deslocamento tem motivo. O Perlin vale zero em todos os cantos da grade. Sem ele, os cantos da primeira camada seriam cantos de todas as outras, e o mundo teria uma marca plana em cada um.

Aqui vai um corte do terreno, visto de lado, com 1, 2 e 5 oitavas:

```cpp perfil.cpp
#include <print>
#include <string>
#include <vector>
#include "fbm.h"

int main() {
  const int largura = 76, altura = 9;
  Perlin ruido(11);
  for (int n : {1, 2, 5}) {
    std::vector<std::string> tela(altura, std::string(largura, ' '));
    for (int x = 0; x < largura; ++x) {
      const float v = fbm(ruido, float(x) * 0.045f, 0.4f, {.quantas = n});
      const int topo = std::clamp(int((0.5f - v * 1.1f) * float(altura)), 0, altura - 1);
      for (int y = topo; y < altura; ++y) tela[std::size_t(y)][std::size_t(x)] = y == topo ? '^' : ':';
    }
    std::println("{} oitava(s)", n);
    for (const auto& l : tela) if (l.find_first_not_of(' ') != std::string::npos) std::println("{}", l);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra perfil.cpp -o perfil && ./perfil
```

```text saída
1 oitava(s)
                                                                           ^
                                                                        ^^^:
                                                                      ^^::::
^                                                                  ^^^::::::
:^^^^                                                           ^^^:::::::::
:::::^^                 ^^^^^^^^^^                           ^^^::::::::::::
:::::::^^^           ^^^::::::::::^^                      ^^^:::::::::::::::
::::::::::^^      ^^^:::::::::::::::^^^             ^^^^^^::::::::::::::::::
::::::::::::^^^^^^:::::::::::::::::::::^^^^^^^^^^^^^::::::::::::::::::::::::
2 oitava(s)
                                                                         ^^^
^^                        ^^^^^^                                       ^^:::
::^^^                   ^^::::::^^^                                  ^^:::::
:::::^^                ^:::::::::::^^                           ^^^^^:::::::
:::::::^^        ^^^^^^::::::::::::::^^^                 ^^^^^^^::::::::::::
:::::::::^^^^^^^^:::::::::::::::::::::::^^^^^^^       ^^^:::::::::::::::::::
:::::::::::::::::::::::::::::::::::::::::::::::^^^^^^^::::::::::::::::::::::
5 oitava(s)
                          ^^^^^^^                                      ^^^^^
^^^^^                    ^:::::::^                                   ^^:::::
:::::^^             ^^^^^:::::::::^^^^^^                 ^^^^^^^^^^^^:::::::
:::::::^^^       ^^^::::::::::::::::::::^^^    ^^^    ^^^:::::::::::::::::::
::::::::::^^^^^^^::::::::::::::::::::::::::^^^^:::^^^^::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

As montanhas estão quase nos mesmos lugares nos três. O que muda é a textura: a cada camada aparecem dentes menores. É o que se vê na natureza, onde uma pedra lembra a montanha de onde saiu.

## Os três botões

| Botão | Mais alto | Mais baixo |
| --- | --- | --- |
| **Oitavas** | Mais detalhe, mais contas | Liso |
| **Persistência** (0,5) | Áspero, serrilhado | Colinas de grama |
| **Lacunaridade** (2) | Saltos maiores entre os tamanhos | Camadas parecidas, gasto à toa |

O custo é direto: cinco oitavas são cinco ruídos por ponto. Pare quando o detalhe ficar menor que a distância entre dois vértices. Dali em diante você paga por algo que a malha nem consegue mostrar.

## Cristas: dobrar o sinal

O fBm comum é arredondado dos dois lados. Cordilheiras têm **quinas** em cima. Pegue o valor sem sinal e inverta: onde o ruído cruzava o zero, nasce uma crista.

```cpp variacoes.cpp
#include <cmath>
#include <print>
#include <string>
#include "fbm.h"

float cristas(const Perlin& r, float x, float y, int oitavas) {
  float soma = 0, forca = 1, total = 0;
  for (int i = 0; i < oitavas; ++i, forca *= 0.5f, x = x * 2 + 37.3f, y = y * 2 + 91.7f) {
    const float v = 1 - std::abs(r.em(x, y)) * 2;          // 1 na crista
    soma += v * std::abs(v) * forca;                       // ao quadrado: crista fina, vale largo
    total += forca;
  }
  return soma / total;
}
float torcido(const Perlin& r, float x, float y) {         // entorta o lugar antes de perguntar
  const float dx = fbm(r, x + 5.2f, y + 1.3f, {.quantas = 2}), dy = fbm(r, x + 9.7f, y + 8.1f, {.quantas = 2});
  return fbm(r, x + dx * 4, y + dy * 4, {.quantas = 2});
}
char letra(float v) { return " .:-=+*#%@"[std::clamp(int(v * 10), 0, 9)]; }

int main() {
  Perlin r(3);
  std::println("{:<37}{}", "cristas", "torcido");
  for (int y = 0; y < 15; ++y) {
    std::string a, b;
    for (int x = 0; x < 34; ++x) {
      const float px = float(x) * 0.06f, py = float(y) * 0.12f;
      a += letra(cristas(r, px, py, 2));
      b += letra(torcido(r, px, py) * 1.1f + 0.5f);
    }
    std::println("{}   {}", a, b);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra variacoes.cpp -o variacoes && ./variacoes
```

```text saída
cristas                              torcido
###+==+*%@####****+===++---=*###**   =::--==-=*++++++-::=*==+*######*##
**+==+*##*+==+*+++**++**+++***#*+=   =======+*****+=:=++++##*-=#####+==
+=====-=+*=---=+*++***##***+====+-   +=++++++****+=-*=.::-:=+=*+%##+===
---:...:-++=----+#@%*++*###*+==+=:   ==****+===-::-+=.:--:.-++===*##+=+
:::-:..:-=*+++=++****+=--=*%@#*=-:   ==*####*=-=++*-::--:::--=+**+=+#%#
.  .:=--=*%@%%%%*+=--==-::-+*%@#+-   *+--+***##**++++#-:-::::.:-#+==+##
.  .:-+*%%%#*#%%#+-::.:----::-+#@*   #%#+-=+*+*+====+##-:-:::::-#*==+**
:::--=+#*++=++***#+-:::---:...:=*%   #%%*++*+-=+*#####=::::::.-++#=-+++
+++***+=-----==+###*==-:.:-...:-+#   %%+++++*+:-=----::++=--:-++=*--+=+
+**#*+=-::::--=+*%@#++=:..:-::-+#@   #+=====++::-=-:.=#%%#*+-:=+#*-==*#
++=-:---::--===+++*#+===------+=+*   #=:---:=*-::::::+#%@%%#=-=%+===+##
--::::------::--==+**+===------:--   #+-:::-++-::..::--+##%%**+%+===+#*
:...::..::=====+++*%%#*+=-:::--:::   .-*+=++*=--===-:::-:.-+#+++*%*-+*=
.   ...::-=*%@#**#%%#***+-:..:--:.   -::-=+++*###*+----++==-::.--=*#+++
...:---=**#*++***#%%%%@#+=-:::-=:.   =+*+::-+##%%%#=:*=-+*+===-+##+*#=+
```

À esquerda, as letras cheias formam **linhas** que se encontram, como serras vistas de cima. Invertidas, viram rios ou rachaduras.

À direita, o truque se chama **distorção de domínio** (em inglês, *domain warping*). Antes de ler o ruído em um lugar, outro ruído empurra esse lugar para o lado. As manchas ficam esticadas e dobradas, como mármore ou fumaça.

## Receitas

| Quero | Conta |
| --- | --- |
| Colinas | fBm com persistência 0,4 |
| Serra | Cristas, multiplicadas por um fBm grande, para não haver serra em toda parte |
| Planície com montanhas | fBm elevado ao quadrado: achata o baixo, mantém o alto |
| Degraus de planalto | Arredondar a altura em níveis e misturar com a original |
| Nuvens | fBm, cortando tudo abaixo de um limite |

> [!nao] Uma textura no lugar da conta
>
> No shader, cinco oitavas por pixel pesam. Muitos jogos calculam o ruído uma vez, gravam em uma textura que se repete e leem de lá. Veja [Ruído em shaders](/conceitos/ruido-em-shaders).

> [!atencao] Somar sem dividir
>
> Sem o `soma / total`, mudar o número de oitavas muda também a **altura** das montanhas. Aí o nível do mar, a neve e os biomas saem do lugar. Mantenha a faixa fixa e cuide da altura em outra conta.
