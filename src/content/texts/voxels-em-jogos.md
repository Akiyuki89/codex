> [!definicao]
>
> Um **voxel** é uma casa de uma grade **em três dimensões**, como um pixel com volume. Em cada casa há um número que diz o que existe ali: ar, terra, pedra. Como o interior também é guardado, o jogador pode cavar, construir e abrir cavernas.

> [!analogia] A escultura de cubos de açúcar
>
> Um castelo de **cubos de açúcar** se descreve com uma lista: nesta posição há um cubo, naquela não há. Para abrir uma janela, tira-se um cubo. Na hora de contar ao telefone como ele é, ninguém diz "cubo, cubo, cubo, cubo". Diz "**doze cubos** seguidos, depois três vazios". E quem olha só vê a casca: os cubos do meio estão lá, escondidos.

```animacao
cubos-de-acucar-cpp
```

## Um pedaço do mundo

O mundo se divide em [pedaços](/conceitos/carregar-o-mundo-em-pedacos-streaming) de 16 por 16 por 16, com 4.096 voxels. Um vetor só, e uma conta que troca três coordenadas por uma posição:

```cpp pedaco.h
#pragma once
#include <array>
#include <cstddef>
#include <cstdint>
#include <utility>
#include <vector>

enum Bloco : std::uint8_t { ar, grama, terra, pedra, minerio };

struct Pedaco {
  static constexpr int N = 16;
  std::array<std::uint8_t, N * N * N> v{};
  static std::size_t onde(int x, int y, int z) { return std::size_t((y * N + z) * N + x); }   // y é a altura
  static bool dentro(int x, int y, int z) { return x >= 0 && y >= 0 && z >= 0 && x < N && y < N && z < N; }
  std::uint8_t em(int x, int y, int z) const { return dentro(x, y, z) ? v[onde(x, y, z)] : std::uint8_t(ar); }
  void por(int x, int y, int z, std::uint8_t b) { if (dentro(x, y, z)) v[onde(x, y, z)] = b; }
};

// "40 de pedra, 3 de ar...": sequências de blocos iguais viram pares.
inline std::vector<std::pair<std::uint8_t, std::uint16_t>> compactar(const Pedaco& p) {
  std::vector<std::pair<std::uint8_t, std::uint16_t>> r;
  for (std::uint8_t b : p.v)
    if (!r.empty() && r.back().first == b) ++r.back().second;
    else r.push_back({b, std::uint16_t(1)});
  return r;
}
inline Pedaco abrir(const std::vector<std::pair<std::uint8_t, std::uint16_t>>& pares) {
  Pedaco p;
  std::size_t i = 0;
  for (auto [b, n] : pares) for (int k = 0; k < n; ++k) p.v[i++] = b;
  return p;
}
```

A altura é a coordenada que varia **mais devagar** no vetor. Assim uma camada inteira de pedra fica seguida na memória, o que ajuda o [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp) e a compactação.

## Gerar, compactar, apontar

Uma colina com minério dentro. O jogador olha para ela e quer saber que bloco está na mira:

```cpp colina.cpp
#include <cmath>
#include <print>
#include <random>
#include <string>
#include "pedaco.h"

struct Alvo { bool achou; int x, y, z; int passos; };

// Anda de divisa em divisa, sem pular nenhum bloco pelo canto.
Alvo mirar(const Pedaco& p, std::array<float, 3> de, std::array<float, 3> rumo, float alcance) {
  std::array<int, 3> casa{}, lado{};
  std::array<float, 3> proxima{}, salto{};
  for (std::size_t i = 0; i < 3; ++i) {
    casa[i] = int(std::floor(de[i]));
    lado[i] = rumo[i] > 0 ? 1 : -1;
    salto[i] = rumo[i] == 0 ? 1e9f : std::abs(1 / rumo[i]);                    // distância entre duas divisas
    const float falta = rumo[i] > 0 ? float(casa[i] + 1) - de[i] : de[i] - float(casa[i]);
    proxima[i] = rumo[i] == 0 ? 1e9f : falta * salto[i];
  }
  for (int n = 0;; ++n) {
    if (p.em(casa[0], casa[1], casa[2]) != ar) return {true, casa[0], casa[1], casa[2], n};
    const std::size_t i = proxima[0] < proxima[1] ? (proxima[0] < proxima[2] ? 0 : 2) : (proxima[1] < proxima[2] ? 1 : 2);
    if (proxima[i] > alcance) return {false, 0, 0, 0, n};
    casa[i] += lado[i];                                                         // cruza a divisa mais próxima
    proxima[i] += salto[i];
  }
}

int main() {
  Pedaco p;
  std::mt19937 motor(3);
  for (int z = 0; z < 16; ++z)
    for (int x = 0; x < 16; ++x) {
      const int topo = int(6 + 4 * std::sin(float(x) * 0.35f) + 2 * std::cos(float(z) * 0.5f));
      for (int y = 0; y <= topo; ++y)
        p.por(x, y, z, y == topo ? grama : y > topo - 3 ? terra : motor() % 25 == 0 ? minerio : pedra);
    }

  auto corte = [&] {                                                            // fatia em z = 8
    for (int y = 12; y >= 0; --y) {
      std::string s;
      for (int x = 0; x < 16; ++x) s += " \":#$"[p.em(x, y, 8)];
      std::println("{}", s);
    }
  };
  corte();
  const auto pares = compactar(p);
  std::println("{} voxels; {} sequências; {} bytes viram {}; volta igual: {}", p.v.size(), pares.size(), p.v.size(), pares.size() * 3, abrir(pares).v == p.v);

  const Alvo a = mirar(p, {15.5f, 8.5f, 8.5f}, {-0.98f, -0.199f, 0}, 20);
  std::println("na mira: bloco ({}, {}, {}) do tipo {}, depois de {} divisas", a.x, a.y, a.z, p.em(a.x, a.y, a.z), a.passos);
  for (int y = a.y - 1; y <= a.y + 1; ++y) for (int x = a.x - 3; x <= a.x; ++x) p.por(x, y, a.z, ar);
  corte();
}
```

