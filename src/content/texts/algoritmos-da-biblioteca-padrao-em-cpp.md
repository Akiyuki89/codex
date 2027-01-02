> [!definicao]
>
> O cabeçalho **`<algorithm>`** traz laços prontos: achar, contar, conferir, copiar, trocar, somar. Você entrega a lista e, quando precisa, uma [lambda](/conceitos/lambdas-em-cpp) com a regra. As versões em **`std::ranges`** são as modernas.

> [!analogia] As máquinas do fundo
>
> No fundo da oficina há máquinas prontas: uma **separa** por tamanho, outra **conta**, outra **lixa todas**. O aprendiz novo faz tudo na mão, com uma faca. Funciona, e cada um faz de um jeito. Com a máquina, a placa na frente já diz o que ela faz, e quem passa entende o trabalho **sem olhar as peças**.

```animacao
maquinas-prontas-cpp
```

## Perguntas

```cpp perguntas.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Inimigo { std::string nome; int vida; double x; };

int main() {
  std::vector<Inimigo> fase{{"drone", 10, 4.0}, {"aspirador", 0, 1.5}, {"chefe", 500, 20.0}};

  auto vivo = [](const Inimigo& e) { return e.vida > 0; };

  std::println("quantos vivos?  {}", std::ranges::count_if(fase, vivo));
  std::println("todos vivos?    {}", std::ranges::all_of(fase, vivo));
  std::println("algum longe?    {}", std::ranges::any_of(fase, [](const auto& e) { return e.x > 10; }));

  auto it = std::ranges::find_if(fase, [](const auto& e) { return e.nome == "chefe"; });
  if (it != fase.end()) std::println("achei o {} em {}", it->nome, it->x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra perguntas.cpp -o perguntas && ./perguntas
```

```text saída
quantos vivos?  2
todos vivos?    false
algum longe?    true
achei o chefe em 20
```

Leia os nomes: conta se, todos são, algum é, acha se. Nenhum `for`, nenhum contador esquecido no zero. E `any_of` para no primeiro "sim", sem olhar o resto.

## Escolher o campo

A maioria aceita, no fim, uma **projeção**: o pedaço do item que interessa.

```cpp campo.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Inimigo { std::string nome; int vida; double x; };

int main() {
  std::vector<Inimigo> fase{{"drone", 10, 4.0}, {"aspirador", 30, 1.5}, {"chefe", 500, 20.0}};

  auto forte = std::ranges::max_element(fase, {}, &Inimigo::vida);
  auto perto = std::ranges::min_element(fase, {}, &Inimigo::x);
  std::println("mais forte: {}, mais perto: {}", forte->nome, perto->nome);

  auto drone = std::ranges::find(fase, "drone", &Inimigo::nome);
  std::println("vida do drone: {}", drone->vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra campo.cpp -o campo && ./campo
```

```text saída
mais forte: chefe, mais perto: aspirador
vida do drone: 10
```

`&Inimigo::vida` quer dizer "o campo vida de um inimigo qualquer". As chaves vazias, `{}`, ocupam o lugar da comparação e dizem "use a normal". Sem a projeção, seria preciso uma lambda comparando `a.vida < b.vida`.

## Mudar e produzir

```cpp mudar.cpp
#include <algorithm>
#include <iterator>
#include <numeric>
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<int> danos{5, 12, 7, 30};

  std::vector<int> dobro(danos.size());
  std::ranges::transform(danos, dobro.begin(), [](int d) { return d * 2; });
  std::println("dobro:   {}", dobro);

  std::vector<int> fortes;
  std::ranges::copy_if(danos, std::back_inserter(fortes), [](int d) { return d > 10; });
  std::println("fortes:  {}", fortes);

  std::println("soma:    {}", std::ranges::fold_left(danos, 0, std::plus{}));

  std::ranges::replace_if(danos, [](int d) { return d > 20; }, 20);
  std::println("limite:  {}", danos);

  std::vector<int> ids(5);
  std::iota(ids.begin(), ids.end(), 100);
  std::ranges::reverse(ids);
  std::println("ids:     {}", ids);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mudar.cpp -o mudar && ./mudar
```

```text saída
dobro:   [10, 24, 14, 60]
fortes:  [12, 30]
soma:    54
limite:  [5, 12, 7, 20]
ids:     [104, 103, 102, 101, 100]
```

- `transform` escreve **por cima** de um espaço que já existe. Por isso `dobro` nasceu com o tamanho certo.
- `std::back_inserter` é um [iterador](/conceitos/iteradores-em-cpp) que faz `push_back`: bom quando não se sabe quantos virão.
- `fold_left` ("dobrar pela esquerda") junta tudo em um valor, a partir do zero. Antes do C++23 usava-se `std::accumulate`, de `<numeric>`.
- `std::iota` preenche com números em sequência.

## Uma cola dos mais usados

| Quero | Algoritmo |
| --- | --- |
| Achar um valor ou o primeiro que serve | `find`, `find_if` |
| Saber se tem | `contains` (C++23), `any_of`, `all_of`, `none_of` |
| Contar | `count`, `count_if` |
| O maior, o menor, os dois | `max_element`, `min_element`, `minmax` |
| Somar, juntar | `fold_left` |
| Criar outra lista a partir desta | `transform`, `copy_if` |
| Encher, trocar, inverter | `fill`, `replace_if`, `reverse` |
| Girar a lista | `rotate` |
| Separar quem serve de quem não serve | `partition` |
| Comparar duas listas | `equal`, `mismatch` |
| Prender um número entre dois limites | `std::clamp` |
| Ordenar e buscar em ordem | [Artigo próprio](/conceitos/ordenar-e-buscar-com-algoritmos-em-cpp) |

## Algoritmo ou for?

```ramos
O laço faz uma coisa que tem nome?
Sim: contar, achar, somar, o maior -> Algoritmo
Faz três coisas ao mesmo tempo -> O for conta melhor a história
Muda o item usando vizinhos -> for com índice
É uma corrente: filtra, transforma, pega dez -> Views, do módulo ranges
```

As [views](/conceitos/ranges-e-views-em-cpp) são o passo seguinte: fazem a corrente sem criar uma lista a cada etapa.

> [!nao] É mais lento que um for?
>
> Não. Com `-O2`, o compilador copia a lambda para dentro do laço, e o resultado costuma ser igual ao `for` escrito à mão. Alguns algoritmos ganham, porque usam instruções que copiam vários itens por vez.

> [!atencao] O destino pequeno demais
>
> `std::ranges::copy(a, b.begin())` com `b` menor que `a` escreve fora da lista. O algoritmo confia que há espaço. Use `back_inserter`, ou dê a `b` o tamanho antes.
