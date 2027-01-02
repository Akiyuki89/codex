> [!definicao]
>
> Em uma **hierarquia de transformações**, cada objeto guarda onde está **em relação ao pai**: a posição **local**. A posição no mundo, a **global**, é calculada descendo a árvore: a do pai vezes a local do filho.

> [!analogia] O móbile do berço
>
> O móbile tem um eixo no teto. Dele saem dois braços, e em cada braço pendem uma lua e uma estrela. Gire o **eixo**: tudo gira. Gire **um braço**: só os dois dele se mexem. A estrela continua a um palmo do braço, esteja o móbile como estiver. "A um palmo do braço" é a posição local dela.

```animacao
mobile-do-berco-cpp
```

## A conta

A matriz local junta posição, giro e escala, como em [Translação, rotação e escala](/conceitos/translacao-rotacao-e-escala). Descendo a árvore:

global(antena) = global(corpo) × local(antena)

O pai entra **à esquerda**. Quem não tem pai usa a própria local como global.

## Um braço de guindaste

A base pode girar, o braço está preso na ponta dela, e a garra na ponta do braço. Cada peça está 10 pontos à direita da anterior:

```cpp transf.h
#pragma once
#include <cmath>
#include <numbers>

struct V2 { float x = 0, y = 0; };

struct T2 {                                         // giro (c, s) e posição, em 2D
  float c = 1, s = 0, x = 0, y = 0;

  static T2 de(V2 p, float graus = 0) {
    float r = graus * std::numbers::pi_v<float> / 180;
    return {std::cos(r), std::sin(r), p.x, p.y};
  }
  V2 aplicar(V2 p) const { return {c * p.x - s * p.y + x, s * p.x + c * p.y + y}; }

  friend T2 operator*(const T2& a, const T2& b) {   // primeiro b, depois a
    V2 p = a.aplicar({b.x, b.y});
    return {a.c * b.c - a.s * b.s, a.s * b.c + a.c * b.s, p.x, p.y};
  }
  T2 inversa() const { return {c, -s, -(c * x + s * y), s * x - c * y}; }
  float graus() const { return std::atan2(s, c) * 180 / std::numbers::pi_v<float>; }
};
```

Na árvore com ponteiros, calcular pede visitar nó por nó. As engines preferem uma **lista** em que o pai vem sempre antes do filho. Assim uma passada, do começo ao fim, resolve todos:

```cpp guindaste.cpp
#include <print>
#include <string>
#include <vector>
#include "transf.h"

struct Peca {
  std::string nome;
  int pai;                                          // índice na lista; -1 é raiz
  T2 local, global;
};

void calcular(std::vector<Peca>& v) {
  for (Peca& p : v) p.global = p.pai < 0 ? p.local : v[p.pai].global * p.local;
}

void mostrar(const std::vector<Peca>& v, const std::string& titulo) {
  std::println("{}", titulo);
  for (const Peca& p : v)
    std::println("  {:<8} ({:>5.1f}, {:>5.1f})  giro {:>3.0f}", p.nome, p.global.x + 0.0001f, p.global.y + 0.0001f,
                 p.global.graus());
}

int main() {
  std::vector<Peca> g{{"base", -1, T2::de({100, 50}), {}},
                      {"braço", 0, T2::de({10, 0}), {}},
                      {"garra", 1, T2::de({10, 0}), {}},
                      {"caixa", -1, T2::de({100, 80}), {}}};
  calcular(g);
  mostrar(g, "reto:");

  g[0].local = T2::de({100, 50}, 90);               // gira só a base
  calcular(g);
  mostrar(g, "base a 90 graus:");

  g[1].local = T2::de({10, 0}, -90);                // e agora dobra o braço
  calcular(g);
  mostrar(g, "braço dobrado:");

  // A garra pega a caixa: troca de pai sem sair do lugar.
  g[3].local = g[2].global.inversa() * g[3].global;
  g[3].pai = 2;
  calcular(g);
  mostrar(g, "caixa presa na garra:");

  g[0].local = T2::de({100, 50}, 0);                // a base volta; a caixa vai junto
  calcular(g);
  mostrar(g, "base de volta a zero:");
}
```

