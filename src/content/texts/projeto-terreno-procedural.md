> [!definicao]
>
> Um **terreno procedural** é feito por conta, e não por desenho. Aqui as contas de [ruído](/conceitos/ruido-de-perlin-e-simplex) e [oitavas](/conceitos/somar-oitavas-fbm-em-jogos) ganham um gerente de pedaços e uma paisagem pintada pelo nosso [renderizador por software](/conceitos/projeto-renderizador-por-software).

> [!analogia] O tapete da entrada
>
> No casamento no sítio, há só uns metros de tapete. Dois ajudantes resolvem: um **estende na frente** dos noivos, outro **enrola o que ficou para trás**. Para os noivos, o tapete não tem fim. Se eles voltam, o ajudante estende de novo, e é o **mesmo tapete**, com a mesma mancha no mesmo lugar.

```animacao
tapete-da-entrada-cpp
```

## Altura, pedaço e gerente

Copie `ruido.h` e `fbm.h` dos artigos da trilha. Duas camadas de ruído decidem a altura: uma faz os morros, outra, bem mais larga, diz onde existe serra.

```cpp terreno.h
#pragma once
#include <algorithm>
#include <cmath>
#include <map>
#include <utility>
#include <vector>
#include "fbm.h"

inline constexpr int lado = 32;                              // metros de cada pedaço

class Relevo {
  Perlin ruido;
 public:
  explicit Relevo(std::uint32_t semente) : ruido(semente) {}
  float em(float x, float z) const {                         // altura em metros; abaixo de 0 é água
    const float morro = fbm(ruido, x / 110, z / 110);
    const float serra = std::max(0.0f, fbm(ruido, x / 400 + 50, z / 400, {.quantas = 2}) + 0.1f);
    return 3 + morro * (16 + serra * 260);
  }
};

struct Pedaco {
  int x = 0, z = 0, salto = 1;                               // salto: metros entre dois pontos
  std::vector<float> alturas;                                // com uma volta a mais, a saia
  int porLado() const { return lado / salto + 3; }
  float metros(int i) const { return float(std::clamp((i - 1) * salto, 0, lado)); }
  float em(int i, int j) const { return alturas[std::size_t(j * porLado() + i)]; }
  int triangulos() const { return 2 * (porLado() - 1) * (porLado() - 1); }
};
inline Pedaco gerar(const Relevo& r, int x, int z, int salto) {
  Pedaco p{x, z, salto, {}};
  const int n = p.porLado();
  for (int j = 0; j < n; ++j)
    for (int i = 0; i < n; ++i) {
      const bool saia = i == 0 || j == 0 || i == n - 1 || j == n - 1;
      p.alturas.push_back(r.em(float(x * lado) + p.metros(i), float(z * lado) + p.metros(j)) - (saia ? 6.0f : 0.0f));
    }
  return p;
}

class Gerente {
  const Relevo& relevo;
 public:
  std::map<std::pair<int, int>, Pedaco> pedacos;
  int raio = 6;
  explicit Gerente(const Relevo& r) : relevo(r) {}
  int seguir(float x, float z, int limite) {                 // devolve quantos fez agora
    const int cx = int(std::floor(x / lado)), cz = int(std::floor(z / lado));
    auto longe = [&](int a, int b) { return std::max(std::abs(a - cx), std::abs(b - cz)); };
    std::erase_if(pedacos, [&](const auto& p) { return longe(p.first.first, p.first.second) > raio + 1; });
    int feitos = 0;
    for (int d = 0; d <= raio; ++d)                          // do mais perto para o mais longe
      for (int j = cz - d; j <= cz + d; ++j)
        for (int i = cx - d; i <= cx + d; ++i) {
          const int salto = d < 2 ? 1 : d < 4 ? 2 : 4;
          const auto tem = pedacos.find({i, j});
          if (longe(i, j) != d || (tem != pedacos.end() && tem->second.salto == salto)) continue;
          if (feitos == limite) return feitos;
          pedacos.insert_or_assign({i, j}, gerar(relevo, i, j, salto));
          ++feitos;
        }
    return feitos;
  }
};
```

Dois cuidados evitam travadinhas. O `limite` espalha o trabalho por vários quadros, começando por perto. E um pedaço só sai da memória **um passo além** do raio. Sem essa folga, quem anda em cima da divisa faria e desfaria a mesma fileira sem parar.

## As provas

