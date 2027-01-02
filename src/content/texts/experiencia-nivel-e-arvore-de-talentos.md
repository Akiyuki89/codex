> [!definicao]
>
> **Experiência** (XP) é um número que só cresce, conforme a pessoa joga. Ao passar de certas marcas, sobe o **nível**. Os níveis dão pontos, gastos em uma **árvore de talentos**: uma rede de melhorias em que cada uma abre o caminho para as seguintes.

> [!analogia] As faixas do judô
>
> O aluno começa na faixa branca. As primeiras trocas vêm depressa, e isso segura quem está começando. Entre a roxa e a marrom passam **anos**. Ninguém pula da branca para a preta. E a partir de certo ponto os alunos da mesma faixa são **diferentes**: um se especializou em chão, outro em queda. A faixa diz quanto caminharam. O estilo diz por onde.

```animacao
faixas-do-judo-cpp
```

## A curva

Quanto custa ir do nível 5 ao 6? Se for sempre igual, os últimos níveis passam voando, porque a pessoa já ganha mais por minuto. Se crescer demais, ela para. Uma fórmula comum é `base × nível ^ expoente`:

```cpp nivel.h
#pragma once
#include <cmath>

struct Curva {
  double base = 100, expoente = 1.5;
  int maximo = 50;

  int paraSubir(int nivel) const { return int(std::round(base * std::pow(nivel, expoente) / 10) * 10); }   // número redondo

  int nivelCom(long long xp) const {
    int n = 1;
    while (n < maximo && xp >= paraSubir(n)) xp -= paraSubir(n++);
    return n;
  }
};
```

O expoente decide o caráter. O programa transforma pontos em **tempo**, que é o que a pessoa sente, supondo que o ganho por minuto também aumenta com o nível:

```cpp curva.cpp
#include <print>
#include "nivel.h"

int main() {
  std::println("minutos para passar de cada nível");
  std::println("nível     igual   expoente 1,5   expoente 2,5");
  const Curva igual{100, 0}, media{100, 1.5}, forte{100, 2.5};
  double total[3]{};
  for (int n = 1; n < 20; ++n) {
    const double porMinuto = 40 + 15.0 * n;                  // inimigos melhores dão mais
    const double t[] = {igual.paraSubir(n) / porMinuto, media.paraSubir(n) / porMinuto, forte.paraSubir(n) / porMinuto};
    for (int i = 0; i < 3; ++i) total[i] += t[i];
    if (n == 1 || n % 6 == 0 || n == 19) std::println("{:>5}  {:>8.1f}  {:>13.1f}  {:>13.1f}", n, t[0], t[1], t[2]);
  }
  std::println("total  {:>8.1f}  {:>13.1f}  {:>13.1f}", total[0], total[1], total[2]);

  long long xp = 350;
  std::println("com {} de xp: nível {}", xp, media.nivelCom(xp));
  xp += 3000;                                                // um chefe
  std::println("depois do chefe, com {}: nível {}", xp, media.nivelCom(xp));
}
```

```bash
g++ -std=c++23 -Wall -Wextra curva.cpp -o curva && ./curva
```

```text saída
minutos para passar de cada nível
nível     igual   expoente 1,5   expoente 2,5
    1       1.8            1.8            1.8
    6       0.8           11.3           67.8
   12       0.5           18.9          226.7
   18       0.3           24.6          443.4
   19       0.3           25.5          484.2
total      12.9          296.2         3685.8
com 350 de xp: nível 2
depois do chefe, com 3350: nível 6
```

Na primeira coluna os níveis ficam cada vez mais **rápidos**, e subir perde a graça. Na terceira, o nível 19 sozinho leva horas. A do meio cresce devagar.

Guarde só o XP **total**, e calcule o nível a partir dele. Se um dia a curva mudar, os jogos salvos se ajustam sozinhos. O chefe também mostra um detalhe: a pessoa pode subir **vários** níveis de uma vez. Um `if` no lugar do `while` daria só um.

## A árvore

"Duplo pulo" só depois de "salto alto". Cada talento guarda de quem depende:

