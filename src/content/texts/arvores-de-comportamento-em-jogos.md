> [!definicao]
>
> Uma **árvore de comportamento** (em inglês, *behavior tree*) organiza as ações do personagem em galhos, por **ordem de preferência**. A cada decisão ela é lida do topo. O primeiro galho que puder ser feito é feito. As ações ficam nas pontas, e os nós do meio decidem a ordem.

> [!analogia] O caminho da escola, com plano B
>
> De manhã, a mãe tem a lista na cabeça. Plano A, **ônibus**: precisa do cartão, precisa chegar ao ponto, precisa o ônibus vir. Falhou uma dessas, plano B: **carona** com a vizinha. Ela já saiu? Plano C: **a pé**. Dentro de cada plano, todos os passos têm de dar certo. Entre os planos, um resolve.

```animacao
caminho-da-escola-cpp
```

## Os dois nós que mandam

| Nó | Pergunta aos filhos | Dá certo quando | Falha quando |
| --- | --- | --- | --- |
| **Seletor** (`?`) | Um de cada vez, até um servir | O primeiro dá certo | Todos falham |
| **Sequência** (`->`) | Um de cada vez, todos precisam | O último dá certo | O primeiro falha |

Um é o "ou", o outro é o "e". Há uma terceira resposta além de sucesso e falha: **fazendo**. Andar até a tomada leva segundos. O nó responde "fazendo", e a árvore sabe que aquele galho continua ativo.

## A árvore do aspirador

```text
? Aspirador
├── -> Atacar
│     ├── vê o Faísca?
│     └── perseguir
├── -> Recarregar
│     ├── bateria fraca?
│     ├── ir até a tomada
│     └── carregar
└── patrulhar
```

Leia assim: se vê o Faísca, persegue. Senão, se a bateria está fraca, vai recarregar. Senão, patrulha. O galho mais à esquerda é o mais importante.

```cpp arvore.h
#pragma once
#include <functional>
#include <memory>
#include <string>
#include <utility>
#include <vector>

enum class R { Sucesso, Falha, Fazendo };

inline std::string trilha;                       // quem foi visitado, para mostrar na tela

struct No {
  virtual ~No() = default;
  virtual R rodar() = 0;
};
using Ptr = std::unique_ptr<No>;

struct Folha : No {                              // pergunta ou ação
  std::string nome;
  std::function<R()> f;
  Folha(std::string n, std::function<R()> g) : nome(std::move(n)), f(std::move(g)) {}
  R rodar() override {
    R r = f();
    trilha += nome + (r == R::Sucesso ? " sim; " : r == R::Falha ? " não; " : "...");
    return r;
  }
};

struct Seletor : No {                            // para no primeiro que não falhar
  std::vector<Ptr> filhos;
  R rodar() override {
    for (auto& f : filhos)
      if (R r = f->rodar(); r != R::Falha) return r;
    return R::Falha;
  }
};

struct Sequencia : No {                          // para no primeiro que não der certo
  std::vector<Ptr> filhos;
  R rodar() override {
    for (auto& f : filhos)
      if (R r = f->rodar(); r != R::Sucesso) return r;
    return R::Sucesso;
  }
};

template <class T, class... F>
Ptr grupo(F... filhos) {
  auto g = std::make_unique<T>();
  (g->filhos.push_back(std::move(filhos)), ...);
  return g;
}
inline Ptr acao(std::string n, std::function<R()> f) { return std::make_unique<Folha>(std::move(n), std::move(f)); }
inline Ptr se(std::string n, std::function<bool()> f) {
  return acao(std::move(n), [f] { return f() ? R::Sucesso : R::Falha; });
}
```

Com as peças prontas, a árvore é montada na mesma forma do desenho:

```cpp main.cpp
#include <cstdlib>
#include <print>
#include "arvore.h"

int main() {
  int x = 5, bateria = 5;                        // a tomada fica em 0
  bool ve = false;

  Ptr raiz = grupo<Seletor>(
      grupo<Sequencia>(se("vê?", [&] { return ve; }),
                       acao("perseguir", [&] { ++x; --bateria; return R::Fazendo; })),
      grupo<Sequencia>(se("fraca?", [&] { return bateria < 4; }),
                       acao("ir à tomada", [&] { if (x > 0) --x; return x == 0 ? R::Sucesso : R::Fazendo; }),
                       acao("carregar", [&] { bateria += 5; return R::Sucesso; })),
      acao("patrulhar", [&] { --bateria; return R::Fazendo; }));

  for (int i = 1; i <= 10; ++i) {
    ve = i == 4;                                 // o Faísca aparece só na quarta decisão
    trilha.clear();
    raiz->rodar();
    std::println("{:>2}: {:<52} x={} bateria={}", i, trilha, x, bateria);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
 1: vê? não; fraca? não; patrulhar...                    x=5 bateria=4
 2: vê? não; fraca? não; patrulhar...                    x=5 bateria=3
 3: vê? não; fraca? sim; ir à tomada...                  x=4 bateria=3
 4: vê? sim; perseguir...                                x=5 bateria=2
 5: vê? não; fraca? sim; ir à tomada...                  x=4 bateria=2
 6: vê? não; fraca? sim; ir à tomada...                  x=3 bateria=2
 7: vê? não; fraca? sim; ir à tomada...                  x=2 bateria=2
 8: vê? não; fraca? sim; ir à tomada...                  x=1 bateria=2
 9: vê? não; fraca? sim; ir à tomada sim; carregar sim;  x=0 bateria=7
10: vê? não; fraca? não; patrulhar...                    x=0 bateria=6
```

Na decisão 4 o aspirador ia para a tomada e **largou tudo** para perseguir. Ninguém escreveu essa troca. Como a árvore é lida do topo, o galho mais importante sempre tem a chance de interromper. Na decisão 5, sem o Faísca, ele retomou o caminho da tomada sozinho. Na 9 ele chegou, e a sequência avançou para "carregar" no mesmo instante.

## Os enfeites: decoradores

Um **decorador** é um nó com um filho só, que muda a resposta ou o ritmo dele:

| Decorador | Efeito |
| --- | --- |
| Inverter | Sucesso vira falha, e o contrário |
| Repetir | Roda o filho várias vezes |
| Espera | Depois de rodar, só aceita de novo após alguns segundos |
| Limite de tempo | Se demorar demais, conta como falha |

Há também o nó **paralelo**, que roda dois filhos juntos: andar **e** olhar em volta.

## Para quem cria a fase

O maior ganho é de trabalho em equipe. A árvore pode ser guardada em um arquivo e montada em um editor visual, com caixinhas. A Unreal traz esse editor pronto, assunto de [Behavior Trees na Unreal](/conceitos/behavior-trees-na-unreal). Lá, um detalhe muda: a árvore não é relida do topo em toda decisão. Ela espera um aviso de mudança no [blackboard](/conceitos/blackboard-a-memoria-compartilhada), o que economiza processador.

Onde guardar "onde vi o Faísca pela última vez"? Fora da árvore, no próprio blackboard. Assim a mesma árvore serve a cem aspiradores, cada um com a sua memória.

> [!nao] Árvore ou máquina?
>
> Máquina de estados combina com poucas situações bem separadas, como porta aberta e fechada. Árvore combina com muitas ações e prioridades. Muitos jogos usam as duas: a árvore decide, e cada ação tem uma máquina pequena dentro.

> [!atencao] Ação que esquece de responder "fazendo"
>
> Uma ação longa que devolve "sucesso" no primeiro passo faz a sequência pular para a próxima. O aspirador "carrega" no meio do corredor. Devolva sucesso somente quando o trabalho **terminou**.
