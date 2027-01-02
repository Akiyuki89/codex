> [!definicao]
>
> Um **range** é qualquer coisa que se percorre: um `vector`, um `map`, um pedaço de texto. Uma **view** é uma **camada por cima** dele, que filtra ou transforma cada item **na hora em que é pedido**. Com a barra `|`, encaixa-se uma na outra.

> [!analogia] O filtro na torneira
>
> A água da caixa passa por um **filtro de barro**, depois por um de **carvão**, e sai na torneira. Ninguém filtra a caixa inteira para encher um copo. Abriu a torneira, a água daquele copo atravessa os dois. Fechou, para tudo. A água da caixa continua a mesma, e os filtros não guardam nada.

```animacao
filtro-na-torneira-cpp
```

## A primeira corrente

Os nomes dos três primeiros inimigos vivos:

```cpp corrente.cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

struct Inimigo { std::string nome; int vida; };

int main() {
  std::vector<Inimigo> fase{{"drone", 10}, {"caixa", 0}, {"aspirador", 30},
                            {"barril", 0}, {"chefe", 500}, {"robô", 20}};

  auto nomes = fase
             | std::views::filter([](const Inimigo& e) { return e.vida > 0; })
             | std::views::transform(&Inimigo::nome)
             | std::views::take(3);

  for (const auto& nome : nomes) std::println("{}", nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra corrente.cpp -o corrente && ./corrente
```

```text saída
drone
aspirador
chefe
```

Lê-se de cima para baixo: pegue a fase, **filtre** os vivos, **troque** cada um pelo nome, **pegue** três. Nenhuma lista intermediária foi criada.

## Preguiçosa de propósito

```cpp preguica.cpp
#include <print>
#include <ranges>

int main() {
  auto quadrados = std::views::iota(1)
                 | std::views::transform([](int x) { std::print("[{}²] ", x); return x * x; })
                 | std::views::filter([](int q) { return q % 2 == 0; });

  std::println("a corrente está montada");
  for (int q : quadrados | std::views::take_while([](int q) { return q < 20; })) std::print("{} ", q);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra preguica.cpp -o preguica && ./preguica
```

```text saída
a corrente está montada
[1²] [2²] [2²] [2²] 4 [3²] [4²] [4²] [4²] 16 [5²] [6²] [6²] 
```

`views::iota(1)` é a sequência 1, 2, 3... **sem fim**. Isso só funciona porque nada é calculado antes da hora. A frase "está montada" saiu antes da primeira conta.

Repare que `2²` e `4²` aparecem **três vezes**. O `filter` calculou o item para decidir, o `take_while` pediu de novo para comparar, e o `for`, para mostrar. Ninguém guardou a resposta. Se a transformação for cara, ponha o `filter` **antes** do `transform`.

## Guardar o resultado

Para devolver de uma função ou usar muitas vezes, transforme em contêiner:

```cpp guardar.cpp
#include <algorithm>
#include <print>
#include <ranges>
#include <string>
#include <vector>

int main() {
  std::string linha = "chave;bateria;corda";

  auto itens = linha
             | std::views::split(';')
             | std::ranges::to<std::vector<std::string>>();

  std::ranges::sort(itens);
  std::println("{}", itens);
}
```

```bash
g++ -std=c++23 -Wall -Wextra guardar.cpp -o guardar && ./guardar
```

```text saída
["bateria", "chave", "corda"]
```

`std::ranges::to` é do C++23. E uma lista de textos cortada por `;` coube em uma expressão.

## As que mais ajudam

```cpp uteis.cpp
#include <print>
#include <ranges>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> nomes{"Nina", "Beto", "Caio", "Duda"};
  std::vector<int> pontos{300, 500, 120, 300};

  for (const auto& [nome, p] : std::views::zip(nomes, pontos)) std::print("{}={} ", nome, p);
  std::println("");

  for (const auto& [i, nome] : std::views::enumerate(nomes)) std::print("{}º {} ", i + 1, nome);
  std::println("");

  std::println("{}", pontos | std::views::chunk(2));
  std::println("{}", pontos | std::views::drop(1) | std::views::reverse);
  std::println("{}", std::views::cartesian_product(std::views::iota(0, 2), std::views::iota(0, 3)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra uteis.cpp -o uteis && ./uteis
```

```text saída
Nina=300 Beto=500 Caio=120 Duda=300 
1º Nina 2º Beto 3º Caio 4º Duda 
[[300, 500], [120, 300]]
[300, 120, 500]
[(0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (1, 2)]
```

| View | Faz |
| --- | --- |
| `filter`, `transform` | Escolhe; troca cada item |
| `take`, `drop`, `take_while` | Os primeiros; pula os primeiros; enquanto servir |
| `reverse` | De trás para a frente |
| `keys`, `values` | Só as chaves ou os valores de um mapa |
| `iota(a, b)` | Os números de a até antes de b |
| `zip`, `enumerate` | Anda em duas listas juntas; dá o número de cada item |
| `chunk`, `slide` | De n em n; janelas que andam de um em um |
| `split`, `join` | Corta; emenda |
| `cartesian_product` | Todas as combinações: dois laços em um |

## View não é dona

```ramos
O que vou fazer com o resultado?
Percorrer agora, uma vez -> Deixe como view
Percorrer várias vezes, com transformação cara -> Guarde em um contêiner, com a função to
Devolver de uma função -> Contêiner, salvo se os dados viverem fora dela
Ordenar -> Contêiner. View não se ordena
```

Uma view olha para os dados originais. Mudar o `vector` enquanto a percorre tem os mesmos perigos de sempre, listados em [Capacidade e invalidação](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp).

> [!nao] Erros compridos
>
> Um tipo errado no meio da corrente gera mensagens enormes. Monte aos poucos: uma barra, compile, outra barra. E confira se cada lambda recebe o que a anterior entrega.

> [!atencao] Filtrar e mudar ao mesmo tempo
>
> Percorrer `fase | filter(vivo)` e **zerar a vida** dentro do laço muda a resposta do próprio filtro. Para a maioria dos casos isso é proibido pela regra da linguagem. Atualize primeiro, filtre depois.
