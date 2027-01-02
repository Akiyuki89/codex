> [!definicao]
>
> **`if constexpr`** é um `if` decidido **pelo compilador**. Ele avalia a condição, fica com um dos lados e **descarta** o outro, que não vai para o programa. Dentro de um template, o lado descartado pode até conter código que não serviria para aquele tipo.

> [!analogia] Decidir na planta
>
> Duas casas saem da mesma planta. Uma terá garagem, a outra não. Isso se decide **no papel**, antes do primeiro tijolo. Na casa sem garagem não há um portão trancado: **não existe portão**. Diferente de um interruptor, que fica na parede e alguém aperta todo dia.

```animacao
decidir-na-planta-cpp
```

## O problema

Uma função para mostrar qualquer coisa. Textos ganham aspas, números com vírgula ganham duas casas, listas mostram o tamanho:

```cpp normal.cpp
#include <print>
#include <type_traits>
#include <vector>

template <typename T>
void mostrar(const T& v) {
  if (std::is_arithmetic_v<T>) {
    std::println("número {}", v);
  } else {
    std::println("lista com {} itens", v.size());
  }
}

int main() {
  mostrar(42);
}
```

```bash
g++ -std=c++23 normal.cpp -o normal
```

```text saída
normal.cpp:10:42: error: request for member ‘size’ in ‘v’, which is of non-class type ‘const int’
```

Para o `42`, o caminho do `else` nunca seria percorrido. Mas um `if` comum leva **os dois lados** para o programa, e `v.size()` não existe em um `int`.

## Uma palavra a mais

```cpp certo.cpp
#include <print>
#include <string>
#include <type_traits>
#include <vector>

template <typename T>
void mostrar(const T& v) {
  if constexpr (std::is_floating_point_v<T>) {
    std::println("número com vírgula {:.2f}", v);
  } else if constexpr (std::is_arithmetic_v<T>) {
    std::println("número {}", v);
  } else if constexpr (std::is_same_v<T, std::string>) {
    std::println("texto \"{}\"", v);
  } else {
    std::println("lista com {} itens", v.size());
  }
}

int main() {
  mostrar(42);
  mostrar(3.14159);
  mostrar(std::string("Faísca"));
  mostrar(std::vector<int>{1, 2, 3});
}
```

```bash
g++ -std=c++23 -Wall -Wextra certo.cpp -o certo && ./certo
```

```text saída
número 42
número com vírgula 3.14
texto "Faísca"
lista com 3 itens
```

Saíram quatro versões de `mostrar`, cada uma com **uma linha** de corpo. As perguntas `std::is_...` são [type traits](/conceitos/type-traits-em-cpp): respondem `true` ou `false` sobre um tipo.

Com [especialização](/conceitos/especializacao-de-templates-em-cpp) seriam quatro funções espalhadas. Aqui a regra inteira cabe na tela.

## Perguntar se o tipo sabe fazer

A condição pode ser um `requires`: "se existir um método `nome`, use; senão, siga sem ele":

```cpp sabe.cpp
#include <print>
#include <string>

struct Chefe {
  std::string nome() const { return "Rei Pó"; }
};
struct Caixa {};

template <typename T>
void apresentar(const T& coisa) {
  if constexpr (requires { coisa.nome(); }) {
    std::println("apareceu {}", coisa.nome());
  } else {
    std::println("apareceu alguma coisa");
  }
}

int main() {
  apresentar(Chefe{});
  apresentar(Caixa{});
}
```

```bash
g++ -std=c++23 -Wall -Wextra sabe.cpp -o sabe && ./sabe
```

```text saída
apareceu Rei Pó
apareceu alguma coisa
```

## Ligar e desligar partes do jogo

A versão que vai para as lojas não precisa da tela de depuração. Com uma constante, ela some do programa:

```cpp depurar.cpp
#include <print>

#ifdef LOJA
constexpr bool depurando = false;
#else
constexpr bool depurando = true;
#endif

void quadro(int n) {
  if constexpr (depurando) {
    std::println("[depuração] quadro {}", n);
  }
  std::println("desenhou o quadro {}", n);
}

int main() { quadro(1); }
```

```bash
g++ -std=c++23 -Wall -Wextra depurar.cpp -o depurar && ./depurar
g++ -std=c++23 -Wall -Wextra -DLOJA depurar.cpp -o loja && ./loja
```

```text saída
[depuração] quadro 1
desenhou o quadro 1
desenhou o quadro 1
```

A diferença para um `#ifdef` em volta do trecho: aqui o código de depuração é **sempre conferido** pelo compilador. Um erro de digitação nele aparece mesmo na versão da loja. A condição fica em um lugar só.

## Três ifs parecidos

| | Quem decide | O outro lado |
| --- | --- | --- |
| `if` | O programa, rodando | Fica no programa |
| `if constexpr` | O compilador | Some; em um template, nem precisa servir |
| `#ifdef` | O pré-processador | Nem é lido |

E há um quarto, `if consteval`, que pergunta: "esta conta está sendo feita agora, pelo compilador?". Ele aparece em bibliotecas que têm um jeito lento que funciona ao compilar e um rápido que só funciona rodando.

> [!nao] Só em template o lado some de verdade
>
> Em uma função comum, como a `quadro` acima, o lado descartado não vai para o programa, mas ainda precisa ser código válido. Em um template, o que depende do tipo `T` é ignorado.

> [!atencao] A condição precisa ser conhecida antes
>
> `if constexpr (vida > 0)` com a vida do jogador não compila: o compilador não tem como saber quanta vida haverá no jogo. Se o valor muda enquanto o programa roda, o `if` comum é o certo.
