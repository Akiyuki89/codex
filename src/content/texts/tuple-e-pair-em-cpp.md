> [!definicao]
>
> **`std::pair`** é um embrulho com **dois** valores, que podem ser de tipos diferentes. **`std::tuple`** é o mesmo com **qualquer quantidade**. Nenhum dos dois dá nome ao que está dentro: vale a posição.

> [!analogia] A trouxinha sem etiqueta
>
> A aprendiz volta do almoxarifado com uma trouxinha de pano: dois parafusos, uma mola, uma cola. Ela pediu e **ela sabe** o que há ali, na ordem em que pôs. Serve bem para atravessar o corredor. Mas se a trouxinha ficar uma semana na prateleira, ninguém mais sabe o que é o terceiro item.

```animacao
trouxinha-sem-etiqueta-cpp
```

## Dois valores de uma vez

Uma função que acha o inimigo mais próximo tem duas respostas: qual é e a que distância está.

```cpp proximo.cpp
#include <cmath>
#include <print>
#include <utility>
#include <vector>

std::pair<int, double> mais_perto(const std::vector<double>& xs, double x) {
  std::pair<int, double> melhor{-1, 1e9};
  for (int i = 0; i < static_cast<int>(xs.size()); ++i) {
    double d = std::abs(xs[i] - x);
    if (d < melhor.second) melhor = {i, d};
  }
  return melhor;
}

int main() {
  auto r = mais_perto({1.0, 4.5, 9.0}, 6.0);
  std::println("{} {}", r.first, r.second);

  auto [qual, distancia] = mais_perto({1.0, 4.5, 9.0}, 8.0);
  std::println("inimigo {} a {} de distância", qual, distancia);
}
```

```bash
g++ -std=c++23 -Wall -Wextra proximo.cpp -o proximo && ./proximo
```

```text saída
1 1.5
inimigo 2 a 1 de distância
```

`first` é o primeiro e `second`, o segundo. Com [structured bindings](/conceitos/desestruturar-com-structured-bindings-em-cpp), os nomes voltam na hora de abrir, e o código fica legível de novo.

Você vai encontrar `pair` sobretudo nos [mapas](/conceitos/map-e-set-em-cpp): cada item de um `std::map` é um par com a chave e o valor.

## Três ou mais

```cpp tres.cpp
#include <print>
#include <string>
#include <tuple>

std::tuple<std::string, int, bool> ler_item() {
  return {"bateria", 80, true};
}

int main() {
  auto item = ler_item();
  std::println("{}", std::get<0>(item));
  std::println("{}", std::get<int>(item));

  auto [nome, carga, nova] = item;
  std::println("{} {} {}", nome, carga, nova);
  std::println("{}", item);
}
```

```bash
g++ -std=c++23 -Wall -Wextra tres.cpp -o tres && ./tres
```

```text saída
bateria
80
bateria 80 true
("bateria", 80, true)
```

O número entre `< >` do `std::get` é resolvido ao compilar. `std::get<5>(item)` nem compila. Pedir pelo **tipo**, `std::get<int>`, só funciona se houver um `int` e mais nenhum.

## Comparar em ordem

Pares e tuplas já sabem se comparar: primeiro pelo primeiro, no empate pelo segundo. Isso ajuda a ordenar por vários campos sem escrever uma escada de `if`:

```cpp ordem.cpp
#include <algorithm>
#include <print>
#include <string>
#include <tuple>
#include <vector>

struct Inimigo {
  std::string nome;
  int perigo;
  double distancia;
};

int main() {
  std::vector<Inimigo> v{{"drone", 2, 5.0}, {"chefe", 9, 20.0}, {"aspirador", 2, 1.5}};

  std::ranges::sort(v, [](const Inimigo& a, const Inimigo& b) {
    return std::tie(b.perigo, a.distancia) < std::tie(a.perigo, b.distancia);
  });
  for (const auto& e : v) std::println("{} {} {}", e.nome, e.perigo, e.distancia);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
chefe 9 20
aspirador 2 1.5
drone 2 5
```

`std::tie` monta uma tupla de **referências**, sem copiar nada. Maior perigo primeiro: por isso `b` e `a` estão trocados nesse campo. No empate, a menor distância. Se a struct tem uma ordem natural, o [operador `<=>`](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp) é o lugar dela.

## Quando a trouxinha atrapalha

Compare as duas linhas que usam o resultado:

```cpp nomes.cpp
#include <print>
#include <tuple>

std::tuple<int, int, int> com_tupla() { return {80, 12, 3}; }

struct Resumo { int vida, baterias, fase; };
Resumo com_struct() { return {80, 12, 3}; }

int main() {
  auto t = com_tupla();
  std::println("{}", std::get<1>(t) * 10 + std::get<2>(t) * 100);

  auto r = com_struct();
  std::println("{}", r.baterias * 10 + r.fase * 100);
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
420
420
```

O resultado é igual. A primeira conta precisa de um papel ao lado para saber o que é `get<1>`. Pior: se alguém trocar a ordem dos três `int`, a versão com tupla **continua compilando**, com outro sentido.

| Use | Quando |
| --- | --- |
| `struct` | Quase sempre. Os valores têm nome |
| `pair` | A biblioteca já pede, como nos mapas |
| `tuple` | Código genérico, que não conhece os tipos |
| `std::tie` | Comparar vários campos em uma linha |

> [!nao] std::ignore
>
> Com `std::tie` dá para abrir em variáveis que já existem: `std::tie(vida, std::ignore) = f();`. O `std::ignore` descarta uma posição. Com structured bindings, o C++26 permite usar `_` para o mesmo fim.

> [!atencao] Referência dentro da trouxinha
>
> `std::tie` guarda endereços. Devolver o resultado dele de uma função, com variáveis locais dentro, entrega endereços de algo que já morreu. Para devolver valores, use `std::make_tuple` ou, melhor, uma struct.