```bash
g++ -std=c++23 -Wall -Wextra guindaste.cpp -o guindaste && ./guindaste
```

```text saída
reto:
  base     (100.0,  50.0)  giro   0
  braço    (110.0,  50.0)  giro   0
  garra    (120.0,  50.0)  giro   0
  caixa    (100.0,  80.0)  giro   0
base a 90 graus:
  base     (100.0,  50.0)  giro  90
  braço    (100.0,  60.0)  giro  90
  garra    (100.0,  70.0)  giro  90
  caixa    (100.0,  80.0)  giro   0
braço dobrado:
  base     (100.0,  50.0)  giro  90
  braço    (100.0,  60.0)  giro   0
  garra    (110.0,  60.0)  giro   0
  caixa    (100.0,  80.0)  giro   0
caixa presa na garra:
  base     (100.0,  50.0)  giro  90
  braço    (100.0,  60.0)  giro   0
  garra    (110.0,  60.0)  giro   0
  caixa    (100.0,  80.0)  giro   0
base de volta a zero:
  base     (100.0,  50.0)  giro   0
  braço    (110.0,  50.0)  giro -90
  garra    (110.0,  40.0)  giro -90
  caixa    (130.0,  50.0)  giro -90
```

Na segunda parte, só a base recebeu um giro. Braço e garra foram parar em outro lugar, **com os mesmos números locais de antes**. Com o y para baixo, girar 90 graus leva a direita para baixo, e por isso os valores de y cresceram.

(A soma de 0,0001 na impressão evita que um zero apareça como `-0.0`. Não faz parte da conta.)

## Trocar de pai sem pular

Ao pegar a caixa, o pai dela mudou. Se o local ficasse como estava, "100, 80" passaria a ser lido **a partir da garra**, e a caixa saltaria para longe. O número precisa ser refeito:

novo local = inversa(global do novo pai) × global atual

Veja que a caixa não se mexeu quando foi presa, e que acompanhou o guindaste depois. As engines têm essa opção pronta ao trocar de pai, com nomes como "manter a posição no mundo".

## Recalcular só o que mudou

Uma fase tem milhares de objetos, e a maioria é pedra e parede, que não anda. Uma marca de "mudou" evita a conta inútil, na linha da [Dirty Flag](/conceitos/dirty-flag-recalcular-so-o-que-mudou-em-cpp). Como os pais vêm antes, a marca desce na mesma passada:

```cpp
bool mudou = p.sujo || (p.pai >= 0 && v[p.pai].sujo);   // o pai já foi visto
if (mudou) p.global = /* conta */;
p.sujo = mudou;                                          // os filhos vão olhar isto
```

No fim do quadro, limpe todas as marcas.

| Forma de guardar | Vantagem | Preço |
| --- | --- | --- |
| Árvore com ponteiros | Mudar de pai é imediato | Cada nó em um canto da memória |
| Lista, pais antes dos filhos | Uma passada em linha reta, rápida | Trocar de pai pode exigir reordenar a lista |

No exemplo, a caixa já estava depois da garra. Se estivesse antes, a conta dela usaria a garra do quadro passado, e a caixa ficaria um quadro para trás.

> [!nao] Local sem giro
>
> Nem tudo deve herdar tudo. A barra de vida fica presa ao inimigo, mas não pode girar com ele. Herde a posição e ignore o giro, ou desenhe a barra por fora, a partir da posição global.

> [!atencao] Escala no pai
>
> Um pai esticado só para um lado, com um filho girado, deixa o filho torto: retângulos viram losangos. Mantenha escala igual nos eixos em quem tem filhos, e estique apenas as pontas da árvore.
