> [!definicao]
>
> **Fabricar** é trocar um conjunto de itens por outro, segundo uma **receita**. A regra é curta: tem os ingredientes? Gasta e entrega. O trabalho está em volta dela: mostrar o que falta, quantos dá para fazer e o que acontece quando um ingrediente também é fabricado.

> [!analogia] O caderno de receitas da vovó
>
> No caderno está escrito: **lasanha, leva molho, massa e queijo**. Três páginas antes: **molho, leva tomate, cebola e alho**. Quem vai ao mercado não compra "molho"; segue as páginas até chegar ao que se compra. E a vovó confere a despensa **antes** de acender o fogo. Descobrir que falta queijo com a massa já no forno estraga tudo.

```animacao
caderno-de-receitas-da-vovo-cpp
```

## Receitas como dados

```cpp oficina.h
#pragma once
#include <algorithm>
#include <map>
#include <set>
#include <string>
#include <vector>

using Itens = std::map<std::string, int>;        // id -> quantidade
struct Receita { Itens leva; int rende = 1; };
using Livro = std::map<std::string, Receita>;    // o que se fabrica -> como

inline Itens faltando(const Receita& r, const Itens& tem, int vezes = 1) {
  Itens falta;
  for (const auto& [id, n] : r.leva) {
    auto it = tem.find(id);
    int possui = it == tem.end() ? 0 : it->second;
    if (possui < n * vezes) falta[id] = n * vezes - possui;
  }
  return falta;
}

inline int quantasVezes(const Receita& r, const Itens& tem) {
  int menor = 1'000'000;
  for (const auto& [id, n] : r.leva) menor = std::min(menor, tem.contains(id) ? tem.at(id) / n : 0);
  return menor;                                  // o ingrediente mais curto manda
}

inline bool fabricar(const std::string& id, const Livro& livro, Itens& tem) {
  const Receita& r = livro.at(id);
  if (!faltando(r, tem).empty()) return false;   // confere tudo antes
  for (const auto& [i, n] : r.leva) tem[i] -= n;
  tem[id] += r.rende;
  return true;
}

// Desce as páginas até o que não tem receita. "sobras" evita fabricar de novo o que já rendeu a mais.
inline void materiaPrima(const std::string& id, int quero, const Livro& livro, Itens& total, Itens& sobras) {
  int usa = std::min(quero, sobras[id]);
  sobras[id] -= usa;
  quero -= usa;
  if (quero == 0) return;
  auto it = livro.find(id);
  if (it == livro.end()) { total[id] += quero; return; }
  const Receita& r = it->second;
  int vezes = (quero + r.rende - 1) / r.rende;   // arredonda para cima
  sobras[id] += vezes * r.rende - quero;
  for (const auto& [i, n] : r.leva) materiaPrima(i, n * vezes, livro, total, sobras);
}
```

```cpp main.cpp
#include <print>
#include "oficina.h"

void mostrar(const char* titulo, const Itens& itens) {
  std::print("{}:", titulo);
  for (const auto& [id, n] : itens) if (n > 0) std::print(" {} {}", n, id);
  std::println("");
}

int main() {
  const Livro livro{{"lanterna", {{{"lampada", 1}, {"bateria", 2}, {"tubo", 1}}, 1}},
                    {"lampada", {{{"vidro", 1}, {"fio", 2}}, 1}},
                    {"fio", {{{"cobre", 1}}, 3}},
                    {"tubo", {{{"lata", 2}}, 1}}};
  Itens tem{{"lampada", 2}, {"bateria", 5}, {"tubo", 1}, {"lata", 7}};

  std::println("lanternas possíveis agora: {}", quantasVezes(livro.at("lanterna"), tem));
  mostrar("para duas, falta", faltando(livro.at("lanterna"), tem, 2));
  std::println("fabricar tubo: {}", fabricar("tubo", livro, tem) ? "pronto" : "falta algo");
  std::println("lanternas possíveis agora: {}", quantasVezes(livro.at("lanterna"), tem));

  Itens total, sobras;
  materiaPrima("lanterna", 4, livro, total, sobras);
  mostrar("do zero, quatro lanternas pedem", total);
  mostrar("e sobra", sobras);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
lanternas possíveis agora: 1
para duas, falta: 1 tubo
fabricar tubo: pronto
lanternas possíveis agora: 2
do zero, quatro lanternas pedem: 8 bateria 3 cobre 8 lata 4 vidro
e sobra: 1 fio
```