```cpp teste.cpp
#include <cassert>
#include <print>
#include "terreno.h"

int main() {
  const Relevo r(2026);
  const Pedaco a = gerar(r, 0, 0, 1), b = gerar(r, 1, 0, 4);                    // vizinhos, detalhes diferentes
  for (int m = 0; m <= lado; m += 4) assert(a.em(lado + 1, m + 1) == b.em(1, m / 4 + 1));
  std::println("bordas casam nos pontos em comum");

  Gerente g(r);
  while (g.seguir(0, 0, 4) > 0) {}
  const auto antes = g.pedacos;
  long triangulos = 0;
  for (const auto& [_, p] : antes) triangulos += p.triangulos();
  std::println("{} pedaços, {} triângulos; sem níveis de detalhe seriam {}", antes.size(), triangulos, long(antes.size()) * a.triangulos());

  int feitos = 0;
  std::size_t maximo = 0;
  for (int q = 0; q < 6000; ++q) {                           // 50 segundos indo e 50 voltando, a 20 metros por segundo
    const float x = float(q < 3000 ? q : 6000 - q) / 3;
    feitos += g.seguir(x, 0, 4);
    maximo = std::max(maximo, g.pedacos.size());
  }
  while (g.seguir(0, 0, 4) > 0) {}
  bool igual = true;
  for (const auto& [onde, p] : antes) igual &= g.pedacos.at(onde).alturas == p.alturas;
  std::println("1 km e volta: {} feitos, no máximo {} na memória; o começo está {}", feitos, maximo, igual ? "igual" : "diferente");
}
```

O resultado:

```text saída
bordas casam nos pontos em comum
169 pedaços, 70728 triângulos; sem níveis de detalhe seriam 390728
1 km e volta: 2033 feitos, no máximo 182 na memória; o começo está igual
```

## A paisagem

O `desenhista.h` é o do renderizador, sem mudar uma linha. A cor vem da altura e da inclinação: água, areia, grama, pedra e neve. Com a distância, tudo puxa para a cor do céu, que é a [neblina](/conceitos/ceu-neblina-e-agua).

```cpp paisagem.cpp
#include "desenhista.h"
#include "terreno.h"

int main() {
  const Relevo r(2026);
  Gerente g(r);
  g.raio = 12;
  g.seguir(0, 0, 9999);
  Tela t(320, 180);
  const V3 ceu{0.45f, 0.65f, 0.9f}, luz{-0.6f, 0.64f, -0.48f};
  std::ranges::fill(t.cor, ceu);
  const V3 olho{0, std::max(0.0f, r.em(0, 0)) + 14, 0};
  for (const auto& [_, p] : g.pedacos)
    for (int j = 0; j + 1 < p.porLado(); ++j)
      for (int i = 0; i + 1 < p.porLado(); ++i) {
        auto canto = [&](int a, int b) { return V3{float(p.x * lado) + p.metros(a), std::max(0.0f, p.em(a, b)), float(p.z * lado) + p.metros(b)}; };
        const V3 c[4] = {canto(i, j), canto(i, j + 1), canto(i + 1, j + 1), canto(i + 1, j)};
        for (std::array<V3, 3> tri : {std::array{c[0], c[1], c[2]}, std::array{c[0], c[2], c[3]}}) {
          const V3 lados = tri[1] - tri[0], outro = tri[2] - tri[0];
          const V3 n = std::abs(lados.x * outro.z - lados.z * outro.x) < 0.01f ? V3{0, 1, 0} : emPe(lados, outro);
          const float y = tri[0].y;
          V3 cor = y <= 0 ? V3{0.05f, 0.2f, 0.5f} : y < 1.5f ? V3{0.7f, 0.6f, 0.35f} : n.y < 0.75f ? V3{0.3f, 0.28f, 0.27f} : y > 38 ? V3{0.9f, 0.9f, 0.95f} : V3{0.15f, 0.4f, 0.1f};
          cor = cor * (0.3f + 0.7f * std::max(0.0f, escalar(n, luz)));
          for (V3& v : tri) v = baixar(v - olho, 0.1f);
          if (std::ranges::any_of(tri, [](V3 v) { return v.z < 0.5f; })) continue;
          const float nevoa = std::min(1.0f, tri[0].z / 400);
          t.triangulo(tri, cor * (1 - nevoa * nevoa) + ceu * (nevoa * nevoa), 1.4f);
        }
      }
  t.gravar("paisagem.ppm");
}
```

O resultado:

```text saída
################################################################
===++++++*************************+++++++*+++++++++++++*********
=++++++*++++++===+==========++++++++++====++++++++++++++++++++++
======+=====================++++++++++++++========++**++**#*****
====================++++====+++++++++++++++============++++*****
----------===++=++++==+++++++++++=======+++++================+++
------===+++++==+++===+++++++++++++++++=======+=========++======
--==++++++++++++++====++++++++++++++++++++=================++===
++****+++++++++++====+++++++++++++++++++++++==================+=
+++**++++++++++++=++++++++++++++++++++++++++++=====---==========
```

Em texto a cor se perde. Aberta em um visor de imagens, `paisagem.ppm` mostra um morro verde na frente, um lago com praia à esquerda e mais terra sumindo na neblina.

> [!atencao] Mundo que muda sozinho
>
> Trocar qualquer número da conta de altura muda **todos** os mundos já jogados: a casa do jogador acorda debaixo da terra. Grave no save a semente **e** a versão do gerador, e mantenha a conta antiga no código para quem começou nela.
