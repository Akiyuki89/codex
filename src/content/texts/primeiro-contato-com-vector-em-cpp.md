> [!definicao]
>
> **`std::vector`** é uma lista de itens do mesmo tipo que **cresce e encolhe** enquanto o programa roda. Entre `<` e `>` você diz o tipo dos itens: `std::vector<int>`, `std::vector<std::string>`. É o recipiente mais usado do C++.

> [!analogia] O trem de carga
>
> Um trem sai da estação com três vagões, todos do mesmo tipo. Chegou mais carga? **Engata outro vagão no fim**. Descarregou o último? **Desengata**. O maquinista sempre sabe quantos vagões leva, e, como estão em fila e numerados, ir direto ao quinto é imediato.

```animacao
trem-de-carga-cpp
```

## Engatar e desengatar

```cpp trem.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> cargas{80, 55};

  cargas.push_back(90);
  std::println("{} itens: {}", cargas.size(), cargas);

  cargas[0] = 100;
  cargas.pop_back();
  std::println("{} itens: {}", cargas.size(), cargas);

  cargas.clear();
  std::println("vazio? {}", cargas.empty());
}
```

```bash
g++ -std=c++23 -Wall -Wextra trem.cpp -o trem && ./trem
```

```text saída
3 itens: [80, 55, 90]
2 itens: [100, 55]
vazio? true
```

O `std::println` do C++23 sabe mostrar uma lista inteira. Com o `std::cout`, você percorre item por item.

## Percorrer

```cpp percorre.cpp
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> itens{"mola", "roda", "antena"};

  for (const auto& item : itens) std::print("{} ", item);
  std::println("");

  for (int i = 0; i < std::ssize(itens); ++i) {
    std::println("{}. {}", i + 1, itens[i]);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra percorre.cpp -o percorre && ./percorre
```

```text saída
mola roda antena 
1. mola
2. roda
3. antena
```

Prefira o primeiro. Use o segundo quando precisar do **número** do item. O `std::ssize` devolve o tamanho com sinal, e assim a comparação com `int i` não gera aviso.

## O item que não existe

```cpp limite.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> v{10, 20, 30};
  try {
    std::println("{}", v.at(7));
  } catch (const std::exception& e) {
    std::println("pego: {}", e.what());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra limite.cpp -o limite && ./limite
```

```text saída
pego: vector::_M_range_check: __n (which is 7) >= this->size() (which is 3)
```

O `.at(7)` confere e lança uma **exceção**, um erro que pode ser tratado. Os colchetes, `v[7]`, **não prometem conferir**: pela regra da linguagem, passar do fim com eles é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Enquanto aprende, use `.at()`.

O GCC 15 dá uma ajuda: compilando **sem otimização**, os colchetes também conferem, e o programa para na hora:

```cpp colchetes.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> v{10, 20, 30};
  int i = 7;
  std::println("{}", v[i]);
}
```

```bash
g++ -std=c++23 colchetes.cpp -o colchetes && ./colchetes
```

```text saída
Assertion '__n < this->size()' failed.
```

Com `-O2`, a versão que vai para as pessoas, essa conferência some. Para mantê-la, acrescente `-D_GLIBCXX_ASSERTIONS` ao comando.

## Uma lista das suas coisas

O tipo dos itens pode ser um que você criou:

```cpp inimigos.cpp
#include <print>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida = 10;
};

int main() {
  std::vector<Inimigo> inimigos{{"aspirador", 30}, {"gato", 5}};
  inimigos.push_back({"vassoura", 12});

  for (auto& e : inimigos) e.vida -= 10;

  std::erase_if(inimigos, [](const Inimigo& e) { return e.vida <= 0; });

  for (const auto& e : inimigos) std::println("{} com {}", e.nome, e.vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra inimigos.cpp -o inimigos && ./inimigos
```

```text saída
aspirador com 20
vassoura com 2
```

O `std::erase_if` tira todos os que respondem "sim" à pergunta. A pergunta é a parte entre `[]` e `}`, uma função sem nome chamada [lambda](/conceitos/lambdas-em-cpp). Por enquanto, copie a forma e troque a condição.

## Chaves ou parênteses

`std::vector<int> v{5, 1}` tem dois itens: 5 e 1. `std::vector<int> v(5, 1)` tem **cinco** itens, todos 1. É a diferença de [inicialização](/conceitos/inicializar-com-chaves-parenteses-e-igual-em-cpp) que mais engana.

## O que cada operação custa

| Operação | Esforço |
| --- | --- |
| `v[i]`, `push_back`, `pop_back` | Quase nenhum |
| Inserir ou tirar do **começo** ou do meio | Empurra todos os que vêm depois |
| Procurar um valor | Olha um por um |

Quando a lista cresce além do espaço reservado, ela se muda inteira para um lugar maior. O que isso provoca está em [Capacidade e reserve](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp).

> [!atencao] Não mexa na lista enquanto a percorre
>
> Um `push_back` ou uma remoção dentro do `for (auto& x : v)` pode mudar a lista de lugar na memória, e o laço continua lendo o endereço antigo. Junte o que há a fazer em outra lista e aplique **depois** do laço.
