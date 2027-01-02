> [!definicao]
>
> **Spatial Partition** ("divisão do espaço") é organizar os objetos pelo **lugar** em que estão. Quem precisa dos vizinhos consulta só as regiões próximas, em vez de perguntar a distância a todos os objetos do mundo.

> [!analogia] O guia de ruas
>
> O guia de papel divide a cidade em **quadrículas**: B4, B5, C4. Para achar uma farmácia perto de você, abra a página B4 e olhe também as vizinhas. Ninguém lê a lista de todas as farmácias da cidade medindo a distância de cada uma. Montar o guia deu trabalho **uma vez**; consultar é imediato.

```animacao
guia-de-ruas-cpp
```

## Por que todos com todos não escala

Com 100 objetos são 10 mil perguntas. Com 1.000, um milhão. Com 10.000, **cem milhões**. Dez vezes mais objetos, cem vezes mais trabalho. Na grade, cada objeto pergunta a uma dúzia, não importa o tamanho da cidade.

## Uma lista só, em ordem de casa

A forma mais direta é um `std::vector` por casa. Ela funciona e espalha a memória. Esta guarda tudo em **uma lista**, com os objetos da casa 0 primeiro, depois os da casa 1, e uma segunda lista diz onde cada casa começa:

```cpp grade.h
#pragma once
#include <algorithm>
#include <span>
#include <vector>

struct Ponto { float x, y; };

class Grade {
 public:
  Grade(float largura, float altura, float casa)
      : casa_(casa), colunas_(int(largura / casa) + 1), linhas_(int(altura / casa) + 1),
        inicio_(colunas_ * linhas_ + 1) {}

  void montar(std::span<const Ponto> p) {
    std::ranges::fill(inicio_, 0);
    for (Ponto q : p) ++inicio_[qual(q) + 1];                        // 1. quantos em cada casa
    for (std::size_t c = 1; c < inicio_.size(); ++c) inicio_[c] += inicio_[c - 1];   // 2. onde começa cada uma
    vaga_.assign(inicio_.begin(), inicio_.end() - 1);
    quem_.resize(p.size());
    for (int i = 0; i < int(p.size()); ++i) quem_[vaga_[qual(p[i])]++] = i;          // 3. cada um no seu trecho
  }

  // Chama f(i) para quem está nas casas que o círculo toca. Pode trazer alguém de fora do círculo.
  template <class F>
  void candidatos(Ponto c, float raio, F f) const {
    int x0 = coluna(c.x - raio), x1 = coluna(c.x + raio);
    for (int y = linha(c.y - raio); y <= linha(c.y + raio); ++y)
      for (int k = inicio_[y * colunas_ + x0]; k < inicio_[y * colunas_ + x1 + 1]; ++k) f(quem_[k]);
  }

 private:
  int coluna(float x) const { return std::clamp(int(x / casa_), 0, colunas_ - 1); }
  int linha(float y) const { return std::clamp(int(y / casa_), 0, linhas_ - 1); }
  int qual(Ponto p) const { return linha(p.y) * colunas_ + coluna(p.x); }

  float casa_;
  int colunas_, linhas_;
  std::vector<int> inicio_, vaga_, quem_;
};
```

Os três passos com cinco objetos nas casas 2, 0, 2, 1, 0:

| Passo | Resultado |
| --- | --- |
| Quantos em cada casa | casa 0: 2, casa 1: 1, casa 2: 2 |
| Onde começa | casa 0 na posição 0, casa 1 na 2, casa 2 na 3 |
| A lista | objetos 1, 4, 3, 0, 2 |

Casas da mesma linha são vizinhas na lista. Por isso `candidatos` lê três casas em um laço só, como **um trecho contínuo**, e o [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp) agradece.

## Conferir e contar

O jeito lento serve de gabarito:

```cpp conferir.cpp
#include <print>
#include <random>
#include "grade.h"

int main() {
  const float lado = 2000, alcance = 20;
  std::mt19937 dado(7);
  std::uniform_real_distribution<float> em(0, lado);
  std::vector<Ponto> p(5000);
  for (auto& q : p) { q.x = em(dado); q.y = em(dado); }
  auto perto = [&](int i, int j) {
    float dx = p[i].x - p[j].x, dy = p[i].y - p[j].y;
    return i != j && dx * dx + dy * dy < alcance * alcance;
  };

  long gabarito = 0;
  for (int i = 0; i < int(p.size()); ++i) for (int j = 0; j < int(p.size()); ++j) gabarito += perto(i, j);
  std::println("todos com todos: {} perguntas, {} vizinhos", p.size() * p.size(), gabarito);

  for (float casa : {5.f, 20.f, 40.f, 200.f}) {
    Grade g(lado, lado, casa);
    g.montar(p);
    long perguntas = 0, achados = 0;
    for (int i = 0; i < int(p.size()); ++i)
      g.candidatos(p[i], alcance, [&](int j) { ++perguntas; achados += perto(i, j); });
    std::println("casa de {:>3}: {:>7} perguntas, {} vizinhos", casa, perguntas, achados);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
todos com todos: 25000000 perguntas, 7662 vizinhos
casa de   5:   17316 perguntas, 7662 vizinhos
casa de  20:   27082 perguntas, 7662 vizinhos
casa de  40:   44092 perguntas, 7662 vizinhos
casa de 200:  350285 perguntas, 7662 vizinhos
```

A resposta é sempre a mesma, e as perguntas caíram de 25 milhões para 27 mil com a casa do tamanho do alcance.

## O tamanho da casa

Casas pequenas trazem menos gente à toa, e obrigam a visitar **mais casas**, quase todas vazias. A de 5 faz poucas perguntas, mas abre até 81 casas por objeto. Casas enormes trazem uma multidão. Um bom começo é o **alcance mais comum** da consulta. Depois, meça.

Se os objetos têm tamanhos muito diferentes, como formigas e navios, uma grade só não serve aos dois.

## Grade ou outra coisa?

```ramos
Como os objetos se espalham?
Por igual, em um mundo de tamanho conhecido -> Grade, como esta
Por igual, em um mundo sem fim -> Hash: a casa vira chave de um mapa
Amontoados em alguns pontos, com desertos no meio -> Quadtree, que divide só onde há gente
Triângulos de um cenário parado -> BVH
```

As três últimas estão em [Grade uniforme, quadtree e BVH](/conceitos/grade-uniforme-quadtree-e-bvh). Na física, essa etapa de achar candidatos se chama [broad phase](/conceitos/broad-phase-e-narrow-phase).

## Refazer ou atualizar?

Parece desperdício montar a grade do zero a cada quadro. São três passadas curtas por listas em sequência. Mover cada objeto de uma casa para outra, com remoções e inserções, costuma dar mais trabalho e mais defeitos. Comece refazendo. Objetos que **nunca** se movem ganham uma grade à parte, montada uma vez.

> [!atencao] O vizinho da casa ao lado
>
> Olhar apenas a própria casa parece funcionar, e perde quem está a um passo, do outro lado da linha. O defeito aparece como "às vezes a bala atravessa". Consulte todas as casas que o **círculo** toca, e confira com o gabarito.
