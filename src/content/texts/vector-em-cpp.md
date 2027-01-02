> [!definicao]
>
> **`std::vector<T>`** guarda itens do mesmo tipo **lado a lado**, em ordem, e cresce quando precisa. Chegar a qualquer posição é imediato, e percorrer tudo é o que o processador faz de melhor.

> [!analogia] A prateleira numerada
>
> Na prateleira, os potes ficam encostados, com a posição pintada na madeira: 0, 1, 2, 3. Pedir "o pote 7" é ir direto a ele. Pôr mais um **no fim** é encostar e pronto. Pôr um **no meio** obriga a empurrar todos os da direita, um por um, para abrir espaço.

```animacao
prateleira-numerada-cpp
```

## Uma lista de structs

O básico está em [Primeiro contato com std::vector](/conceitos/primeiro-contato-com-vector-em-cpp). Em jogos, a lista quase sempre é de structs:

```cpp fase.cpp
#include <print>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida = 10;
};

int main() {
  std::vector<Inimigo> fase{{"drone", 10}, {"aspirador", 30}};
  fase.push_back({"chefe", 500});
  fase.emplace_back("caixa");

  for (auto& e : fase) e.vida -= 10;

  for (const auto& e : fase) std::println("{:<10}{:>4}", e.nome, e.vida);
  std::println("primeiro {}, último {}, total {}", fase.front().nome, fase.back().nome, fase.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
drone        0
aspirador   20
chefe      490
caixa        0
primeiro drone, último caixa, total 4
```

- `push_back` recebe um item pronto. `emplace_back` recebe os **ingredientes** e monta o item na própria prateleira.
- `auto&`, com `&`, muda o item de verdade. Sem ele, cada volta mexeria em uma cópia.
- `const auto&` percorre sem copiar e sem deixar mexer. É o padrão para ler.

## Com a posição junto

Às vezes o número da vaga importa. Desde o C++23:

```cpp posicao.cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> mochila{"corda", "chave", "bateria"};
  for (const auto& [i, item] : std::views::enumerate(mochila)) {
    std::println("{}. {}", i + 1, item);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra posicao.cpp -o posicao && ./posicao
```

```text saída
1. corda
2. chave
3. bateria
```

O laço antigo com índice também vale, com um cuidado: `size()` devolve um número **sem sinal**. Em `for (int i = 0; i < v.size(); ++i)` o compilador avisa que você compara tipos diferentes. Escreva `std::ssize(v)`, que devolve com sinal.

## Entrar e sair

```cpp meio.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> v{10, 20, 30};

  v.insert(v.begin() + 1, 15);
  std::println("{}", v);

  v.erase(v.begin());
  std::println("{}", v);

  v.pop_back();
  std::println("{}", v);

  v.append_range(std::vector{1, 2, 3});
  std::println("{}", v);

  v.clear();
  std::println("{} {}", v, v.empty());
}
```

```bash
g++ -std=c++23 -Wall -Wextra meio.cpp -o meio && ./meio
```

```text saída
[10, 15, 20, 30]
[15, 20, 30]
[15, 20]
[15, 20, 1, 2, 3]
[] true
```

`v.begin() + 1` é um **iterador**, um marcador de posição explicado em [Iteradores](/conceitos/iteradores-em-cpp).

| Ação | Custo |
| --- | --- |
| `v[i]`, `front`, `back` | Imediato |
| `push_back`, `pop_back` | Imediato, quase sempre |
| `insert` e `erase` no meio | Desloca todos os que vêm depois |
| Procurar um valor | Olha um por um |

"Quase sempre" porque às vezes a prateleira enche e a lista inteira muda de lugar. Essa mudança é o assunto de [Capacidade e reserve](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp).

## Fora da prateleira

```cpp limite.cpp
#include <print>
#include <stdexcept>
#include <vector>

int main() {
  std::vector<int> v{10, 20, 30};
  try {
    std::println("{}", v.at(7));
  } catch (const std::out_of_range& e) {
    std::println("{}", e.what());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra limite.cpp -o limite && ./limite
```

```text saída
vector::_M_range_check: __n (which is 7) >= this->size() (which is 3)
```

`v[7]` não confere nada: é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Use `at` quando o índice vem de fora. Para os seus próprios laços, `[ ]` com `-D_GLIBCXX_ASSERTIONS` ligado durante o desenvolvimento pega os erros.

## Uma grade em uma lista só

Para o mapa de um jogo, o primeiro impulso é `std::vector<std::vector<char>>`: uma prateleira de prateleiras, cada linha em um canto da memória. Uma lista só, com conta, é mais rápida e mais curta:

```cpp grade.cpp
#include <print>
#include <vector>

int main() {
  const int linhas = 3, colunas = 6;
  std::vector<char> mapa(linhas * colunas, '.');

  mapa[1 * colunas + 2] = 'F';
  mapa[2 * colunas + 5] = 'B';

  for (int l = 0; l < linhas; ++l) {
    for (int c = 0; c < colunas; ++c) std::print("{}", mapa[l * colunas + c]);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra grade.cpp -o grade && ./grade
```

```text saída
......
..F...
.....B
```

`std::vector<char>(18, '.')` com **parênteses** cria 18 itens iguais. Com chaves, seriam dois itens.

> [!nao] Listas e funções
>
> Receba `const std::vector<T>&` para ler. Melhor ainda, um [std::span](/conceitos/array-e-span-em-cpp), que aceita qualquer fileira. Para devolver, devolva por valor: a lista é movida, e não copiada.

> [!atencao] Não mexa na lista que você está percorrendo
>
> `push_back` ou `erase` dentro de um `for (auto& e : lista)` derruba o programa, às vezes só no computador do amigo. Anote o que precisa mudar e mude depois do laço.
