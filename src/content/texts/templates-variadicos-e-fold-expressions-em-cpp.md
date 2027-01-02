> [!definicao]
>
> Um **template variádico** recebe uma quantidade **qualquer** de argumentos. Os três pontos, `...`, marcam o pacote. Uma **fold expression** ("dobrar") reduz o pacote a um resultado, aplicando um operador entre os itens.

> [!analogia] O cordão de bandeirinhas
>
> Para a festa junina, a oficina faz cordões de bandeirinhas. Uns têm três, outros, quarenta. A instrução não muda com o tamanho: "pegue a próxima bandeirinha, cole no cordão, **repita até acabar**". Ninguém escreve uma folha para três e outra folha para quarenta.

```animacao
cordao-de-bandeirinhas-cpp
```

## Somar quantos vierem

```cpp soma.cpp
#include <print>

template <typename... Ts>
auto somar(Ts... valores) {
  return (valores + ...);
}

int main() {
  std::println("{}", somar(1, 2, 3));
  std::println("{}", somar(10, 2.5));
  std::println("{}", somar(7));
}
```

```bash
g++ -std=c++23 -Wall -Wextra soma.cpp -o soma && ./soma
```

```text saída
6
12.5
7
```

- `typename... Ts` é um pacote de **tipos**. Cada argumento pode ter o seu.
- `Ts... valores` é o pacote de **valores**.
- `(valores + ...)` se abre em `1 + (2 + 3)`. Os parênteses em volta são obrigatórios.

O compilador fabrica uma função para cada formato de chamada, como faz com qualquer [template](/conceitos/templates-de-funcao-e-de-classe-em-cpp). Nada disso é contado enquanto o programa roda.

## Perguntar a todos

Os operadores `&&` e `||` também dobram. "Todos os alvos estão vivos?" e "algum deles está perto?":

```cpp todos.cpp
#include <print>

struct Robo { int vida; };

template <typename... Rs>
bool todos_vivos(const Rs&... robos) { return ((robos.vida > 0) && ...); }

template <typename T, typename... Ts>
bool um_destes(const T& valor, const Ts&... opcoes) { return ((valor == opcoes) || ...); }

int main() {
  Robo a{10}, b{3}, c{0};
  std::println("{} {}", todos_vivos(a, b), todos_vivos(a, b, c));

  char tecla = 'd';
  std::println("{}", um_destes(tecla, 'w', 'a', 's', 'd'));
}
```

```bash
g++ -std=c++23 -Wall -Wextra todos.cpp -o todos && ./todos
```

```text saída
true false
true
```

`um_destes` substitui uma corrente de `tecla == 'w' || tecla == 'a' || ...`. O primeiro parâmetro fica separado do pacote, e o resto cai no `...`.

## Fazer algo com cada um

O operador vírgula faz uma coisa e depois a outra. Dobrar com ele é repetir:

```cpp cada.cpp
#include <print>
#include <string>
#include <vector>

template <typename... Ts>
void registrar(const Ts&... partes) {
  std::print("[{} partes] ", sizeof...(partes));
  (std::print("{} ", partes), ...);
  std::println("");
}

template <typename T, typename... Ts>
void guardar(std::vector<T>& lista, const Ts&... itens) {
  (lista.push_back(itens), ...);
}

int main() {
  registrar("vida", 80, "posição", 2.5);
  registrar("fim");

  std::vector<std::string> mochila;
  guardar(mochila, "chave", "bateria", "corda");
  std::println("{}", mochila);
}
```

```bash
g++ -std=c++23 -Wall -Wextra cada.cpp -o cada && ./cada
```

```text saída
[4 partes] vida 80 posição 2.5 
[1 partes] fim 
["chave", "bateria", "corda"]
```

Leia `(ação(partes), ...)` como "faça a ação com cada uma das partes, da esquerda para a direita". `sizeof...` responde quantas vieram.

## Quatro jeitos de dobrar

| Escrita | Abre como |
| --- | --- |
| `(v - ...)` | `1 - (2 - 3)` |
| `(... - v)` | `(1 - 2) - 3` |
| `(0 + ... + v)` | `((0 + 1) + 2) + 3` |
| `(v + ... + 0)` | `1 + (2 + (3 + 0))` |

Com soma, os dois lados dão no mesmo. Com subtração, não:

```cpp lados.cpp
#include <print>

template <typename... Ts>
int direita(Ts... v) { return (v - ...); }

template <typename... Ts>
int esquerda(Ts... v) { return (... - v); }

template <typename... Ts>
int soma_ou_zero(Ts... v) { return (0 + ... + v); }

int main() {
  std::println("{} {}", direita(10, 3, 2), esquerda(10, 3, 2));
  std::println("{}", soma_ou_zero());
}
```

```bash
g++ -std=c++23 -Wall -Wextra lados.cpp -o lados && ./lados
```

```text saída
9 5
0
```

O valor inicial, como o `0`, salva o caso do pacote **vazio**. Sem ele, `(v + ...)` sem nenhum argumento não compila.

## Onde você já usou

`std::make_unique<Chefe>("Rei Pó", 500)` recebe argumentos de qualquer tipo e os entrega ao construtor de `Chefe`. `std::println("{} {}", a, b)` também é variádico. Repassar o pacote sem copiar nada pede uma técnica a mais, o [perfect forwarding](/conceitos/perfect-forwarding-e-forward-em-cpp).

> [!nao] E antes do C++17?
>
> Não havia fold. Escrevia-se uma função que tratava o primeiro argumento e chamava a si mesma com o resto, mais uma versão para quando acabasse. Você ainda encontra esse desenho em código mais velho.

> [!atencao] Todos do mesmo tipo? Use uma lista
>
> Se os valores são todos `int` e a quantidade só se conhece com o jogo rodando, o pacote não serve: o tamanho dele é decidido ao compilar. Receba um `std::span<const int>` ou um `std::vector`.
