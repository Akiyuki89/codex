> [!definicao]
>
> **Type erasure** ("apagar o tipo") é guardar objetos de tipos diferentes em uma **mesma caixa**, da qual só se vê **o que dá para fazer** com eles. O tipo verdadeiro entra, é esquecido pelo lado de fora, e continua lá dentro. Os objetos não precisam herdar de nada.

> [!analogia] O presente embrulhado
>
> Na gincana, a regra é: a caixa pode ter **qualquer coisa que faça barulho**. Pode ser um sino, um pato de borracha, duas colheres. Embrulhadas, todas as caixas são iguais, e com todas se faz o mesmo: **balançar**. O sino não precisou ser fabricado por uma "empresa de coisas de gincana". O que conta é saber fazer barulho.

```animacao
presente-embrulhado-cpp
```

## O problema da herança

Com [funções virtuais](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp), para entrar na lista o tipo precisa herdar de `Desenhavel`. Isso atrapalha quando:

- o tipo vem de uma biblioteca, e você não pode mudá-lo;
- é um tipo pequeno, e você não quer amarrá-lo ao desenho;
- você quer **valores**, que se copiam, e não ponteiros.

## A caixa

```cpp caixa.h
#pragma once
#include <memory>
#include <string>
#include <utility>

class Barulhento {
 public:
  template <class T>
  Barulhento(T coisa) : dentro_(std::make_unique<Embrulho<T>>(std::move(coisa))) {}

  Barulhento(const Barulhento& o) : dentro_(o.dentro_->copiar()) {}
  Barulhento(Barulhento&&) noexcept = default;
  Barulhento& operator=(Barulhento o) noexcept { dentro_ = std::move(o.dentro_); return *this; }

  std::string balancar() const { return dentro_->balancar(); }

 private:
  struct Base {                                        // o que toda caixa sabe fazer
    virtual ~Base() = default;
    virtual std::string balancar() const = 0;
    virtual std::unique_ptr<Base> copiar() const = 0;
  };

  template <class T>
  struct Embrulho final : Base {                       // um embrulho para cada tipo
    T coisa;
    explicit Embrulho(T c) : coisa(std::move(c)) {}
    std::string balancar() const override { return barulho(coisa); }     // função livre, achada pelo tipo
    std::unique_ptr<Base> copiar() const override { return std::make_unique<Embrulho>(*this); }
  };

  std::unique_ptr<Base> dentro_;
};
```

```cpp gincana.cpp
#include <print>
#include <vector>
#include "caixa.h"

struct Sino { int batidas; };                          // tipos comuns, sem herdar de nada
struct Pato {};

std::string barulho(const Sino& s) { std::string r; for (int i = 0; i < s.batidas; ++i) r += "blém "; return r; }
std::string barulho(const Pato&) { return "quéc"; }

int main() {
  std::vector<Barulhento> caixas;
  caixas.push_back(Sino{2});
  caixas.push_back(Pato{});

  auto copia = caixas;                                 // copia o conteúdo de verdade
  copia.push_back(Sino{1});
  for (const auto& c : copia) std::println("{}", c.balancar());
  std::println("originais: {}", caixas.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra gincana.cpp -o gincana && ./gincana
```

```text saída
blém blém 
quéc
blém 
originais: 2
```

`Sino` e `Pato` não conhecem `Barulhento`. A função `barulho` fica fora deles, e pode ser escrita até para um tipo de outra biblioteca. Quem usa a lista não vê ponteiro, nem `new`, nem herança.

## Como funciona

**Ao escrever push_back(Sino{2})**

```fluxo
O construtor template vê o tipo | Aqui, e só aqui, ele sabe que é um Sino
Cria um Embrulho de Sino | Uma classe gerada na hora, filha da Base escondida
Guarda como ponteiro para Base | O tipo foi apagado do lado de fora
balancar() | A chamada virtual volta ao Embrulho certo, que lembra do tipo
```

A virtual não sumiu. Ela foi **para dentro**, e deixou de ser problema de quem cria os tipos.

## Você já usava

| Da biblioteca | A habilidade exigida |
| --- | --- |
| [`std::function`](/conceitos/function-e-callbacks-em-cpp) | Poder ser chamada, e copiada |
| `std::move_only_function` | Poder ser chamada |
| `std::any` | Nenhuma: guarda qualquer coisa copiável, e você precisa adivinhar o tipo para tirar |
| O destruidor do `std::shared_ptr` | Saber se destruir |

Se a habilidade é **uma** função, `std::function<std::string()>` já resolve, sem caixa própria.

## Qual polimorfismo?

| | Tipos novos sem mexer no resto | Precisa herdar | Memória |
| --- | --- | --- | --- |
| Virtual | Sim | Sim | Um ponteiro por objeto, criado à parte |
| [`variant`](/conceitos/visit-e-o-lugar-do-polimorfismo-em-cpp) | Não, a lista é fechada | Não | Junto, do tamanho do maior |
| [CRTP](/conceitos/crtp-e-polimorfismo-estatico-em-cpp) ou template | Sim | Depende | Junto, mas sem lista misturada |
| Type erasure | Sim | Não | Como a virtual, salvo com truques |

O "truque" é guardar objetos pequenos dentro da própria caixa, sem ir ao heap, como faz a `std::function` com capturas curtas. Bibliotecas como a EnTT, com o `poly`, trazem isso pronto.

> [!atencao] O construtor que aceita tudo
>
> Um construtor template sem freio aceita qualquer tipo, e o erro de quem errou aparece lá no fundo da caixa. Ponha um [concept](/conceitos/concepts-em-cpp) na porta, que exija `barulho(t)`. A mensagem passa a dizer o que faltou.
