> [!definicao]
>
> Um **mapa de altura** (em inglês, *heightmap*) é uma imagem em que cada pixel diz **quão alto** é o chão naquele ponto. Preto é baixo, branco é alto. Com essa grade se monta a malha do terreno, se descobre onde os pés pisam e se calcula a luz.

> [!analogia] A maquete de cortiça
>
> Para a maquete da serra, seu Tião corta placas de cortiça e empilha: duas na várzea, dez no morro. Ele trabalha com um papel quadriculado em que cada quadrinho tem **um número**: quantas placas vão ali. Aquele papel é a serra inteira. Só uma coisa ele não consegue desenhar: um **túnel**, porque cada quadrinho tem lugar para um número só.

```animacao
maquete-de-cortica-cpp
```

## A grade e as duas perguntas

Um jogo pergunta duas coisas ao terreno, milhares de vezes: **que altura** tem o chão aqui, e **para que lado** ele se inclina.

```cpp terreno.h
#pragma once
#include <algorithm>
#include <cmath>
#include <vector>

struct V3 { float x, y, z; };

class MapaDeAltura {
  std::vector<float> alturas;
 public:
  int lado;                                          // pontos por lado
  float passo;                                       // metros entre dois pontos
  MapaDeAltura(int l, float p) : alturas(std::size_t(l * l)), lado(l), passo(p) {}

  float& ponto(int i, int j) { return alturas[std::size_t(j * lado + i)]; }
  float ponto(int i, int j) const {                  // fora da borda, repete a borda
    return alturas[std::size_t(std::clamp(j, 0, lado - 1) * lado + std::clamp(i, 0, lado - 1))];
  }
  // Altura em qualquer lugar, em metros: mistura dos quatro pontos em volta
  float em(float x, float z) const {
    const float gx = x / passo, gz = z / passo;
    const int i = int(std::floor(gx)), j = int(std::floor(gz));
    const float u = gx - float(i), v = gz - float(j);
    const float perto = ponto(i, j) * (1 - u) + ponto(i + 1, j) * u;
    const float longe = ponto(i, j + 1) * (1 - u) + ponto(i + 1, j + 1) * u;
    return perto * (1 - v) + longe * v;
  }
  // Direção em pé sobre o chão, com y para cima
  V3 normal(int i, int j) const {
    const float dx = (ponto(i + 1, j) - ponto(i - 1, j)) / (2 * passo);
    const float dz = (ponto(i, j + 1) - ponto(i, j - 1)) / (2 * passo);
    const float t = 1 / std::sqrt(dx * dx + 1 + dz * dz);
    return {-dx * t, t, -dz * t};
  }
};
```

A `em` é a **interpolação bilinear**: mistura na horizontal duas vezes, e o resultado na vertical. Sem ela, um personagem andando na encosta subiria aos degraus.

A normal nasce da [inclinação](/conceitos/produto-escalar-e-produto-vetorial). Se o vizinho da direita é mais alto que o da esquerda, o chão olha para a esquerda.

## A serra, iluminada

O programa cria um terreno com [fBm](/conceitos/somar-oitavas-fbm-em-jogos), faz as duas perguntas e grava uma imagem em que cada ponto é clareado conforme encara o sol:

```cpp serra.cpp
#include <cstdint>
#include <fstream>
#include <print>
#include "fbm.h"
#include "terreno.h"

int main() {
  MapaDeAltura t(256, 4);                            // 256 pontos a cada 4 m: 1 km de lado
  Perlin ruido(42);
  for (int j = 0; j < t.lado; ++j)
    for (int i = 0; i < t.lado; ++i)
      t.ponto(i, j) = 150 + 260 * fbm(ruido, float(i) * 0.012f, float(j) * 0.012f, {.quantas = 5, .persistencia = 0.35f});

  std::println("ponto (100, 50): {:.2f} m, e o vizinho: {:.2f} m", t.ponto(100, 50), t.ponto(101, 50));
  for (float x : {400.0f, 401.0f, 402.0f, 404.0f}) std::println("  altura em x={}: {:.2f}", x, t.em(x, 200));
  const V3 n = t.normal(100, 50);
  std::println("normal ({:.2f}, {:.2f}, {:.2f}): encosta de {:.0f} graus", n.x, n.y, n.z, std::acos(n.y) * 57.2958f);

  std::ofstream f("serra.pgm", std::ios::binary);    // PGM: a imagem mais curta de escrever
  f << "P5\n" << t.lado << ' ' << t.lado << "\n255\n";
  const V3 sol{-0.6f, 0.53f, -0.6f};
  for (int j = 0; j < t.lado; ++j)
    for (int i = 0; i < t.lado; ++i) {
      const V3 p = t.normal(i, j);
      const float luz = std::max(0.0f, p.x * sol.x + p.y * sol.y + p.z * sol.z);
      f.put(char(std::uint8_t(luz * 255)));
    }
}
```

```bash
g++ -std=c++23 -Wall -Wextra serra.cpp -o serra && ./serra
```

```text saída
ponto (100, 50): 148.28 m, e o vizinho: 149.86 m
  altura em x=400: 148.28
  altura em x=401: 148.68
  altura em x=402: 149.07
  altura em x=404: 149.86
normal (-0.39, 0.91, -0.14): encosta de 25 graus
```

A imagem `serra.pgm`, aberta em um editor como o GIMP, mostra o relevo visto do alto. Aqui, em letras:

```text saída
*%##%#*==+*#+---.-====++****+**#**##+-:.:-:::..:.-+=-:.  .:::-::
*#%%##*+**+=:.=+-++=+##**==++++***+=-===--=+==+*=--.    :=++*+--
+++**=-::.   -===-:-=**+=-==:.=+=--+**=---=*****+-:...:-==+##*==
+**+-.      .:--.:..-=----=-..-++++*+:-+++#%##++=:-=:-**#%%%@#**
:---:   . .:::=--=-:=++====:.:***#*+=-=#**##%%****%*+#%%%%%%%#**
-+=-.   :::-.-==-=::====--===*#%%%*++++****#%%####%**#%%%%%##*==
+--.:::+=::: .----:.:==+#%%##%%##**#*+++++#%%%%%#%#*+##**#++==-.
--:-+*+----=-===++=-=*#%@%#%%@%###**+-=++#####%%#++=++=::...::..
--==+-.-+++*+*%#+*+++##%%%%#%%#***--=-==+######+-:.::..   ......
=-==.  :===++****#*+*##%%%%##==---.... .=++=+:.      ..  .. .---
-:.:  .:=++*##***###%%%@@%#*:.-.        ----:         .   .:-==:
     .:+##%@###%#%@%#####**-         .:=+=:.       :. ...::--+++
:  .:=+##%%###%%%@%*+++++=.     .   :-=-::.:.         -=-==--+*=
::..:=**#%%###**##+=-+++#*:        .:=:-=+===:.  .:-.:+==--.----
.. .-=*#%%#**++*+=+=+*+##=..      ..===*####*=:=*+=-:++==-::...
=---=+##*+++*#%%###%***#+-       :=*##%@@@%#**++**--++***=:
*=++-=+=-++#%%%##*++=*+-.       :=*##%%@@@@%##*+#+--=++++-.   :=
*++:.--:=#%%@@%%%*=++*-        -*%%%@@@@@@@%**+*+--=*#*+=-:-=+*#
-:: :+##%@@@@@%%*+:.--.     . -##%%@@@@#**+=-=+=---++*+=::=-+#*#
-. -*#%%@%%%%#*+-::..     :..:+#####**+=--::-::-===+=-::.:+#*##*
..-##%@@%%@@#+-: ..      :-.::-+***=--:-:. :::=++***=:--=+#@%#**
.-+##%%%%%%*=:-==++:....:.    -++++==+==-  :-=+===-++--=+*%%#*##
:-+#%%%##*+===+*+*+::.        .----::-:.   :-====-=*+++=+***#%%#
---+#####+=+++***-.           ==--:. ..   .-+*++++**++++=+##%%#+
..=+###*++++**++-.     ..    -*++=: .-=:::-+****+***++**#%%####+
:-+*#**##*==++=:   .       .-**++=--=****###%%#++***++*+**+=+=:.
==*##*##*++=+=.            :-+++*#**#%%%#%%@%#**###****##+=-.
=*#****#=-=----.  .     .:--=+#%%%%###%%%@%**##%%#**###*=:.
-===*###*-..:=:   . .  .=*#**#@@@@%##%%%@%#*%@%%%##*+++-.
***%%###+=-=-:   ::.--=*%%#***@@@@%%%%%%%#=*###%%###%%*-:.
#####**+**=::.  .--=*#****#%*#%@%%%##%%%+-:-++*####%%#*=+-:....-
%%%#*++=*+==: .:::-+**=++*#+**%%#**+###*--:-+*%%%%@@%%##=-:::-=+
```

O sol vem do alto, à esquerda. As encostas viradas para ele aparecem cheias, e as do outro lado, vazias. Os olhos entendem montanha na hora, mesmo sem nenhuma cor.

## Da grade à malha

Cada quadradinho vira dois triângulos. Uma grade de 256 por 256 pontos tem 255 × 255 × 2 = 130.050 triângulos. Os índices se repetem de quadrado em quadrado, como em [Triângulos, vértices e índices](/conceitos/triangulos-vertices-e-indices).

Um jeito econômico: mande à placa **uma malha plana** e a textura de alturas. O vertex shader lê a textura e levanta cada ponto. A mesma malha serve a todos os [pedaços](/conceitos/carregar-o-mundo-em-pedacos-streaming).

## Quantos bits

Com 8 bits há 256 alturas possíveis. Em uma serra de 500 metros, cada degrau tem quase **2 metros**. Com 16 bits são 65.536, e o degrau cai para 7,6 milímetros.

| Formato | 1 km, um ponto por metro | Quando |
| --- | --- | --- |
| 8 bits | 1 MB | Só para ver ou pintar máscaras |
| 16 bits | 2 MB | O padrão para guardar e trocar com outros programas |
| `float` | 4 MB | Durante as contas |

## O que ele não faz

Um número por ponto quer dizer **um** chão por ponto. Não há caverna, ponte de pedra nem beiral. As saídas:

- abrir um **buraco** no terreno e encaixar um modelo de caverna;
- pôr rochas grandes, como objetos, onde o penhasco precisa passar do prumo;
- trocar de técnica, para [voxels](/conceitos/voxels-em-jogos).

Paredes muito íngremes também sofrem: os triângulos esticam e a textura borra. Aplicar a textura pelos três lados, conforme a normal, resolve a borrada. O nome da técnica é *triplanar mapping*.

> [!atencao] A física em outra altura
>
> A malha desenhada usa triângulos, e a `em` usa a mistura dos quatro pontos. No meio do quadrado, as duas diferem um pouco, e uma roda pode afundar alguns centímetros. Se notar isso, calcule a altura pelo **triângulo** em que o ponto está, com a mesma diagonal da malha.