Confira as quatro lanternas à mão. São 4 lâmpadas, cada uma com 2 fios: 8 fios. Cada pedaço de cobre **rende 3**, e por isso 3 cobres dão conta, sobrando um fio. Sem levar em conta o rendimento, o programa pediria 8.

## Diga o que falta

"Não é possível fabricar" não ajuda ninguém. A função `faltando` existe para a tela mostrar cada ingrediente com "2 de 4", em vermelho e com um símbolo ao lado. Um toque no ingrediente que falta abre a receita **dele**. Com isso a pessoa navega pela árvore sem decorar nada.

## Aprender receitas

| Jeito | Efeito |
| --- | --- |
| Todas visíveis desde o início | Claro, pode assustar pela quantidade |
| Aparece quando se pega o primeiro ingrediente | Mostra no ritmo certo |
| Achada em livros e recompensas | Dá valor à exploração |
| A pessoa experimenta combinações | Divertido com poucas; com muitas, todo mundo olha na internet |

## Conferir o livro inteiro

Com trezentas receitas escritas por várias pessoas, aparecem erros que ninguém vê jogando. Um programa curto, rodado a cada mudança, acha os dois piores:

```cpp conferir.cpp
#include <functional>
#include <print>
#include "oficina.h"

int main() {
  const Livro livro{{"martelo", {{{"cabo", 1}, {"cabeca", 1}}, 1}},
                    {"cabo", {{{"madeira", 1}}, 1}},
                    {"cola", {{{"resina", 1}}, 1}},
                    {"resina", {{{"cola", 2}}, 1}}};
  const std::set<std::string> noMundo{"madeira", "cobre"};   // o que se acha pelo chão

  std::set<std::string> abertos;
  std::function<std::string(const std::string&)> problema = [&](const std::string& id) -> std::string {
    if (noMundo.contains(id)) return "";
    if (!livro.contains(id)) return id + " não existe no mundo nem tem receita";
    if (!abertos.insert(id).second) return id + " precisa dele mesmo";
    std::string p;
    for (const auto& [i, n] : livro.at(id).leva) if (p.empty()) p = problema(i);
    abertos.erase(id);
    return p;
  };
  for (const auto& [id, r] : livro) {
    std::string p = problema(id);
    std::println("{:<8} {}", id, p.empty() ? "ok" : p);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
cabo     ok
cola     cola precisa dele mesmo
martelo  cabeca não existe no mundo nem tem receita
resina   resina precisa dele mesmo
```

O conjunto `abertos` guarda as páginas que estão sendo lidas. Voltar a uma delas significa um ciclo: a cola pede resina, que pede cola. Sem essa conferência, a [recursão](/conceitos/recursao-e-a-pilha-de-chamadas-em-cpp) nunca terminaria.

> [!nao] Receita também é economia
>
> Se fabricar custa 10 moedas em ingredientes e o resultado se vende por 15, alguém vai fabricar e vender até ficar rico. Compare o preço da matéria-prima com o do produto em toda receita. É assunto de [Economia, loja e saque](/conceitos/economia-loja-e-saque).

> [!atencao] Fabricar demora
>
> Se cada item leva cinco segundos, guarde o pedido na **bancada**, e não na tela aberta. Os ingredientes saem no começo, e um pedido cancelado os devolve. Fechar a janela no meio não pode fazê-los sumir.
