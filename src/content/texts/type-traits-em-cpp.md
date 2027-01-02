> [!definicao]
>
> **Type traits** ("características do tipo") são perguntas sobre um tipo, respondidas **ao compilar**: é inteiro? é ponteiro? dá para copiar os bytes direto? Outros fazem uma **troca**: recebem um tipo e devolvem outro, como "este, sem a referência". Ficam no cabeçalho `<type_traits>`.

> [!analogia] A ficha do material
>
> No armário de tintas, cada lata tem uma ficha presa: inflamável? **sim**. Solúvel em água? **não**. Seu Tião não precisa pôr fogo para descobrir. Ele lê a ficha e escolhe a prateleira **antes** de abrir a lata.

```animacao
ficha-do-material-cpp
```

## Ler a ficha

```cpp ficha.cpp
#include <print>
#include <string>
#include <type_traits>

struct Ponto { float x, y; };
struct Robo { std::string nome; int vida; };

int main() {
  std::println("int é inteiro?            {}", std::is_integral_v<int>);
  std::println("float é inteiro?          {}", std::is_integral_v<float>);
  std::println("int* é ponteiro?          {}", std::is_pointer_v<int*>);
  std::println("int e long são o mesmo?   {}", std::is_same_v<int, long>);
  std::println("Ponto: copia os bytes?    {}", std::is_trivially_copyable_v<Ponto>);
  std::println("Robo: copia os bytes?     {}", std::is_trivially_copyable_v<Robo>);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ficha.cpp -o ficha && ./ficha
```

```text saída
int é inteiro?            true
float é inteiro?          false
int* é ponteiro?          true
int e long são o mesmo?   false
Ponto: copia os bytes?    true
Robo: copia os bytes?     false
```

Todos recebem o tipo entre `< >` e terminam em `_v`, de *value* (valor). As duas últimas linhas são as mais úteis em jogos. `Ponto` é só um punhado de números, e dá para mandar os bytes dele para um arquivo ou para a placa de vídeo. `Robo` tem um texto, que guarda um **endereço** para as letras: copiar os bytes copiaria o endereço, e não as letras.

## Uma trava que usa a resposta

```cpp gravar.cpp
#include <cstdio>
#include <print>
#include <string>
#include <type_traits>

template <typename T>
bool gravar(const char* arquivo, const T& dado) {
  static_assert(std::is_trivially_copyable_v<T>, "este tipo não pode ser gravado byte a byte");
  std::FILE* f = std::fopen(arquivo, "wb");
  if (!f) return false;
  bool ok = std::fwrite(&dado, sizeof(T), 1, f) == 1;
  std::fclose(f);
  return ok;
}

struct Robo { std::string nome; int vida; };

int main() {
  gravar("robo.dat", Robo{"Faísca", 80});
}
```

```bash
g++ -std=c++23 gravar.cpp -o gravar
```

```text saída
gravar.cpp:8:22: error: static assertion failed: este tipo não pode ser gravado byte a byte
```

Sem a trava, o programa gravaria um endereço e só daria problema ao carregar o jogo, no dia seguinte. Ela está em [Asserts e static_assert](/conceitos/asserts-e-static-assert-em-cpp).

## Os que devolvem um tipo

Terminam em `_t`, de *type*:

```cpp trocas.cpp
#include <cstdint>
#include <print>
#include <type_traits>
#include <vector>

template <int Maximo>
using Menor = std::conditional_t<(Maximo < 256), std::uint8_t, std::uint32_t>;

int main() {
  static_assert(std::is_same_v<std::remove_cvref_t<const int&>, int>);

  std::println("até 200: {} byte", sizeof(Menor<200>));
  std::println("até 9000: {} bytes", sizeof(Menor<9000>));

  std::vector<double> tempos{16.6, 17.1};
  using Item = std::remove_cvref_t<decltype(tempos[0])>;
  Item soma = 0;
  for (Item t : tempos) soma += t;
  std::println("{:.1f}", soma);
}
```

```bash
g++ -std=c++23 -Wall -Wextra trocas.cpp -o trocas && ./trocas
```

```text saída
até 200: 1 byte
até 9000: 4 bytes
33.7
```

- `std::remove_cvref_t` tira `const` e `&`. De `const int&` sobra `int`.
- `std::conditional_t<condição, A, B>` é um "se" que escolhe entre dois **tipos**. Aqui, a menor caixa em que o número cabe.
- `decltype(tempos[0])` responde "que tipo tem esta expressão?". A resposta é `double&`, e o `remove_cvref_t` tirou a referência.

## Como é feito por dentro

Não há mágica. Um trait é um template com uma [exceção](/conceitos/especializacao-de-templates-em-cpp):

```cpp feito.cpp
#include <print>

template <typename T>
constexpr bool e_ponteiro = false;

template <typename T>
constexpr bool e_ponteiro<T*> = true;

int main() {
  std::println("{} {}", e_ponteiro<int>, e_ponteiro<int*>);
}
```

```bash
g++ -std=c++23 -Wall -Wextra feito.cpp -o feito && ./feito
```

```text saída
false true
```

A receita geral responde "não". O cartaz para `T*` responde "sim". Só alguns, como o `is_trivially_copyable`, precisam de ajuda do compilador.

## Os que mais aparecem

| Pergunta ou troca | Responde |
| --- | --- |
| `is_integral_v`, `is_floating_point_v`, `is_arithmetic_v` | É inteiro? Com vírgula? Um dos dois? |
| `is_enum_v`, `is_pointer_v`, `is_class_v` | Que família é essa? |
| `is_same_v<A, B>` | São o mesmo tipo? |
| `is_base_of_v<Inimigo, Chefe>` | Um herda do outro? |
| `is_trivially_copyable_v` | Copiar os bytes é suficiente? |
| `is_nothrow_move_constructible_v` | Mover nunca lança exceção? |
| `remove_cvref_t`, `remove_pointer_t`, `underlying_type_t` | O tipo sem enfeites; o inteiro por trás de um enum |

## Trait ou concept?

Para **escolher um caminho** dentro da função, use um trait com [if constexpr](/conceitos/if-constexpr-e-decisoes-na-compilacao-em-cpp). Para **dizer quem pode entrar**, use um [concept](/conceitos/concepts-em-cpp): a mensagem de erro é melhor e ele serve para escolher entre funções. Muitos concepts prontos são traits com outro nome.

> [!nao] O C++26 pergunta mais
>
> A reflexão do C++26 permite perguntar quantos campos uma struct tem e como se chamam, algo que trait nenhum responde. O GCC 15 usado nesta trilha ainda não traz isso; pela documentação, o GCC 16 traz, com `-std=c++26 -freflection`.

> [!atencao] const no lugar errado
>
> `std::is_same_v<T, int>` é falso quando `T` é `const int` ou `int&`. Se a resposta parecer errada, tire os enfeites antes: `std::is_same_v<std::remove_cvref_t<T>, int>`.
