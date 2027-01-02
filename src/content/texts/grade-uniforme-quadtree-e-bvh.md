> [!definicao]
>
> São três formas de organizar o espaço. Na **grade uniforme**, o mapa é cortado em quadrados do mesmo tamanho. Na **quadtree**, um quadrado lotado se divide em quatro. Na **BVH** (*bounding volume hierarchy*, hierarquia de volumes), quem é agrupado são os objetos, em caixas dentro de caixas.

> [!analogia] As caixas da mudança
>
> No dia da mudança você procura o abridor de latas. Há uma caixa grande escrito **quarto**: nem abre. Outra escrito **cozinha**: abre, e dentro há três menores, **panelas**, **talheres** e **potes**. Vai direto na de talheres. Com duas etiquetas lidas você descartou a casa inteira. Se tudo estivesse solto no chão da sala, seria preciso olhar peça por peça.

```animacao
caixas-da-mudanca-cpp
```

## A grade

É a mais curta de escrever: a posição dividida pelo tamanho da casa diz em que gaveta o objeto fica. O código dela, com a busca nos vizinhos, está em [Spatial Partition](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp).

Ela sofre em dois casos. Se os tamanhos variam muito, o dragão ocupa duzentas casas e a formiga uma. Se o mundo é enorme e quase vazio, sobram gavetas sem ninguém.

## A quadtree

Comece com um quadrado que cobre o mapa. Passou de certo número de objetos? Ele se divide em quatro filhos, e cada objeto desce para o seu. Os filhos lotados se dividem de novo. O desenho abaixo mostra onde ela cortou:

```cpp quadtree.cpp
#include <array>
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Ponto { int x, y; };

class Quadtree {
 public:
  Quadtree(int x, int y, int lado) : x_(x), y_(y), lado_(lado) {}

  void guardar(Ponto p) {
    if (filhos_[0]) return filhos_[qual(p)]->guardar(p);
    pontos_.push_back(p);
    if (pontos_.size() > 2 && lado_ > 2) dividir();
  }

  // Conta quantos estão na área e quantos precisou olhar.
  void buscar(int ax, int ay, int l, int& achou, int& olhou) const {
    if (ax >= x_ + lado_ || ax + l <= x_ || ay >= y_ + lado_ || ay + l <= y_) return;  // longe: corta tudo
    for (Ponto p : pontos_) {
      ++olhou;
      if (p.x >= ax && p.x < ax + l && p.y >= ay && p.y < ay + l) ++achou;
    }
    if (filhos_[0]) for (const auto& f : filhos_) f->buscar(ax, ay, l, achou, olhou);
  }

  void desenhar(std::vector<std::string>& m) const {
    for (int i = 0; i < lado_; ++i) m[size_t(y_)][size_t(2 * (x_ + i))] = m[size_t(y_)][size_t(2 * (x_ + i) + 1)] = '-';
    for (int i = 0; i < lado_; ++i) m[size_t(y_ + i)][size_t(2 * x_)] = '|';
    if (filhos_[0]) for (const auto& f : filhos_) f->desenhar(m);
  }

 private:
  size_t qual(Ponto p) const { int m = lado_ / 2; return size_t((p.x >= x_ + m) + 2 * (p.y >= y_ + m)); }
  void dividir() {
    int m = lado_ / 2;
    for (size_t i = 0; i < 4; ++i)
      filhos_[i] = std::make_unique<Quadtree>(x_ + m * int(i % 2), y_ + m * int(i / 2), m);
    for (Ponto p : pontos_) filhos_[qual(p)]->guardar(p);
    pontos_.clear();
  }
  int x_, y_, lado_;
  std::vector<Ponto> pontos_;
  std::array<std::unique_ptr<Quadtree>, 4> filhos_;
};

int main() {
  const std::vector<Ponto> gente{{1, 1}, {3, 2}, {2, 5}, {5, 3}, {1, 3}, {6, 6}, {26, 5}, {13, 26}, {28, 29}, {5, 1}};
  Quadtree arvore(0, 0, 32);
  for (Ponto p : gente) arvore.guardar(p);

  std::vector<std::string> mapa(32, std::string(64, ' '));
  arvore.desenhar(mapa);
  for (Ponto p : gente) mapa[size_t(p.y)][size_t(2 * p.x + 1)] = 'o';
  for (size_t i = 0; i < 32; i += i < 8 ? 1 : 3) std::println("{}", mapa[i]);

  int achou = 0, olhou = 0;
  arvore.buscar(24, 0, 8, achou, olhou);
  std::println("canto direito: achou {}, olhou {} de {}", achou, olhou, gente.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra quadtree.cpp -o quadtree && ./quadtree
```

