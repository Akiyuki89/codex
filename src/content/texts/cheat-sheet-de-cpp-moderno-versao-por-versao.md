> [!definicao]
>
> C++ ganha uma versão **a cada três anos**, e quase nada é retirado. Por isso, em um mesmo projeto, convivem jeitos de 1998 e de 2023. Aqui está o que chegou quando.

> [!analogia] As camadas de tinta
>
> Lixe o balcão da oficina e aparece verde, depois azul, depois marrom. Cada dono pintou **por cima**. O balcão é o mesmo, e a madeira de baixo ainda segura tudo.

## Em uma tabela

| Versão | Trouxe de mais útil |
| --- | --- |
| **98, 03** | `vector`, `map`, `string`, templates |
| **11** | `auto`, lambda, `unique_ptr`, mover, `for (x : v)`, `nullptr`, threads |
| **14** | `make_unique`, lambda com `auto`, `1'000'000` |
| **17** | `optional`, `variant`, `string_view`, `auto [a, b]`, `if constexpr`, arquivos e pastas |
| **20** | conceitos, `ranges`, `span`, `<=>`, módulos, corrotinas, `format` |
| **23** | `print`, `expected`, `import std`, `this` explícito, `enumerate` |
| **26** | reflexão, contratos, `inplace_vector` |

O C++26 é novo: em janeiro de 2027, o suporte varia de um compilador para outro.

## Um exemplo de cada

```cpp versoes.cpp
#include <concepts>
#include <expected>
#include <memory>
#include <optional>
#include <print>
#include <ranges>
#include <span>
#include <string>
#include <variant>
#include <vector>

// 17: pode não haver, e um ou outro
std::optional<int> achar(std::span<const int> v, int x) {                    // 20: span
    for (int i = 0; i < std::ssize(v); ++i) if (v[i] == x) return i;
    return std::nullopt;
}
using Entrada = std::variant<int, std::string>;

// 20: conceito, com mensagem de erro que se entende
template <typename T> concept Numero = std::integral<T> || std::floating_point<T>;
template <Numero T> T meio(T a, T b) { return a + (b - a) / 2; }

// 23: o valor, ou o motivo
std::expected<int, std::string> carga(int pct) {
    if (pct < 0 || pct > 100) return std::unexpected(std::format("{}% não existe", pct));
    return pct;
}

// 20: comparar tudo com uma linha
struct Versao { int maior, menor; auto operator<=>(const Versao&) const = default; };

// 23: o próprio objeto como primeiro parâmetro
struct Montagem { int pecas = 0; auto&& por(this auto&& eu, int n) { eu.pecas += n; return eu; } };

int main() {
    auto p = std::make_unique<int>(11);                                      // 11 e 14
    std::vector v{4, 8, 15};                                                 // 17: o tipo é deduzido
    if (auto i = achar(v, 15)) std::println("11, 17: {} na posição {}", *p, *i);

    Entrada e = std::string{"roda"};
    std::visit([](const auto& x) { std::println("17: {}", x); }, e);

    std::println("20: {} {}", meio(2, 10), Versao{1, 9} < Versao{2, 0});
    for (int x : v | std::views::transform([](int y) { return y * 2; })) std::print("{} ", x);
    std::println("");

    auto boa = carga(80), ruim = carga(130);
    std::println("23: {} | {}", *boa, ruim.error());
    for (auto [i, x] : v | std::views::enumerate) std::print("{}:{} ", i, x);
    std::println("| {}", Montagem{}.por(2).por(3).pecas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra versoes.cpp -o versoes && ./versoes
```

```text saída
11, 17: 11 na posição 2
17: roda
20: 6 true
8 16 30 
23: 80 | 130% não existe
0:4 1:8 2:15 | 5
```

## Traduzir código antigo

| Antes | Hoje |
| --- | --- |
| `NULL` ou `0` | `nullptr` |
| `new X` e `delete` | `std::make_unique<X>()` |
| `typedef int Id;` | `using Id = int;` |
| `enum Cor { VERDE };` | `enum class Cor { Verde };` |
| `for (it = v.begin(); …)` | `for (auto& x : v)` |
| `#define MAX 10` | `constexpr int maximo = 10;` |
| `printf("%d", n)` | `std::println("{}", n)` |
| `std::bind(…)` | Uma lambda |
| Devolver `-1` para erro | `optional` ou `expected` |
| `(float)x` | `static_cast<float>(x)` |

## Qual usar

Em projeto novo, C++20 é um piso confortável, e C++23 se o compilador for recente. Consoles e engines costumam ficar **um passo atrás**: pergunte antes. A Unreal define a própria versão, e a muda de tempos em tempos.

A versão pedida: `-std=c++23` no GCC e no Clang, `/std:c++latest` no da Microsoft, e `target_compile_features(jogo PRIVATE cxx_std_23)` no CMake.

> [!nao] Está na versão, e não no compilador
>
> Cada compilador implementa aos poucos. A página **C++ compiler support**, do cppreference, mostra quem já tem o quê. E no código, `#ifdef __cpp_lib_print` pergunta direto.

> [!atencao] Novo não é obrigatório
>
> Um projeto de dez anos não precisa virar C++23 em uma semana. Ligue a versão nova, conserte os avisos, e use as formas novas no que for **escrever daqui para a frente**.