```cpp talentos.cpp
#include <map>
#include <print>
#include <set>
#include <string>
#include <vector>

struct Talento { int custo; std::vector<std::string> exige; };

class Arvore {
 public:
  explicit Arvore(std::map<std::string, Talento> t) : todos_(std::move(t)) {}

  std::string pegar(const std::string& id, int& pontos) {
    const Talento& t = todos_.at(id);
    if (tem_.contains(id)) return "já tem";
    for (const auto& e : t.exige) if (!tem_.contains(e)) return "antes precisa de " + e;
    if (pontos < t.custo) return "faltam " + std::to_string(t.custo - pontos) + " ponto(s)";
    pontos -= t.custo;
    tem_.insert(id);
    return "ok";
  }
  std::string largar(const std::string& id, int& pontos) {
    if (!tem_.contains(id)) return "não tem";
    for (const auto& outro : tem_)
      for (const auto& e : todos_.at(outro).exige) if (e == id) return outro + " depende dele";
    tem_.erase(id);
    pontos += todos_.at(id).custo;
    return "devolvido";
  }

 private:
  std::map<std::string, Talento> todos_;
  std::set<std::string> tem_;
};

int main() {
  Arvore a({{"salto alto", {1, {}}}, {"pulo duplo", {2, {"salto alto"}}}, {"ímã", {1, {}}}, {"planar", {3, {"pulo duplo", "ímã"}}}});
  int pontos = 5;
  for (const char* id : {"pulo duplo", "salto alto", "pulo duplo", "planar", "ímã", "planar"})
    std::println("pegar {:<11} -> {} (pontos: {})", id, a.pegar(id, pontos), pontos);
  for (const char* id : {"salto alto", "ímã"})
    std::println("largar {:<10} -> {} (pontos: {})", id, a.largar(id, pontos), pontos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra talentos.cpp -o talentos && ./talentos
```

```text saída
pegar pulo duplo  -> antes precisa de salto alto (pontos: 5)
pegar salto alto  -> ok (pontos: 4)
pegar pulo duplo  -> ok (pontos: 2)
pegar planar      -> antes precisa de ímã (pontos: 2)
pegar ímã         -> ok (pontos: 1)
pegar planar      -> faltam 2 ponto(s) (pontos: 1)
largar salto alto -> pulo duplo depende dele (pontos: 1)
largar ímã        -> devolvido (pontos: 2)
```

`planar` exige dois talentos, e por isso a "árvore" é na verdade um **grafo** sem ciclos. O nome pegou mesmo assim.

Se um dia for preciso conferir se a rede tem um ciclo ou um talento inalcançável, o método é o do livro de receitas de [Fabricação](/conceitos/fabricacao-e-receitas-em-jogos).

## Talento bom muda o jeito de jogar

| Talento | O que a pessoa sente |
| --- | --- |
| +2% de dano | Nada |
| +25% de dano nas costas do inimigo | Passa a dar a volta |
| Baterias pegas no ar valem o dobro | Passa a pular mais |
| A arrancada apaga fogo | Resolve um problema de outro jeito |

Números pequenos servem de enchimento. Os que mudam uma **decisão** são os que as pessoas comentam.

## Desfazer

Se a escolha é para sempre, muita gente para o jogo, abre um guia e copia. Deixe refazer, de graça ou por um preço baixo. Experimentando, a pessoa descobre o próprio estilo, e você descobre qual talento ninguém escolhe.

> [!nao] Nível de personagem ou de jogador?
>
> O nível dá a sensação de crescer, e também pode esconder que a pessoa **não** melhorou: venceu porque o número subiu. Jogos de habilidade pura, como plataforma e luta, costumam passar sem níveis. Pergunte o que o seu jogo quer recompensar.

> [!atencao] Subir de nível e ficar mais fraco
>
> Se os inimigos sobem junto com o herói, na mesma proporção, subir não muda nada. Pior: quem gastou os pontos em algo que não é luta fica para trás. Mantenha lugares com dificuldade **fixa**, para a pessoa voltar e sentir a diferença.
