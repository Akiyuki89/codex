> [!definicao]
>
> Pano, água, areia e gelatina não têm uma forma fixa, e por isso não são [corpos rígidos](/conceitos/corpos-rigidos-em-jogos). Eles são simulados como **muitos pontos pequenos**. O que muda de um para o outro é a regra entre os vizinhos.

> [!analogia] A rede de pesca
>
> Estenda uma rede na areia e levante um nó. Os quatro nós ligados a ele sobem um pouco, os ligados a esses sobem menos, e os de longe nem se mexem. Nenhum nó sabe que faz parte de uma rede. Cada um só conhece **o barbante** que o liga ao vizinho. A forma bonita da rede pendurada é o resultado de milhares de barbantes, cada um fazendo a sua parte.

```animacao
rede-de-pesca-cpp
```

## Tecido

Em [Juntas e restrições](/conceitos/juntas-e-restricoes-em-jogos) uma fila de pontos virou corda. Uma **grade** deles, presos aos vizinhos do lado e de baixo, vira pano. Este está preso por dois cantos, com um vento de lado:

```cpp pano.cpp
#include <cmath>
#include <print>
#include <string>
#include <vector>

struct Ponto { float x, y, z, xa, ya, za; bool preso; };
constexpr int L = 15, A = 9;
constexpr float FIO = 0.2f, DT = 1.0f / 60;

void puxar(Ponto& a, Ponto& b) {                 // volta ao tamanho do fio
  float dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  float d = std::sqrt(dx * dx + dy * dy + dz * dz), erro = (d - FIO) / d;
  float pa = a.preso ? 0 : b.preso ? 1.0f : 0.5f, pb = b.preso ? 0 : 1 - pa;
  a.x += dx * erro * pa;  a.y += dy * erro * pa;  a.z += dz * erro * pa;
  b.x -= dx * erro * pb;  b.y -= dy * erro * pb;  b.z -= dz * erro * pb;
}

int main() {
  std::vector<Ponto> p;
  for (int j = 0; j < A; ++j)
    for (int i = 0; i < L; ++i) {
      float x = float(i) * FIO * 0.85f, y = -float(j) * FIO;             // um pouco frouxo entre os pregos
      p.push_back({x, y, 0, x, y, 0, j == 0 && (i == 0 || i == L - 1)});
    }
  auto em = [&](int i, int j) -> Ponto& { return p[size_t(j * L + i)]; };

  for (int q = 0; q < 300; ++q) {
    for (Ponto& k : p) {
      if (k.preso) continue;
      Ponto n = k;
      n.x = k.x + (k.x - k.xa) * 0.98f + 2 * DT * DT;                    // vento
      n.y = k.y + (k.y - k.ya) * 0.98f - 10 * DT * DT;                   // gravidade
      n.z = k.z + (k.z - k.za) * 0.98f;
      n.xa = k.x;  n.ya = k.y;  n.za = k.z;
      k = n;
    }
    for (int volta = 0; volta < 20; ++volta)
      for (int j = 0; j < A; ++j)
        for (int i = 0; i < L; ++i) {
          if (i + 1 < L) puxar(em(i, j), em(i + 1, j));
          if (j + 1 < A) puxar(em(i, j), em(i, j + 1));
        }
  }
  std::vector<std::string> mapa(13, std::string(60, ' '));
  for (const Ponto& k : p) {
    size_t lin = size_t(std::lround(-k.y * 4.5f)), col = size_t(std::lround(k.x * 18)) + 6;
    if (lin < mapa.size() && col < 60) mapa[lin][col] = k.preso ? '@' : 'o';
  }
  for (const auto& l : mapa) std::println("{}", l);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra pano.cpp -o pano && ./pano
```

```text saída
      @                                          @          
        oo o                                 o o o          
         ooo oo  o                        o  o o o          
         oo oo o  o  o  o   o   o  o   o  o  o oo o         
           oo o o  o  o  o   o  o   o  oo  o  o  o o        
            oo o o  o oo  o  o   o  o   o  o   o o  o       
              o o o o   o o   o  o   o   o  o  o  o         
              o o  o o  o  o   o  o   o   o  o  o  o        
                 o  o o  o  o  o   o   o  o   o  o          
                       o  o  o  oo  o   o  o   o o          
                          o   o  o   o  o   o               
                                                            
                                                            
```

