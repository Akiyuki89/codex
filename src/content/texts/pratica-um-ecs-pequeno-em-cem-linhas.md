> [!definicao]
>
> Nesta prática você escreve um [ECS](/conceitos/entity-component-system-ecs) de verdade em um arquivo só: criar e apagar entidades, pôr e tirar componentes e percorrer quem tem uma combinação. É um **conjunto esparso** por tipo, a mesma ideia da [EnTT](/conceitos/ecs-na-pratica-com-entt), com umas cem linhas.

> [!analogia] O armário feito em casa
>
> O armário da loja tem dobradiça macia e cabe em qualquer canto. O que seu Tião montou com a neta tem gaveta que range. Mas ela sabe **onde vai cada parafuso**, e quando a porta do armário comprado emperrou, foi ela quem consertou. Fazer um, uma vez, muda como se olha para todos os outros.

```animacao
armario-feito-em-casa-cpp
```

## O desenho

| Peça | Papel |
| --- | --- |
| `Entidade` | Vaga e versão, em dois números |
| `ListaBase` | O que se faz com uma lista sem saber o tipo: conferir e tirar |
| `Lista<T>` | O [conjunto esparso](/conceitos/arquetipos-e-conjuntos-esparsos) com os valores |
| `Ecs` | Guarda todas as listas e as versões |

A dificuldade é guardar listas de tipos diferentes juntas. Ao apagar uma entidade, é preciso tirá-la de **todas**, sem saber de quais ela participa. Por isso existe a `ListaBase`, com `virtual`. Ela só é usada ao conferir e ao tirar. Os valores são lidos pelo tipo verdadeiro.

## O arquivo

```cpp ecs.h
#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <memory>
#include <utility>
#include <vector>

struct Entidade {
  std::uint32_t vaga = 0, versao = 0;
  bool operator==(const Entidade&) const = default;
};

class Ecs {
  static constexpr std::uint32_t nada = ~0u;

  struct ListaBase {
    std::vector<std::uint32_t> esparsa;             // vaga -> posição, ou nada
    std::vector<Entidade> donas;                    // posição -> entidade
    virtual ~ListaBase() = default;
    virtual void tirar(std::uint32_t vaga) = 0;
    bool tem(std::uint32_t v) const { return v < esparsa.size() && esparsa[v] != nada; }
  };

  template <class T>
  struct Lista : ListaBase {
    std::vector<T> valores;

    T& por(Entidade e, T valor) {
      if (e.vaga >= this->esparsa.size()) this->esparsa.resize(e.vaga + 1, nada);
      if (this->tem(e.vaga)) return valores[this->esparsa[e.vaga]] = std::move(valor);   // troca
      this->esparsa[e.vaga] = std::uint32_t(valores.size());
      this->donas.push_back(e);
      return valores.emplace_back(std::move(valor));
    }
    void tirar(std::uint32_t vaga) override {       // o último ocupa o buraco
      const std::uint32_t i = this->esparsa[vaga];
      if (i + 1 != valores.size()) {
        valores[i] = std::move(valores.back());
        this->donas[i] = this->donas.back();
        this->esparsa[this->donas[i].vaga] = i;
      }
      valores.pop_back();
      this->donas.pop_back();
      this->esparsa[vaga] = nada;
    }
  };

  std::vector<std::unique_ptr<ListaBase>> listas;   // uma por tipo de componente
  std::vector<std::uint32_t> versoes, livres;

  static inline std::size_t quantosTipos = 0;
  template <class T>
  static std::size_t numeroDo() { static const std::size_t n = quantosTipos++; return n; }

  template <class T>
  Lista<T>& lista() {
    const std::size_t n = numeroDo<T>();
    if (n >= listas.size()) listas.resize(n + 1);
    if (!listas[n]) listas[n] = std::make_unique<Lista<T>>();
    return static_cast<Lista<T>&>(*listas[n]);
  }

public:
  Entidade criar() {
    if (livres.empty()) { versoes.push_back(0); return {std::uint32_t(versoes.size() - 1), 0}; }
    const std::uint32_t v = livres.back();
    livres.pop_back();
    return {v, versoes[v]};
  }
  bool viva(Entidade e) const { return e.vaga < versoes.size() && versoes[e.vaga] == e.versao; }

  void apagar(Entidade e) {
    if (!viva(e)) return;                           // número antigo: ignora
    for (auto& l : listas) if (l && l->tem(e.vaga)) l->tirar(e.vaga);
    ++versoes[e.vaga];
    livres.push_back(e.vaga);
  }

  template <class T> T& por(Entidade e, T v) { return lista<T>().por(e, std::move(v)); }
  template <class T> bool tem(Entidade e) { return viva(e) && lista<T>().tem(e.vaga); }
  template <class T> void tirar(Entidade e) { if (tem<T>(e)) lista<T>().tirar(e.vaga); }
  template <class T> T* pegar(Entidade e) {
    return tem<T>(e) ? &lista<T>().valores[lista<T>().esparsa[e.vaga]] : nullptr;
  }

  // Chama f(entidade, A&, B&, ...) para quem tem todos.
  template <class... Ts, class F>
  void cada(F f) {
    std::array<ListaBase*, sizeof...(Ts)> todas{&lista<Ts>()...};
    ListaBase& menor = **std::ranges::min_element(todas, {}, [](auto* l) { return l->donas.size(); });
    for (std::size_t i = menor.donas.size(); i-- > 0;) {        // de trás para a frente
      const Entidade e = menor.donas[i];
      if (std::ranges::all_of(todas, [&](auto* l) { return l->tem(e.vaga); }))
        f(e, lista<Ts>().valores[lista<Ts>().esparsa[e.vaga]]...);
    }
  }
};
```

