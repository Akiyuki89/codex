> [!definicao]
>
> Para a placa de vídeo não existe texto. Cada **letra** é um retângulo com um pedaço de uma imagem chamada **atlas**. A **interface** (vida, mapa, menus) é um monte desses retângulos, desenhados por cima do jogo, em coordenadas da tela.

> [!analogia] O adesivo no vidro do carro
>
> A paisagem corre do lado de fora. O **adesivo no para-brisa** continua no mesmo lugar, aconteça o que acontecer na estrada. Ele não está na paisagem: está **no vidro**. A barra de vida é esse adesivo. E as letras dele vieram de uma cartela, recortadas uma a uma.

```animacao
adesivo-no-vidro-cpp
```

## O atlas

Uma ferramenta lê o arquivo da fonte e desenha todas as letras em uma imagem só. Junto vai uma tabela:

| Dado | O que diz |
| --- | --- |
| Retângulo no atlas | Onde a letra está na imagem |
| Deslocamento | Quanto descer ou andar antes de colar: o `g` desce, o `"` sobe |
| Avanço | Quanto andar até a próxima |
| Kerning | O ajuste de certos pares, como `AV`, que se encaixam |

Montar o texto é andar com um cursor e soltar um retângulo por letra. Aqui, com uma fonte de 3 × 5 pontos:

```cpp texto.cpp
#include <map>
#include <print>
#include <string>
#include <vector>

struct Letra { int x, largura, avanco; };                         // onde está no atlas
struct Retangulo { int telaX, telaY, atlasX, largura; };          // o que vai para a placa

const std::vector<std::string> atlas{                             // V, I, D e A, lado a lado
    "#.#######..#.",
    "#.#.#.#..##.#",
    "#.#.#.#..####",
    "#.#.#.#..##.#",
    ".#.######.#.#"};
const std::map<char, Letra> fonte{{'V', {0, 3, 5}}, {'I', {3, 3, 5}}, {'D', {6, 4, 6}}, {'A', {10, 3, 5}}, {' ', {0, 0, 4}}};
const std::map<std::string, int> kerning{{"VA", -1}, {"AV", -1}};

std::vector<Retangulo> montar(const std::string& texto, int x, int y) {
  std::vector<Retangulo> lista;
  for (std::size_t i = 0; i < texto.size(); ++i) {
    const Letra& l = fonte.at(texto[i]);
    if (l.largura) lista.push_back({x, y, l.x, l.largura});
    x += l.avanco;
    if (i + 1 < texto.size())
      if (auto k = kerning.find(texto.substr(i, 2)); k != kerning.end()) x += k->second;
  }
  return lista;
}

int main() {
  auto lista = montar("VIDA AVIVA", 1, 0);
  std::vector<std::string> tela(6, std::string(50, ' '));
  for (const auto& r : lista)
    for (int j = 0; j < 5; ++j)
      for (int i = 0; i < r.largura; ++i)
        if (atlas[j][r.atlasX + i] == '#') tela[r.telaY + j][r.telaX + i] = '#';
  for (const auto& l : tela) std::println("{}", l);
  std::println("{} letras visíveis, {} vértices, 1 pedido de desenho", lista.size(), lista.size() * 4);
}
```

```bash
g++ -std=c++23 -Wall -Wextra texto.cpp -o texto && ./texto
```

```text saída
 # #  ###  ###    #        #  # #  ###  # #  #    
 # #   #   #  #  # #      # # # #   #   # # # #   
 # #   #   #  #  ###      ### # #   #   # # ###   
 # #   #   #  #  # #      # # # #   #   # # # #   
  #   ###  ###   # #      # #  #   ###   #  # #   
                                                  
9 letras visíveis, 36 vértices, 1 pedido de desenho
```

Como todas as letras usam a mesma imagem, o texto inteiro vai em **um** [pedido de desenho](/conceitos/draw-calls-lotes-e-instancing). Com uma imagem por letra, seriam nove.

Para um idioma com milhares de caracteres, o atlas é preenchido aos poucos, conforme as letras aparecem.

## Letra que cresce sem borrar

Uma letra gravada com 32 pontos de altura fica borrada em 200. Dá para gravar outra coisa: em cada ponto, a **distância até a borda** da letra, positiva dentro e negativa fora. É o **SDF** (*signed distance field*).

