> [!definicao]
>
> O **`std::generator<T>`**, do C++23, é uma [corrotina](/conceitos/corrotinas-em-cpp) pronta que produz uma **sequência de valores, um por vez**. Cada `co_yield` entrega um valor e pausa a função até alguém pedir o próximo. Uma sequência assim se chama **preguiçosa**: só trabalha quando cobrada.

> [!analogia] O churros feito na hora
>
> O moço do churros não frita trezentos de manhã e empilha. Ele espera o pedido, **frita um**, entrega e fica com a mão na massa, pronto para o seguinte. Se só vierem quatro fregueses, fritou quatro. Ninguém precisa de uma mesa do tamanho da fila que **talvez** venha.

```animacao
churros-na-hora-cpp
```

## Um de cada vez

```cpp churros.cpp
#include <generator>
#include <print>

std::generator<int> ondas() {                     // quantos inimigos em cada onda
  int inimigos = 3;
  while (true) {                                  // não tem fim, e tudo bem
    std::println("    (calculando)");
    co_yield inimigos;
    inimigos += inimigos / 2;
  }
}

int main() {
  int onda = 1;
  for (int n : ondas()) {
    std::println("onda {}: {} inimigos", onda, n);
    if (++onda > 4) break;
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra churros.cpp -o churros && ./churros
```

```text saída
    (calculando)
onda 1: 3 inimigos
    (calculando)
onda 2: 4 inimigos
    (calculando)
onda 3: 6 inimigos
    (calculando)
onda 4: 9 inimigos
```

Um `while (true)` que não trava o programa. Cada conta aparece **logo antes** do uso, e a quinta nunca foi feita.

## Com as views

Um generator é um *range*, e as [views](/conceitos/ranges-e-views-em-cpp) também são preguiçosas. Os dois se encaixam:

```cpp receita.cpp
#include <generator>
#include <print>
#include <ranges>

std::generator<int> primos() {
  for (int n = 2;; ++n) {
    bool primo = true;
    for (int d = 2; d * d <= n; ++d) if (n % d == 0) { primo = false; break; }
    if (primo) co_yield n;
  }
}

int main() {
  namespace v = std::views;
  for (int p : primos() | v::filter([](int p) { return p % 10 == 7; }) | v::take(5)) std::print("{} ", p);
  std::println("");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra receita.cpp -o receita && ./receita
```

```text saída
7 17 37 47 67 
```

"Dos primos, os que terminam em 7, os cinco primeiros." Quem pediu não sabe até que número foi preciso procurar.

## Andar por uma árvore

O caso em que ele brilha é esconder um percurso complicado. Uma cena de jogo é uma árvore: a sala tem uma mesa, a mesa tem um abajur. Com `std::ranges::elements_of`, um generator entrega tudo o que outro produz:

```cpp arvore.cpp
#include <generator>
#include <print>
#include <string>
#include <vector>

struct No { std::string nome; std::vector<No> filhos; };

std::generator<const No&> todos(const No& no) {
  co_yield no;
  for (const No& f : no.filhos) co_yield std::ranges::elements_of(todos(f));
}

int main() {
  No sala{"sala", {{"mesa", {{"abajur", {}}, {"vaso", {}}}}, {"tapete", {}}}};
  for (const No& n : todos(sala)) std::print("{} ", n.nome);
  std::println("");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra arvore.cpp -o arvore && ./arvore
```

```text saída
sala mesa abajur vaso tapete 
```

Quem usa escreve um `for` comum. Sem o generator, seria preciso montar antes uma lista com todos, ou passar uma função para ser chamada em cada um.

## Generator, vetor ou iterador?

| Situação | Melhor |
| --- | --- |
| Poucos valores, usados várias vezes | `std::vector` |
| Muitos valores, e talvez você pare cedo | `std::generator` |
| Não se sabe onde termina | `std::generator` |
| Contêiner seu, usado em todo lugar | [Iterador](/conceitos/iteradores-em-cpp) próprio |
| Laço quente do quadro | Um `for` comum |

O último caso importa. Cada generator pede um bloco de memória ao nascer, e cada valor custa uma ida e volta. É pouco, mas em um laço de um milhão de voltas aparece.

> [!atencao] Ele é gasto ao ser usado
>
> Um generator se percorre **uma vez**. Depois do laço, acabou; para recomeçar, chame a função de novo. E, como toda corrotina, ele guarda só a referência dos parâmetros passados por referência: em `todos(sala)`, a `sala` precisa existir enquanto o laço anda.