O `wc -l ecs.h` conta 98 linhas. Três trechos merecem uma segunda leitura:

- **`numeroDo<T>()`**: cada tipo recebe um número na primeira vez que aparece, porque a variável `static` dentro de um [template](/conceitos/templates-de-funcao-e-de-classe-em-cpp) existe uma vez **por tipo**.
- **`cada`** escolhe a **menor** lista para andar. Se mil têm posição e três têm veneno, dá três voltas, e não mil.
- **`lista<Ts>()...`** repete a expressão para cada tipo pedido, como nos [pacotes de parâmetros](/conceitos/templates-variadicos-e-fold-expressions-em-cpp).

## Conferir antes de usar

```cpp teste.cpp
#include <print>
#include "ecs.h"

struct Posicao { float x; };
struct Velocidade { float vx; };
struct Veneno { int porPasso; };
struct Vida { int pontos; };

int main() {
  Ecs m;
  std::vector<Entidade> todos;
  for (int i = 0; i < 5; ++i) {
    Entidade e = m.criar();
    m.por(e, Posicao{float(i * 10)});
    m.por(e, Vida{i + 1});
    if (i % 2 == 0) m.por(e, Velocidade{1});
    todos.push_back(e);
  }
  m.por(todos[1], Veneno{5});
  m.por(todos[4], Veneno{5});

  int voltas = 0;
  m.cada<Posicao, Velocidade>([&](Entidade, Posicao& p, Velocidade& v) { p.x += v.vx; ++voltas; });
  std::println("andaram {}", voltas);

  m.cada<Vida, Veneno>([&](Entidade e, Vida& v, Veneno& z) {
    v.pontos -= z.porPasso;
    std::println("envenenado {}: vida {}", e.vaga, v.pontos);
    if (v.pontos <= 0) m.apagar(e);                     // apagar o visitado é permitido
  });

  Entidade novo = m.criar();                            // reaproveita uma vaga
  std::println("nova vaga {}, versão {}", novo.vaga, novo.versao);
  std::println("o antigo dono da vaga vive? {}", m.viva(todos[novo.vaga]) ? "sim" : "não");
  m.apagar(todos[novo.vaga]);                           // pedido com número velho: nada acontece
  std::println("e o novo? {}", m.viva(novo) ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -Wall -Wextra -fsanitize=address,undefined teste.cpp -o teste && ./teste
```

```text saída
andaram 3
envenenado 4: vida 0
envenenado 1: vida -3
nova vaga 1, versão 1
o antigo dono da vaga vive? não
e o novo? sim
```

O `-fsanitize` liga o [fiscal de memória](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido). Ele não reclamou, mesmo com entidades apagadas no meio do laço.

## O que falta para ser "de verdade"

| Falta | Na EnTT |
| --- | --- |
| Excluir: "com A e sem B" | `entt::exclude<B>` |
| Marca sem dados, sem gastar memória | Reconhece structs vazias |
| Aviso quando um componente entra ou sai | `on_construct`, `on_destroy` |
| Conferir erros de uso | Verificações no modo de depuração |

Um bom exercício é a primeira linha: uma versão de `cada` que receba também o que **não** pode ter. Se o seu motor crescer, a continuação está em [Um ECS próprio](/conceitos/ecs-proprio-em-jogos).

> [!atencao] Pôr componente durante o cada
>
> Dentro de `cada<Posicao>`, um `por(outra, Posicao{...})` pode fazer a lista crescer e mudar de endereço. A referência `p` que você tem na mão passa a apontar para memória devolvida. Anote em um vetor e acrescente depois do laço.
