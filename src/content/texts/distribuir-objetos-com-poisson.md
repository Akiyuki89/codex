> [!definicao]
>
> A **amostragem de Poisson** (em inglês, *Poisson disk sampling*) espalha pontos ao acaso com uma regra: **nenhum fica mais perto do outro do que uma distância escolhida**, e não sobra buraco onde ainda caberia mais um. É como as árvores de uma mata se distribuem: sem filas e sem encostar.

> [!analogia] As cangas na praia
>
> As pessoas chegam à praia e estendem a canga. Ninguém mediu nada, e não há filas. Mas ninguém põe a canga **em cima da outra**: cada um deixa uns passos de folga. Quando a praia enche, o espaço fica todo ocupado, e mesmo assim continua irregular. Se as cangas caíssem do céu por sorteio, umas cairiam empilhadas e haveria areia vazia do lado.

```animacao
cangas-na-praia-cpp
```

## O algoritmo de Bridson

Testar cada novo ponto contra todos ficaria lento. Robert Bridson publicou em 2007 um método curto e rápido:

1. ponha um ponto em qualquer lugar e marque-o como **ativo**;
2. escolha um ativo e sorteie até 30 candidatos em volta dele, entre uma e duas distâncias;
3. o primeiro candidato que estiver longe de todos é aceito e fica ativo também;
4. se nenhum servir, aquele ponto já está cercado: sai dos ativos;
5. acabaram os ativos, acabou o espaço.

Uma grade diz quem está perto. Com casas de lado igual à distância dividida por √2, cabe **no máximo um** ponto em cada casa, e então cada casa guarda um número só.

```cpp poisson.h
#pragma once
#include <algorithm>
#include <cmath>
#include <random>
#include <vector>

struct Ponto { float x, y; };

inline std::vector<Ponto> espalhar(float largura, float altura, float distancia, unsigned semente) {
  std::mt19937 motor(semente);
  auto sorteio = [&] { return float(motor() >> 8) / 16777216.0f; };          // de 0 até 1
  const float casa = distancia / std::sqrt(2.0f);
  const int colunas = int(largura / casa) + 1, linhas = int(altura / casa) + 1;
  std::vector<int> grade(std::size_t(colunas * linhas), -1), ativos;
  std::vector<Ponto> pontos;

  auto aceitar = [&](Ponto p) {
    grade[std::size_t(int(p.y / casa) * colunas + int(p.x / casa))] = int(pontos.size());
    ativos.push_back(int(pontos.size()));
    pontos.push_back(p);
  };
  auto cabe = [&](Ponto p) {
    if (p.x < 0 || p.y < 0 || p.x >= largura || p.y >= altura) return false;
    const int cx = int(p.x / casa), cy = int(p.y / casa);
    for (int y = std::max(0, cy - 2); y <= std::min(linhas - 1, cy + 2); ++y)
      for (int x = std::max(0, cx - 2); x <= std::min(colunas - 1, cx + 2); ++x)
        if (int i = grade[std::size_t(y * colunas + x)]; i >= 0) {
          const Ponto o = pontos[std::size_t(i)];
          if (std::hypot(o.x - p.x, o.y - p.y) < distancia) return false;
        }
    return true;
  };

  aceitar({largura * sorteio(), altura * sorteio()});
  while (!ativos.empty()) {
    const std::size_t qual = motor() % ativos.size();
    const Ponto centro = pontos[std::size_t(ativos[qual])];
    bool achou = false;
    for (int t = 0; t < 30 && !achou; ++t) {
      const float angulo = sorteio() * 6.2831853f, raio = distancia * (1 + sorteio());
      const Ponto p{centro.x + std::cos(angulo) * raio, centro.y + std::sin(angulo) * raio};
      if (cabe(p)) { aceitar(p); achou = true; }
    }
    if (!achou) { ativos[qual] = ativos.back(); ativos.pop_back(); }         // cercado: sai
  }
  return pontos;
}
```

## Sorteio puro contra Poisson

A mesma quantidade de árvores, dos dois jeitos. O programa mede a menor distância entre vizinhas:

