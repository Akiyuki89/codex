> [!definicao]
>
> **GOAP** vem de *Goal-Oriented Action Planning*: planejar ações a partir de um objetivo. Você entrega ao inimigo uma caixa de ações, cada uma com **o que precisa** e **o que muda**. Ele recebe um objetivo e **monta sozinho** a sequência.

> [!analogia] Café sem pó
>
> Você quer **café pronto**. Para isso precisa de água quente e pó. Água quente você consegue: é ferver. Pó acabou. Para ter pó, precisa ir ao mercado. Para ir ao mercado, precisa da carteira. Ninguém escreveu a lista "pegue a carteira, vá ao mercado, ferva a água, passe o café". Ela apareceu porque você sabe **o que cada coisa exige**. Se houvesse pó na lata, a lista seria outra, e mais curta.

```animacao
cafe-sem-po-cpp
```

## As fichas das ações

O aspirador quer pegar o Faísca, que entrou no quarto e fechou a porta. Estas são as fichas:

| Ação | Precisa de | Muda | Custo |
| --- | --- | --- | --- |
| Pegar o Faísca | Estar no quarto | Faísca pego | 1 |
| Entrar no quarto | Porta aberta | Está no quarto | 1 |
| Abrir com a chave | Ter a chave | Porta aberta | 1 |
| Arrombar | Bateria cheia | Porta aberta, **bateria gasta** | 6 |
| Buscar a chave | Saber onde está | Tem a chave | 2 |
| Recarregar | Nada | Bateria cheia | 4 |

O custo é quanto a ação **incomoda**: tempo, risco, barulho. Arrombar funciona, mas é caro.

## O mundo em bits

Cada fato é um sim ou não. Um número inteiro guarda até 32 deles, um por bit. Conferir se uma ação pode ser feita vira uma conta só, como em [bitset e flags](/conceitos/bitset-e-conjuntos-de-flags-em-cpp).

```cpp goap.h
#pragma once
#include <algorithm>
#include <cstdint>
#include <map>
#include <queue>
#include <span>
#include <string>
#include <vector>

using Mundo = std::uint32_t;                      // um bit por fato

struct Acao {
  std::string nome;
  Mundo precisa = 0, liga = 0, desliga = 0;
  int custo = 1;
};

struct Plano { bool achou = false; int custo = 0, examinados = 0; std::vector<std::string> passos; };

// Explora os mundos possíveis, sempre o mais barato primeiro.
inline Plano planejar(Mundo inicio, Mundo objetivo, std::span<const Acao> acoes) {
  struct Veio { int custo; Mundo antes; const Acao* acao; };
  std::map<Mundo, Veio> melhor{{inicio, {0, inicio, nullptr}}};
  using Item = std::pair<int, Mundo>;
  std::priority_queue<Item, std::vector<Item>, std::greater<>> fila;
  fila.push({0, inicio});
  Plano p;

  while (!fila.empty()) {
    auto [custo, mundo] = fila.top();
    fila.pop();
    if (custo > melhor.at(mundo).custo) continue;                // já achamos um jeito mais barato
    ++p.examinados;
    if ((mundo & objetivo) == objetivo) {                        // tudo o que se queria é verdade
      p.achou = true;
      p.custo = custo;
      for (Mundo m = mundo; melhor.at(m).acao; m = melhor.at(m).antes) p.passos.push_back(melhor.at(m).acao->nome);
      std::ranges::reverse(p.passos);
      return p;
    }
    for (const Acao& a : acoes) {
      if ((mundo & a.precisa) != a.precisa) continue;            // falta alguma coisa
      Mundo depois = (mundo | a.liga) & ~a.desliga;
      int total = custo + a.custo;
      auto it = melhor.find(depois);
      if (it == melhor.end() || total < it->second.custo) {
        melhor[depois] = {total, mundo, &a};
        fila.push({total, depois});
      }
    }
  }
  return p;
}
```

Quem já leu sobre [Dijkstra](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo) reconhece o laço. Lá, cada ponto é um lugar do mapa. Aqui, cada ponto é **um mundo possível**, e a estrada entre dois é uma ação.

