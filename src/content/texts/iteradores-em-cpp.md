> [!definicao]
>
> Um **iterador** é um marcador de posição. Ele sabe duas coisas: **mostrar o item** onde está, com `*it`, e **ir para o próximo**, com `++it`. Como todo contêiner oferece o seu, o mesmo código percorre um `vector`, uma `list` ou um `map`.

> [!analogia] O marcador de página
>
> A fita do livro marca **onde você parou**. Abrir ali mostra o texto daquela página. Passar a fita adiante leva à seguinte. E depois da última página há a **contracapa**: a fita pode ficar ali, e isso quer dizer "acabou". Não há texto na contracapa para ler.

```animacao
contracapa-do-livro-cpp
```

## O for por dentro

```cpp dentro.cpp
#include <list>
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> mochila{"corda", "chave", "bateria"};

  for (auto it = mochila.begin(); it != mochila.end(); ++it) std::print("{} ", *it);
  std::println("");

  for (const auto& item : mochila) std::print("{} ", item);
  std::println("");

  std::list<int> ligada{1, 2, 3};
  for (auto it = ligada.begin(); it != ligada.end(); ++it) *it *= 10;
  std::println("{}", ligada);
}
```

```bash
g++ -std=c++23 -Wall -Wextra dentro.cpp -o dentro && ./dentro
```

```text saída
corda chave bateria 
corda chave bateria 
[10, 20, 30]
```

Os dois primeiros laços são **a mesma coisa**. O segundo é um atalho para o primeiro. E a `list`, que não tem índice, foi percorrida com a mesma escrita.

**Os três gestos**

```fluxo
begin() | O marcador na primeira página
*it e ++it | Ler esta página, passar para a próxima
it != end() | Ainda não chegou à contracapa
```

`end()` aponta para **depois** do último. Assim uma lista vazia não precisa de tratamento especial: nela, `begin()` já é igual a `end()`.

## Posições como resposta

Muitas funções da biblioteca respondem com um iterador. Ele serve para ler, trocar, inserir ou apagar naquele ponto:

```cpp resposta.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  std::vector<int> v{4, 8, 15, 16, 23};

  auto it = std::ranges::find(v, 15);
  if (it != v.end()) {
    std::println("achei {} na posição {}", *it, it - v.begin());
    *it = 99;
    it = v.erase(it);
    std::println("agora ele aponta para {}", *it);
  }
  std::println("{}", v);

  bool achou = std::ranges::find(v, 1000) != v.end();
  std::println("tem 1000? {}", achou);
}
```

```bash
g++ -std=c++23 -Wall -Wextra resposta.cpp -o resposta && ./resposta
```

```text saída
achei 15 na posição 2
agora ele aponta para 16
[4, 8, 16, 23]
tem 1000? false
```

- "Não achei" é `end()`. Confira antes de usar `*it`.
- `erase` **devolve** o iterador do item seguinte, porque o antigo deixou de valer.
- `it - v.begin()` é a distância em casas. Só funciona em contêineres com índice; para os outros há `std::distance`.

## Andar mais e andar para trás

```cpp andar.cpp
#include <iterator>
#include <map>
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<int> v{10, 20, 30, 40, 50};
  std::println("{} {}", *(v.begin() + 3), *std::prev(v.end()));

  for (auto it = v.rbegin(); it != v.rend(); ++it) std::print("{} ", *it);
  std::println("");

  std::map<std::string, int> m{{"a", 1}, {"b", 2}, {"c", 3}};
  auto terceiro = std::next(m.begin(), 2);
  std::println("{} {}", terceiro->first, terceiro->second);
}
```

```bash
g++ -std=c++23 -Wall -Wextra andar.cpp -o andar && ./andar
```

```text saída
40 50
50 40 30 20 10 
c 3
```

`begin() + 3` pula direto. No `map` isso não existe, e `std::next(it, 2)` anda de um em um. A escrita parece igual, o custo não. Os `rbegin` e `rend` percorrem do fim para o começo.

## Os poderes de cada um

| Categoria | Sabe | Quem dá |
| --- | --- | --- |
| Entrada | Ler uma vez, para a frente | Ler do teclado ou de um arquivo |
| Para a frente | Passar de novo | `forward_list`, `unordered_map` |
| Nos dois sentidos | `--it` | `list`, `map`, `set` |
| Acesso direto | `it + n`, `it - outro`, `<` | `deque` |
| Encostados | Os itens são vizinhos na memória | `vector`, `array`, `string`, ponteiros |

Cada linha inclui os poderes da anterior. Um [ponteiro](/conceitos/aritmetica-de-ponteiros-em-cpp) comum é um iterador da última categoria, e foi dele que veio a escrita com `*` e `++`.

Por isso ordenar uma `std::list` com `std::ranges::sort` não compila: o algoritmo precisa pular de um lado para outro. A lista tem o próprio, `lista.sort()`.

## Quando o marcador perde a página

Trocar o livro de mesa pode estragar o marcador: um `push_back` que muda a lista de lugar invalida todos os iteradores de um `vector`. A tabela completa está em [Capacidade e invalidação](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp). Durante o desenvolvimento, `-D_GLIBCXX_DEBUG` faz o GCC vigiar:

```cpp perdido.cpp
#include <vector>

int main() {
  std::vector<int> v{1, 2, 3};
  auto it = v.begin();
  v.push_back(4);
  return *it;
}
```

```bash
g++ -std=c++23 -D_GLIBCXX_DEBUG perdido.cpp -o perdido && ./perdido
```

```text saída
Error: attempt to dereference a singular iterator.
```

"Singular" é o nome que o GCC dá a um iterador que não aponta mais para nada válido.

> [!nao] Ainda preciso escrever iteradores?
>
> Cada vez menos. O `for` com dois-pontos, os [algoritmos](/conceitos/algoritmos-da-biblioteca-padrao-em-cpp) que recebem a lista inteira e as [views](/conceitos/ranges-e-views-em-cpp) escondem quase todos. Eles continuam aparecendo como **resposta** de buscas e como posição para inserir e apagar.

> [!atencao] begin e end de listas diferentes
>
> `std::sort(a.begin(), b.end())` compila e destrói a memória. O par precisa vir do **mesmo** contêiner. As versões em `std::ranges`, que recebem a lista inteira, tiram essa chance de errar.