```cpp comparar.cpp
#include <print>
#include <string>
#include "poisson.h"

float menorDistancia(const std::vector<Ponto>& v) {
  float menor = 1e9f;
  for (std::size_t i = 0; i < v.size(); ++i)
    for (std::size_t j = i + 1; j < v.size(); ++j) menor = std::min(menor, std::hypot(v[i].x - v[j].x, v[i].y - v[j].y));
  return menor;
}

int main() {
  const int L = 36, A = 32;
  const auto poisson = espalhar(L, A, 3, 2027);
  std::mt19937 motor(2027);
  std::vector<Ponto> puro;
  for (std::size_t i = 0; i < poisson.size(); ++i) {
    const float x = float(motor() % 3600) / 100, y = float(motor() % 3200) / 100;
    puro.push_back({x, y});
  }

  auto mapa = [&](const std::vector<Ponto>& v) {
    std::vector<std::string> m(A / 2, std::string(L, ' '));                  // cada letra vale 1 por 2
    for (Ponto p : v) {
      char& c = m[std::size_t(p.y / 2)][std::size_t(p.x)];
      c = c == ' ' ? 'o' : '8';                                              // 8: duas no mesmo lugar
    }
    return m;
  };
  const auto a = mapa(puro), b = mapa(poisson);
  std::println("{:<36} | {}", "sorteio puro", "Poisson");
  for (std::size_t i = 0; i < a.size(); ++i) std::println("{} | {}", a[i], b[i]);
  std::println("{} árvores; menor distância: {:.2f} e {:.2f}", poisson.size(), menorDistancia(puro), menorDistancia(poisson));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra comparar.cpp -o comparar && ./comparar
```

```text saída
sorteio puro                         | Poisson
           8 o                    o  |   o      o    o   o      o   o      
 o  8  o          o                o |       o    o         o           o  
             8oo  oo o    o   8      |  o             o  o  o   o   o      
                               oo    |        o      o  o              o  o
     o                   o  o        |   o      o               o  o       
    o                 o           o  |       o    o       o    o      o  o 
                      o     o        |  o       o   o       o       o      
   o          o o          o o 8   8 |  o  o  o        o                o  
                          o   o o    |    o      o  o     o     o    o    o
   o               oo    8   o       |       o        o      o     o    o  
     oo       8o              o  o   |  o         o                o       
              o   o   o  o       o 8 |   o  o        o    o   o       o   o
 8  o                          o     | o        o     o    o    o      o   
      o o              o       o     |     o  o              o     o      o
  o      o o             oo8o      o |  o           o   o             o    
 o    o        o  o  o o   o   o     |      o   o  o  o    o   o  o  o  o  
87 árvores; menor distância: 0.12 e 3.01
```

Do lado esquerdo há árvores uma dentro da outra e clareiras sem motivo. Do lado direito, a menor distância respeita os 3 metros pedidos. Os olhos leem o primeiro como erro e o segundo como mata.

## Distância que varia

Em uma floresta de verdade, o miolo é fechado, e a borda, aberta. Troque a distância fixa por uma que depende do lugar, tirada de um [ruído](/conceitos/ruido-de-perlin-e-simplex) ou da umidade do [bioma](/conceitos/geracao-de-terreno-e-biomas):

```cpp
float distanciaEm(Ponto p) { return 2 + 6 * (1 - umidade(p)); }   // 2 m no úmido, 8 m no seco
```

A grade muda junto. Faça as casas com base na **menor** distância e procure vizinhos até a maior.

## Vários tipos de coisa

Árvore grande pede 6 metros, arbusto 2, pedra 1. Gere **do maior para o menor**, e deixe cada tipo respeitar os anteriores. Se começar pelas pedras, não sobra lugar para as árvores.

| Precisa de | Use |
| --- | --- |
| Árvores, pedras, acampamentos, baús | Poisson |
| Grama, em que ninguém nota o encontro | Casa com [deslocamento](/conceitos/vegetacao-com-instancing-em-jogos), bem mais barato |
| Pomar, postes, lavoura | Filas mesmo |
| Inimigos em grupo | Poisson para os **centros**, e um sorteio curto em volta de cada um |

## Em um mundo por pedaços

Gerado pedaço a pedaço, o algoritmo esquece o vizinho, e duas árvores podem se encostar na divisa. Duas saídas: descontar meia distância em cada borda, o que deixa uma faixa mais rala, ou preparar **um quadrado** de pontos que se encaixa em si mesmo e repeti-lo pelo mundo, com uma peneira por bioma.

> [!nao] Não confunda os Poisson
>
> O nome vem do mesmo matemático, mas a distribuição de Poisson da estatística é outra coisa: conta quantos eventos acontecem em um intervalo. Aqui a palavra que importa é *disk*: cada ponto tem um disco em volta que é só dele.

> [!atencao] O último lugar sem ponto
>
> O algoritmo enche o espaço todo. Se você precisa de exatamente 12 baús, não pare no décimo segundo: todos ficariam perto do início. Gere o conjunto inteiro, embaralhe e pegue os doze primeiros.