```cpp main.cpp
#include <print>
#include "goap.h"

enum : Mundo { SabeDaChave = 1, TemChave = 2, PortaAberta = 4, NoQuarto = 8, Pego = 16, Carregado = 32 };

int main() {
  const Acao acoes[]{
      {"pegar o Faísca", NoQuarto, Pego, 0, 1},
      {"entrar no quarto", PortaAberta, NoQuarto, 0, 1},
      {"abrir com a chave", TemChave, PortaAberta, 0, 1},
      {"arrombar", Carregado, PortaAberta, Carregado, 6},
      {"buscar a chave", SabeDaChave, TemChave, 0, 2},
      {"recarregar", 0, Carregado, 0, 4}};

  struct { const char* caso; Mundo m; } casos[]{{"sabe da chave", SabeDaChave},
                                               {"não sabe, carregado", Carregado},
                                               {"não sabe, sem carga", 0},
                                               {"porta já aberta", PortaAberta}};
  for (auto& [caso, mundo] : casos) {
    Plano p = planejar(mundo, Pego, acoes);
    std::println("{} (custo {}, {} mundos examinados)", caso, p.custo, p.examinados);
    for (auto& s : p.passos) std::println("   - {}", s);
  }
  std::println("sem ações: {}", planejar(0, Pego, {}).achou ? "achou" : "não há plano");
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
sabe da chave (custo 5, 6 mundos examinados)
   - buscar a chave
   - abrir com a chave
   - entrar no quarto
   - pegar o Faísca
não sabe, carregado (custo 8, 4 mundos examinados)
   - arrombar
   - entrar no quarto
   - pegar o Faísca
não sabe, sem carga (custo 12, 5 mundos examinados)
   - recarregar
   - arrombar
   - entrar no quarto
   - pegar o Faísca
porta já aberta (custo 2, 3 mundos examinados)
   - entrar no quarto
   - pegar o Faísca
sem ações: não há plano
```

O mesmo objetivo gerou quatro planos. Ninguém programou "se não sabe da chave e está sem carga, recarregue antes de arrombar". A ordem saiu das fichas.

## Seguir o plano, e desistir dele

Ter o plano é metade. Durante a execução, o mundo muda: alguém tranca a porta, a chave some. Antes de cada passo, confira se **o que ele precisa** ainda é verdade. Se não for, planeje de novo a partir do mundo atual.

**Um passo de cada vez**

```fluxo
Confere | O próximo passo ainda pode ser feito?
Executa | Uma ação da engine: andar, tocar animação, usar objeto
Atualiza | O mundo anotado muda
Replaneja | Só se algo saiu diferente do esperado
```

## Vale a pena?

| A favor | Contra |
| --- | --- |
| Ação nova entra em todos os planos sem mexer no resto | Mais difícil prever o que ele fará |
| Inimigos parecem espertos ao improvisar | Um custo mal escolhido gera plano estranho |
| Um conjunto de ações, vários objetivos | Cada plano pesa mais que olhar uma árvore |

O jogo **F.E.A.R.**, de 2005, ficou famoso por usar essa técnica. Os soldados viravam mesas e davam a volta pelo corredor, e boa parte disso vinha de fichas pequenas, combinadas.

Um parente próximo é o **HTN** (rede hierárquica de tarefas). Nele, quem cria o jogo já escreve receitas grandes, quebradas em partes, e o planejador escolhe entre elas. Dá mais controle e menos surpresa.

> [!nao] Mostre o plano
>
> Uma fala curta, "cuidado, ele foi buscar a chave", faz a pessoa **perceber** a esperteza. Sem isso, um plano ótimo parece sorte.

> [!atencao] Fato que nenhuma ação produz
>
> Se o objetivo depende de um bit que ninguém liga, o planejador explora tudo e volta de mãos vazias, todas as vezes. Ao carregar o jogo, confira se cada fato exigido é produzido por alguma ação ou vem do próprio mundo.