A distância varia em linha reta, e por isso a mistura entre vizinhos acerta. Ao ampliar, a borda é onde o valor cruza o zero, e ela continua fina. Compare as duas maneiras, partindo de uma grade pequena de 9 × 9:

```cpp sdf.cpp
#include <array>
#include <cmath>
#include <print>
#include <string>

constexpr int N = 9, Z = 4;                                      // grade pequena, ampliada 4 vezes

float distancia(float x, float y) {                              // um anel: a letra O
  return 1.1f - std::abs(std::hypot(x - 4, y - 4) - 2.6f);       // maior que 0 = tinta
}

int main() {
  std::array<std::array<float, N>, N> sdf, mapa;
  for (int y = 0; y < N; ++y)
    for (int x = 0; x < N; ++x) { sdf[y][x] = distancia(x, y); mapa[y][x] = distancia(x, y) > 0; }

  auto entre = [](const auto& g, float x, float y) {             // o filtro que a placa faz
    int i = std::min(int(x), N - 2), j = std::min(int(y), N - 2);
    float u = x - i, v = y - j;
    return (g[j][i] * (1 - u) + g[j][i + 1] * u) * (1 - v) + (g[j + 1][i] * (1 - u) + g[j + 1][i + 1] * u) * v;
  };

  for (int j = 1; j < (N - 1) * Z; j += 2) {                     // pula linhas: a letra é mais alta que larga
    std::string a, b;
    for (int i = 0; i < (N - 1) * Z; ++i) {
      float x = (i + 0.5f) / Z, y = (j + 0.5f) / Z;
      a += mapa[int(y + 0.5f)][int(x + 0.5f)] > 0.5f ? '#' : '.';   // imagem comum, ampliada
      b += entre(sdf, x, y) > 0 ? '#' : '.';                        // distância, misturada e cortada no zero
    }
    std::println("{}   {}", a, b);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra sdf.cpp -o sdf && ./sdf
```

```text saída
................................   ..............####..............
......####################......   ........################........
......####################......   ......####################......
..############################..   ....########################....
..############################..   ...##########################...
..########............########..   ..##########........##########..
..########............########..   ..#########..........#########..
..########............########..   .#########............#########.
..########............########..   .##########..........##########.
..########............########..   ..#########..........#########..
..########............########..   ..#############..#############..
..############################..   ...##########################...
..############################..   .....######################.....
......####################......   .......##################.......
......####################......   ..........############..........
................................   ................................
```

As duas guardaram 81 números. À esquerda, blocos. À direita, um anel redondo. No shader, a borda ganha um `smoothstep` e fica macia, e contorno e sombra saem de graça: corta-se em outra distância.

Quinas muito vivas arredondam um pouco com o SDF. Uma variação com três canais, o **MSDF**, resolve.

## O que usar em C++

| Biblioteca | Faz |
| --- | --- |
| FreeType | Lê a fonte e desenha as letras |
| stb_truetype | O mesmo, em um arquivo só, mais modesto |
| HarfBuzz | Escolhe e posiciona as formas certas em árabe, hindi e emojis |
| msdfgen | Gera atlas de distâncias |
| [Dear ImGui](/conceitos/interface-com-dear-imgui) | Interface pronta para ferramentas |

Em português, "uma letra por caractere" dá conta, com os acentos tratados em [UTF-8](/conceitos/acentos-e-utf-8-em-cpp). Em árabe, a letra muda de forma conforme as vizinhas, e sem uma biblioteca o texto sai errado.

## Desenhar a interface

Depois da cena e do [pós-processamento](/conceitos/pos-processamento-bloom-tone-mapping-e-anti-aliasing):

1. troque para a projeção **ortográfica**, em pontos da tela;
2. desligue o teste de profundidade e ligue a mistura;
3. desenhe na ordem: fundo do painel, ícones, texto.

Prenda cada elemento a um **canto**, e não a um número fixo. "20 pontos a partir da direita" funciona em qualquer tela; "na posição 1900" some em uma menor. Uma margem de segurança evita que a borda de uma televisão corte o placar.

O que mostrar e o que esconder na tela está em [Interface do jogo](/conceitos/interface-do-jogo-hud).

> [!atencao] Texto em meio ponto
>
> Uma letra colada em x = 100,5 cai entre dois pontos da tela, e o filtro a borra. Arredonde a posição do texto parado para números inteiros. Isso resolve a maioria dos "por que a minha fonte está feia".