```text saída
|---|---|-------|---------------|-------------------------------
|  o|   |  o    |               |                               
|---|--o|       |               |                               
|  o|   |  o    |               |                               
|-------|-------|               |                               
|    o  |       |               |                    o          
|       |    o  |               |                               
|       |       |               |                               
|---------------|---------------|                               
|               |               |                               
|               |               |                               
|                               |                               
|                               |                               
|                               |                               
|                          o    |                               
|                               |                        o      
canto direito: achou 1, olhou 1 de 10
```

O canto cheio foi cortado várias vezes; o resto do mapa quase não foi tocado. (As linhas de baixo foram puladas para o desenho caber.) Em 3D a divisão é em oito, e o nome vira **octree**.

## A BVH

Aqui ninguém corta o espaço. Os objetos é que são agrupados, e cada grupo ganha uma caixa justa em volta:

```cpp bvh.cpp
#include <algorithm>
#include <memory>
#include <print>
#include <span>
#include <vector>

struct Caixa {
  float x0, y0, x1, y1;
  bool toca(const Caixa& o) const { return x0 < o.x1 && o.x0 < x1 && y0 < o.y1 && o.y0 < y1; }
};
Caixa juntar(const Caixa& a, const Caixa& b) {
  return {std::min(a.x0, b.x0), std::min(a.y0, b.y0), std::max(a.x1, b.x1), std::max(a.y1, b.y1)};
}

struct No { Caixa caixa; std::unique_ptr<No> esq, dir; };

std::unique_ptr<No> montar(std::span<Caixa> v) {
  auto no = std::make_unique<No>(v[0]);
  for (const Caixa& c : v) no->caixa = juntar(no->caixa, c);
  if (v.size() == 1) return no;
  bool deitada = no->caixa.x1 - no->caixa.x0 > no->caixa.y1 - no->caixa.y0;
  std::ranges::sort(v, {}, [&](const Caixa& c) { return deitada ? c.x0 : c.y0; });    // parte no lado comprido
  no->esq = montar(v.first(v.size() / 2));
  no->dir = montar(v.subspan(v.size() / 2));
  return no;
}

int achou = 0, testes = 0;
void buscar(const No& no, const Caixa& q) {
  ++testes;
  if (!no.caixa.toca(q)) return;                 // a caixa de fora não serve: nem abre
  if (!no.esq) { ++achou; return; }
  buscar(*no.esq, q);
  buscar(*no.dir, q);
}

int main() {
  std::vector<Caixa> caixotes;
  for (int i = 0; i < 1024; ++i) { float x = float(i % 32) * 3, y = float(i / 32) * 3; caixotes.push_back({x, y, x + 1, y + 1}); }
  auto raiz = montar(caixotes);
  buscar(*raiz, {40, 40, 46, 46});
  std::println("{} caixotes, {} testes, achou {}", caixotes.size(), testes, achou);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra bvh.cpp -o bvh && ./bvh
```

```text saída
1024 caixotes, 23 testes, achou 4
```

Cada andar da árvore descarta cerca de metade. Com o dobro de objetos, a busca ganha só mais um andar.

## Qual usar

| | Grade | Quadtree / octree | BVH |
| --- | --- | --- | --- |
| Tamanhos parecidos | Ótima | Boa | Boa |
| Tamanhos muito diferentes | Ruim | Média | Ótima |
| Tudo se move a cada quadro | Ótima: refaz barato | Média | Boa, só conserta as caixas |
| Mundo imenso e vazio | Com tabela de espalhamento | Boa | Ótima |
| Raio de tiro e de visão | Média | Boa | Ótima |
| Trabalho para escrever | Pouco | Médio | Maior |

Um jogo de inimigos parecidos em uma arena pede grade. Uma biblioteca de física, que não sabe o que você vai pôr no mundo, escolhe a BVH. A mesma árvore acelera o [ray tracing](/conceitos/ray-tracing-a-ideia) nas placas de vídeo.

> [!atencao] Objeto na fronteira
>
> Na grade e na quadtree, um objeto maior que um ponto pode pisar em duas casas. Se ele for guardado só na casa do centro, o vizinho do outro lado não o encontra, e a batida some de vez em quando. Guarde-o em todas as casas que toca, ou procure também nas vizinhas.