Os `@` são os pregos. Para **rasgar**, apague o fio que esticar além de um limite. Para uma capa, prenda a fileira de cima aos ombros do personagem e empurre para fora os pontos que entrarem na cápsula do corpo.

## Água e areia em uma grade

A forma mais barata de ter um líquido que escorre é não ter partícula nenhuma: uma [grade](/conceitos/automatos-celulares-cavernas-em-jogos) em que cada casa olha para baixo e para os lados.

```cpp agua.cpp
#include <array>
#include <print>
#include <string>
#include <utility>

int main() {
  std::array<std::string, 9> m{
      "#......~~~~~~........#", "#......~~~~~~........#", "#......~~~~~~........#",
      "#....................#", "#.....####...........#", "#....................#",
      "#..............#.....#", "#..............#.....#", "######################"};
  auto mostrar = [&](int q) { std::println("passo {}", q); for (const auto& l : m) std::println("{}", l); };
  mostrar(0);
  for (int q = 1; q <= 60; ++q) {
    for (size_t y = m.size() - 1; y-- > 0;)                              // de baixo para cima
      for (size_t k = 0; k < m[0].size(); ++k) {
        size_t x = q % 2 ? k : m[0].size() - 1 - k;                      // alterna o lado, para não pender
        if (m[y][x] != '~') continue;
        size_t lado = q % 2 ? x - 1 : x + 1, outro = q % 2 ? x + 1 : x - 1;
        if (m[y + 1][x] == '.') std::swap(m[y][x], m[y + 1][x]);         // cai
        else if (m[y + 1][lado] == '.' && m[y][lado] == '.') std::swap(m[y][x], m[y + 1][lado]);
        else if (m[y + 1][outro] == '.' && m[y][outro] == '.') std::swap(m[y][x], m[y + 1][outro]);
        else if (m[y][lado] == '.') std::swap(m[y][x], m[y][lado]);      // escorre
      }
  }
  mostrar(60);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra agua.cpp -o agua && ./agua
```

```text saída
passo 0
#......~~~~~~........#
#......~~~~~~........#
#......~~~~~~........#
#....................#
#.....####...........#
#....................#
#..............#.....#
#..............#.....#
######################
passo 60
#....................#
#....................#
#....................#
#.......~............#
#.....####...........#
#....................#
#.......~~~~~..#.....#
#..~~~~~~~~~~~~#.....#
######################
```

Tire a última regra, a de escorrer de lado, e a água vira **areia**, que empilha em monte. Jogos inteiros foram feitos com regras desse tamanho.

## A escada do líquido

| Técnica | O que simula | Serve para |
| --- | --- | --- |
| Textura que se move | Nada: é desenho | Mar ao longe, rio de fundo |
| Ondas na superfície | A altura da água em cada ponto | Lago com barquinho e pedra jogada |
| Grade como a de cima | Casas cheias e vazias | Jogos de blocos e de areia |
| SPH | Partículas que se empurram conforme a distância | Água que respinga em pouca quantidade |
| PBD (*position based dynamics*) | Partículas com regras de distância e de densidade | Pano, gelatina e líquido juntos |
| Simulação completa em grade | Pressão e velocidade em cada ponto | Fumaça e filmes |

No SPH cada partícula precisa achar as vizinhas em todo quadro, e é por isso que ele pede a [grade uniforme](/conceitos/grade-uniforme-quadtree-e-bvh) e, com frequência, a placa de vídeo.

## Partículas soltas

Faíscas, poeira e chuva não conversam entre si. Cada uma tem posição, velocidade e tempo de vida, e milhares delas custam pouco. São outro assunto, mais de desenho que de física: [Sistema de partículas](/conceitos/sistema-de-particulas-em-jogos).

> [!nao] Bichos gelatinosos
>
> Um **corpo macio** é a mesma grade de pontos fechada em volta de um volume. Junte uma regra que empurra o contorno para fora quando a área diminui, como o ar de um balão, e você tem uma geleia que quica.

> [!atencao] Simular o que ninguém olha
>
> Uma bandeira no fundo da fase, com 800 pontos e 20 voltas por quadro, custa o mesmo que uma dúzia de inimigos. Diminua as voltas e a grade conforme a distância, e desligue quando sair da tela. De longe, uma animação gravada passa por simulação.