```bash
g++ -std=c++23 -Wall -Wextra colina.cpp -o colina && ./colina
```

```text saída
                
                
                
                
   """"         
  "::::"        
 "::::::"       
 ::####::       
":######:"      
:######$#:"     
:########::"    
##########::"  "
##$##$#####::"":
4096 voxels; 721 sequências; 4096 bytes viram 2163; volta igual: true
na mira: bloco (8, 6, 8) do tipo 1, depois de 9 divisas
                
                
                
                
   """"         
  "::           
 ":::           
 ::##           
":######:"      
:######$#:"     
:########::"    
##########::"  "
##$##$#####::"":
```

No segundo desenho há um buraco na encosta. Poucos números foram trocados no vetor, e o mundo mudou.

A função `mirar` é um [raio](/conceitos/raycast-e-consultas-em-jogos) feito para grades. Em vez de avançar de pouquinho em pouquinho, ela salta para a **próxima divisa**. Não pula bloco nenhum e não testa o mesmo duas vezes.

## A conta da memória

| Área do mundo, com 256 de altura | Voxels | Com 1 byte cada |
| --- | --- | --- |
| 256 × 256 | 16,8 milhões | 16 MB |
| 1.024 × 1.024 | 268 milhões | 256 MB |
| 4.096 × 4.096 | 4,3 bilhões | 4 GB |

Por isso ninguém guarda tudo aberto:

- **pedaço de um tipo só**, como o céu: guarde um número no lugar de 4.096;
- **sequências**, como no exemplo: ótimas para disco e rede, ruins para trocar um bloco no meio;
- **paleta**: o pedaço lista os tipos que usa, e cada voxel guarda a posição na lista. Com até 16 tipos, cada voxel ocupa 4 bits;
- **só as mudanças**: o que não foi mexido sai de novo da [semente](/conceitos/sementes-e-resultados-repetiveis).

## Blocos com mais informação

Um baú tem conteúdo, uma porta tem lado. Não aumente **todos** os voxels por causa deles. Guarde o número comum na grade e ponha os detalhes em um [map](/conceitos/map-e-set-em-cpp) à parte, com a posição como chave.

## Luz por inundação

A luz de uma tocha se espalha pelos vizinhos perdendo 1 a cada bloco: 14, 13, 12. É a [busca em largura](/conceitos/busca-em-largura), e para tirar a tocha faz-se o caminho contrário. Um número de 0 a 15 por voxel resolve cavernas escuras sem nenhuma sombra calculada.

> [!nao] Voxel não precisa ter cara de cubo
>
> Os cubos são uma escolha de desenho. Guardando em cada casa **quanto** de matéria há ali, a superfície sai lisa. O próximo passo é esse, em [Malha de voxels](/conceitos/malha-de-voxels-greedy-meshing-e-marching-cubes).

> [!atencao] Um objeto por bloco
>
> Uma classe `Bloco` com posição, textura e funções virtuais parece organizada. Só que são 4.096 objetos por pedaço e milhões no mundo. O bloco é **um número**. Nome, textura e dureza ficam em uma tabela, com uma linha por tipo.
