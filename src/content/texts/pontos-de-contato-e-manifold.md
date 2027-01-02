> [!definicao]
>
> Saber que duas formas se tocam não diz **onde**. O **manifold de contato** é a resposta completa: a direção do empurrão, chamada de normal, e a lista dos **pontos** em que houve toque, cada um com a sua profundidade.

> [!analogia] O banquinho e os pés
>
> Apoie um banquinho em **um** pé só: ele roda, tomba e não há força que o segure. Apoie em dois pés, um em cada ponta, e para aquele lado ele não cai mais. Quem segura o banco é a **distância** entre os apoios. Um apoio no meio, por mais forte que seja, não evita o tombo.

```animacao
banquinho-e-os-pes-cpp
```

## Um ponto não segura uma caixa

Uma caixa deitada no chão encosta com o lado inteiro. Não é preciso guardar a linha toda: as **duas pontas** contam a história. Se o programa escolher só um canto por quadro, o empurrão para cima naquele canto faz a caixa girar. No quadro seguinte o outro canto fica mais fundo, e ela gira de volta. É o tremor que denuncia a física feita às pressas.

| Situação | Pontos em 2D |
| --- | --- |
| Bola no chão | 1 |
| Quina de caixa no chão | 1 |
| Caixa deitada | 2 |
| Caixa deitada em 3D | 4 |

## Achar os pontos por recorte

O [SAT](/conceitos/aabb-obb-e-o-teorema-do-eixo-separador) já disse qual é a normal. Daí:

**Do toque aos pontos**

```fluxo
Lado de referência | O lado do primeiro objeto que olha para a normal
Lado que bateu | O lado do outro que mais encara o primeiro
Recorte | Corta fora o que passa das pontas do lado de referência
Filtro | Dos dois pontos que sobram, guarda os que estão abaixo da superfície
```

O exemplo usa o caso mais comum: o chão reto como referência. O recorte vira um limite no x, e a profundidade é o quanto o ponto está abaixo da superfície.

```cpp contatos.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <vector>

struct Vetor { float x, y; };
struct Ponto { Vetor onde; float fundo; };
struct Chao { float esq, dir, topo; };           // a superfície de cima de uma plataforma

std::vector<Ponto> contatos(const Chao& chao, Vetor c, float meia, float ang) {
  const float co = std::cos(ang), se = std::sin(ang);
  Vetor q[4];
  int i = 0;
  for (Vetor l : {Vetor{-meia, -meia}, Vetor{meia, -meia}, Vetor{meia, meia}, Vetor{-meia, meia}})
    q[i++] = {c.x + l.x * co - l.y * se, c.y + l.x * se + l.y * co};

  // O lado que mais encara o chão é o que tem a menor altura média.
  int lado = 0;
  for (int k = 1; k < 4; ++k)
    if (q[k].y + q[(k + 1) % 4].y < q[lado].y + q[(lado + 1) % 4].y - 0.0001f) lado = k;
  Vetor a = q[lado], b = q[(lado + 1) % 4];
  if (a.x > b.x) std::swap(a, b);

  auto emX = [&](float x) {                      // ponto do lado a-b que fica nesse x
    float t = std::abs(b.x - a.x) < 1e-6f ? 0 : (x - a.x) / (b.x - a.x);
    return Vetor{x, a.y + (b.y - a.y) * t};
  };
  std::vector<Ponto> saida;
  for (float x : {std::max(a.x, chao.esq), std::min(b.x, chao.dir)}) {      // recorta
    Vetor p = emX(x);
    if (chao.topo - p.y >= 0) saida.push_back({p, chao.topo - p.y});        // só os de baixo
  }
  return saida;
}

int main() {
  const Chao mesa{0, 4, 1};
  struct Caso { const char* nome; Vetor c; float ang; };
  for (Caso k : {Caso{"deitada", {2, 1.49f}, 0}, Caso{"inclinada", {2, 1.60f}, 0.35f},
                 Caso{"meio para fora", {3.8f, 1.49f}, 0}, Caso{"no ar", {2, 2}, 0}}) {
    auto pontos = contatos(mesa, k.c, 0.5f, k.ang);
    std::print("{:<15} {} ponto(s):", k.nome, pontos.size());
    for (const Ponto& p : pontos) std::print("  x={:.2f} fundo={:.2f}", p.onde.x, p.fundo);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra contatos.cpp -o contatos && ./contatos
```

```text saída
deitada         2 ponto(s):  x=1.50 fundo=0.01  x=2.50 fundo=0.01
inclinada       1 ponto(s):  x=1.70 fundo=0.04
meio para fora  2 ponto(s):  x=3.30 fundo=0.01  x=4.00 fundo=0.01
no ar           0 ponto(s):
```

Confira cada linha com a figura na cabeça. Deitada, a caixa de 1 metro encosta nas duas pontas. Inclinada, só a quina de baixo. Com metade para fora da mesa, o segundo ponto foi **cortado na borda**, em 4: não faz sentido apoiar no ar.

## O que vai dentro do manifold

```cpp
struct Contato {
  Vetor onde;
  float fundo;            // penetração neste ponto
  float esforco = 0;      // quanto este ponto empurrou no último quadro
  int id;                 // "quina 2 com lado 0": para reconhecer no próximo quadro
};

struct Manifold {
  Corpo* a;
  Corpo* b;
  Vetor normal;           // de a para b
  Contato pontos[2];
  int quantos;
};
```

Os campos `esforco` e `id` parecem estranhos agora. Eles existem porque a caixa de hoje está quase no mesmo lugar da de ontem. Se no último quadro cada pé precisou segurar 50, é um ótimo palpite começar com 50 neste. O `id` diz que o pé de agora **é o mesmo** de antes. O ganho aparece em [Empilhar sem tremer](/conceitos/empilhar-sem-tremer-o-solver-iterativo).

> [!nao] O ponto pode não estar encostado
>
> As bibliotecas também guardam pontos que **ainda** não tocaram, a poucos milímetros do chão. Assim a batida é tratada no quadro em que acontece, sem afundar antes. Procure por *speculative contacts*.

> [!atencao] Normal para o lado errado
>
> Metade dos erros de física é uma normal invertida: em vez de separar, o empurrão puxa um objeto para dentro do outro e os dois grudam. Combine uma regra só ("sempre de A para B"), escreva-a no comentário da struct e desenhe a normal na tela enquanto programa.
