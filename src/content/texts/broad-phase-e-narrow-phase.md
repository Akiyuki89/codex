> [!definicao]
>
> Detectar colisões tem duas etapas. A **broad phase** (fase larga) olha todo mundo depressa e separa os pares que **talvez** se toquem. A **narrow phase** (fase estreita) pega esses poucos pares e faz a conta exata.

> [!analogia] O par da meia
>
> Saiu da máquina uma montanha de meias. Ninguém compara cada meia com todas as outras. Primeiro você separa **por cor**: as azuis em um montinho, as brancas em outro. Só dentro do montinho azul é que vai olhar **o desenho e o tamanho**. A separação por cor é apressada e às vezes junta meias que não formam par. Nunca põe as duas do mesmo par em montes diferentes.

```animacao
meias-por-cor-cpp
```

## O problema é a quantidade de pares

Com 4 objetos há 6 pares. Com 100, há 4.950. Com 1.000, já são **499.500**. A conta é n × (n - 1) ÷ 2: dez vezes mais objetos dão cem vezes mais trabalho.

Em uma sala com mil caixotes, cada um encosta em meia dúzia de vizinhos. Quase todos aqueles pares estão em cantos opostos da sala, e testá-los é tempo jogado fora.

## Um filtro que cabe em vinte linhas

Embrulhe cada objeto em uma caixa alinhada, a AABB. Agora **ordene as caixas pelo começo no eixo x** e percorra a lista. Assim que uma caixa começa depois do fim da atual, todas as seguintes também começam, e dá para parar. O nome é *sort and sweep* (ordenar e varrer).

```cpp fases.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <random>
#include <vector>

struct Bola { float x, y, r; };

bool tocam(const Bola& a, const Bola& b) {                     // narrow: a conta exata
  return std::hypot(a.x - b.x, a.y - b.y) < a.r + b.r;
}

int main() {
  std::mt19937 sorteio(7);
  auto de0a1 = [&] { return float(sorteio()) / 4294967296.0f; };

  for (int n : {200, 1000, 4000}) {
    std::vector<Bola> bolas;
    for (int i = 0; i < n; ++i) bolas.push_back({de0a1() * 200, de0a1() * 200, 0.5f + de0a1()});

    int todos = 0, batidas = 0;
    for (size_t i = 0; i < bolas.size(); ++i)
      for (size_t j = i + 1; j < bolas.size(); ++j) { ++todos; batidas += tocam(bolas[i], bolas[j]); }

    std::ranges::sort(bolas, {}, [](const Bola& b) { return b.x - b.r; });
    int candidatos = 0, achadas = 0;
    for (size_t i = 0; i < bolas.size(); ++i)
      for (size_t j = i + 1; j < bolas.size(); ++j) {
        if (bolas[j].x - bolas[j].r > bolas[i].x + bolas[i].r) break;     // daqui em diante, ninguém
        if (std::abs(bolas[i].y - bolas[j].y) > bolas[i].r + bolas[j].r) continue;
        ++candidatos;                                                     // broad: talvez
        achadas += tocam(bolas[i], bolas[j]);                             // narrow: confere
      }
    std::println("{:>4} bolas: {:>7} pares no total, {:>4} candidatos, {:>4} batidas (confere: {})",
                 n, todos, candidatos, achadas, achadas == batidas);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra fases.cpp -o fases && ./fases
```

```text saída
 200 bolas:   19900 pares no total,    4 candidatos,    3 batidas (confere: true)
1000 bolas:  499500 pares no total,  203 candidatos,  166 batidas (confere: true)
4000 bolas: 7998000 pares no total, 3296 candidatos, 2584 batidas (confere: true)
```

O último campo compara com o jeito bruto: o filtro não perdeu nenhuma batida. E a conta exata, a cara, foi feita em uma fração minúscula dos pares.

Repare que há mais candidatos que batidas. As caixas de duas bolas se cruzam pelas quinas sem que as bolas se encostem. Esse é o erro permitido.

## A regra de ouro do filtro

| O filtro diz | A verdade é | Consequência |
| --- | --- | --- |
| Talvez | Não se tocam | Uma conta a mais. Tudo bem |
| Não | Se tocam | O objeto atravessa a parede. Proibido |

Por isso a caixa do filtro é sempre igual ou **maior** que o objeto. As bibliotecas ainda dão uma margem extra, para a caixa não precisar ser refeita cada vez que o objeto se mexe um milímetro.

## O caminho completo

**Um passo de física**

```fluxo
Embrulhar | Cada forma ganha a sua AABB, no lugar em que está agora
Broad phase | Sai uma lista de pares que talvez se toquem
Filtros do jogo | Descarta pares que não interessam, pelas camadas
Narrow phase | Confere cada par e mede onde e quanto encostou
Resposta | Empurra, freia e quica
```

A etapa dos filtros está em [Camadas de colisão e gatilhos](/conceitos/camadas-de-colisao-e-gatilhos).

## Quando ordenar não resolve

Ordenar por x funciona bem quando os objetos estão espalhados de lado. Em um poço comprido, com mil caixas empilhadas na vertical, todas dividem o mesmo trecho do x e o `break` nunca acontece. Aí entram as estruturas que dividem o espaço nas duas direções, assunto de [Grade uniforme, quadtree e BVH](/conceitos/grade-uniforme-quadtree-e-bvh).

> [!nao] Objetos parados não se testam
>
> Parede com parede nunca gera batida nova. Separar os estáticos dos dinâmicos, e só procurar pares em que pelo menos um se move, costuma cortar mais trabalho que trocar de algoritmo.

> [!atencao] Otimizar antes da hora
>
> Até umas cinquenta formas, os dois laços comuns terminam em microssegundos e não têm defeito onde se esconder. Comece por eles, [meça](/conceitos/medir-antes-de-otimizar-em-cpp) e troque quando o número pedir.
