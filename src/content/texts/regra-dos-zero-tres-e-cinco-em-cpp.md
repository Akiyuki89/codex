> [!definicao]
>
> O C++ escreve sozinho cinco funções para cada tipo seu: o **destrutor**, a **cópia** e o **movimento**, estes dois em versão de criar e de atribuir. A **regra dos cinco** diz: se você precisou escrever **uma** delas à mão, precisa pensar nas **cinco**. A **regra do zero** diz como evitar tudo isso.

> [!analogia] O cachorro e a planta de plástico
>
> Quem adota um **cachorro** não pode cuidar só de um pedaço. Assumiu a comida? Assumiu também o passeio, a vacina, o banho e a viagem de férias. Esquecer **um** já dá problema. Quem compra uma **planta de plástico** não assume nada, e a sala fica bonita do mesmo jeito. Na dúvida, compre a planta.

```animacao
cachorro-ou-planta-cpp
```

## As cinco

| | Quando acontece | Escrita |
| --- | --- | --- |
| 1 | O objeto morre | `~Tipo()` |
| 2 | Nasce como cópia: `T b = a;` | `Tipo(const Tipo&)` |
| 3 | Recebe uma cópia por cima: `b = a;` | `Tipo& operator=(const Tipo&)` |
| 4 | Nasce levando: `T b = std::move(a);` | `Tipo(Tipo&&)` |
| 5 | Recebe o que foi levado: `b = std::move(a);` | `Tipo& operator=(Tipo&&)` |

Até 2011 existiam só as três primeiras, e a regra era "dos três".

## O desastre de cuidar só de uma

Esta classe pega memória e a devolve. Parece completa:

```cpp desastre.cpp
#include <print>

struct Mochila {
  int* itens;
  explicit Mochila(int n) : itens(new int[n]{}) {}
  ~Mochila() { delete[] itens; }
};

int main() {
  Mochila a(3);
  Mochila b = a;
  b.itens[0] = 99;
  std::println("a tem {}", a.itens[0]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -g -fsanitize=address desastre.cpp -o desastre && ./desastre
```

```text saída
a tem 99
ERROR: AddressSanitizer: attempting double-free on 0x… in thread T0:
    #1 0x… in Mochila::~Mochila() desastre.cpp:6
    #2 0x… in main desastre.cpp:14
```

Do relatório, ficaram aqui só as linhas principais. São dois problemas de uma vez. Mexer em `b` mudou `a`, porque a cópia pronta copiou **o endereço**, e não os itens. E no fim os dois destrutores devolveram o mesmo bloco: *double-free*.

## O jeito certo, à mão

```cpp cinco.cpp
#include <algorithm>
#include <print>
#include <utility>

class Mochila {
 public:
  explicit Mochila(int n) : tamanho_(n), itens_(new int[n]{}) {}
  ~Mochila() { delete[] itens_; }

  Mochila(const Mochila& outra) : Mochila(outra.tamanho_) {
    std::copy_n(outra.itens_, tamanho_, itens_);
  }

  Mochila(Mochila&& outra) noexcept
      : tamanho_(std::exchange(outra.tamanho_, 0)), itens_(std::exchange(outra.itens_, nullptr)) {}

  Mochila& operator=(Mochila outra) noexcept {
    std::swap(tamanho_, outra.tamanho_);
    std::swap(itens_, outra.itens_);
    return *this;
  }

  int& operator[](int i) { return itens_[i]; }

 private:
  int tamanho_;
  int* itens_;
};

int main() {
  Mochila a(3);
  Mochila b = a;
  b[0] = 99;
  std::println("a tem {}, b tem {}", a[0], b[0]);

  a = b;
  Mochila c = std::move(b);
  std::println("a tem {}, c tem {}", a[0], c[0]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -fsanitize=address cinco.cpp -o cinco && ./cinco
```

```text saída
a tem 0, b tem 99
a tem 99, c tem 99
```

Três detalhes:

- A cópia **pede outro bloco** e copia os itens.
- `std::exchange(x, novo)` devolve o valor antigo e põe o novo. É o "leve e deixe vazio".
- As duas atribuições viraram uma: ela recebe por valor, já copiado ou movido, e **troca** os conteúdos. O antigo vai embora com o parâmetro.

Foram vinte linhas, e cada uma podia estar errada.

## A regra do zero

```cpp zero.cpp
#include <print>
#include <vector>

struct Mochila {
  std::vector<int> itens = std::vector<int>(3);
};

int main() {
  Mochila a;
  Mochila b = a;
  b.itens[0] = 99;
  std::println("a tem {}, b tem {}", a.itens[0], b.itens[0]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra zero.cpp -o zero && ./zero
```

```text saída
a tem 0, b tem 99
```

O `std::vector` já sabe se destruir, copiar e mover. A `Mochila` herda o bom comportamento sem escrever nada. **Este é o objetivo**: que só algumas classes do projeto precisem dos cinco, e todas as outras sejam feitas delas.

## Proibir também é decidir

Uma janela do jogo não deve ser copiada. Diga isso:

```text uma classe que só se move
class Janela {
 public:
  Janela(const Janela&) = delete;
  Janela& operator=(const Janela&) = delete;
  Janela(Janela&&) noexcept = default;
  Janela& operator=(Janela&&) noexcept = default;
  ~Janela() = default;
};
```

```ramos
A sua classe guarda o quê?
Números, textos, listas, outros tipos comuns -> Regra do zero. Não escreva nenhuma
Um unique ptr -> Zero também. Ela vira só móvel, sozinha
Um recurso de biblioteca em C -> Embrulhe em um unique ptr com função de fechar, e volte ao zero
Um recurso cru, sem jeito de embrulhar -> Regra dos cinco
```

> [!nao] Por que noexcept no movimento
>
> Ele promete que mover não lança exceção. Sem a promessa, o `std::vector`, ao crescer, prefere **copiar** os seus itens, para poder voltar atrás se algo der errado. Uma palavra, e a lista fica mais rápida.

> [!atencao] Escrever só o destrutor já muda as coisas
>
> Um `~Tipo()` escrito, mesmo vazio, faz o compilador **não gerar** o movimento. Tudo continua compilando, e onde havia entrega passa a haver cópia. Se precisa do destrutor, por ser virtual, por exemplo, escreva os outros quatro com `= default`.
