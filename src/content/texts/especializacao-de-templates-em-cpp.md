> [!definicao]
>
> **Especializar** um template é escrever uma versão separada para **um tipo** ou **uma família de tipos**, quando a receita geral não serve para eles. O compilador usa a mais específica que encaixar.

> [!analogia] A exceção do vidro
>
> O cartaz da oficina diz: "toda peça pintada vai ao **forno**". Embaixo, um cartaz menor: "peça de **vidro**: secar no varal, **nunca** no forno". O aprendiz olha primeiro se há um cartaz para o material dele. Se não houver, segue o geral.

```animacao
excecao-do-vidro-cpp
```

## O geral e a exceção

Um jogo quer mostrar o nome de cada tipo na tela de depuração:

```cpp nomes.cpp
#include <print>
#include <string>

template <typename T>
struct Nome {
  static std::string texto() { return "tipo desconhecido"; }
};

template <>
struct Nome<int> {
  static std::string texto() { return "número inteiro"; }
};

template <>
struct Nome<bool> {
  static std::string texto() { return "sim ou não"; }
};

int main() {
  std::println("{}", Nome<int>::texto());
  std::println("{}", Nome<bool>::texto());
  std::println("{}", Nome<double>::texto());
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
número inteiro
sim ou não
tipo desconhecido
```

`template <>`, com os sinais vazios, diz: "não falta mais nenhum tipo, este é exato". Logo depois vem `Nome<int>`. A versão especializada **não herda** nada da geral: se a geral tem cinco funções e a exceção escreve uma, só há uma.

## Uma família inteira

A **especialização parcial** deixa um pedaço em aberto. Esta vale para qualquer ponteiro, e esta outra, para qualquer `std::vector`:

```cpp familia.cpp
#include <print>
#include <string>
#include <vector>

template <typename T>
struct Nome {
  static std::string texto() { return "valor"; }
};

template <typename T>
struct Nome<T*> {
  static std::string texto() { return "ponteiro para " + Nome<T>::texto(); }
};

template <typename T>
struct Nome<std::vector<T>> {
  static std::string texto() { return "lista de " + Nome<T>::texto(); }
};

int main() {
  std::println("{}", Nome<int>::texto());
  std::println("{}", Nome<int*>::texto());
  std::println("{}", Nome<std::vector<int*>>::texto());
}
```

```bash
g++ -std=c++23 -Wall -Wextra familia.cpp -o familia && ./familia
```

```text saída
valor
ponteiro para valor
lista de ponteiro para valor
```

Na última linha, o compilador abriu o tipo por camadas: uma lista, de ponteiros, de valores. Cada camada usou o seu cartaz.

## Onde isso aparece de verdade

O caso mais comum é ensinar algo à **biblioteca padrão**. O `std::println` não conhece o seu tipo, e quem ensina é uma especialização de `std::formatter`:

```cpp formatador.cpp
#include <format>
#include <print>
#include <string>

struct Ponto {
  int x, y;
};

template <>
struct std::formatter<Ponto> : std::formatter<std::string> {
  auto format(const Ponto& p, std::format_context& ctx) const {
    return std::formatter<std::string>::format(std::format("({}, {})", p.x, p.y), ctx);
  }
};

int main() {
  Ponto faisca{3, 7};
  std::println("Faísca está em {}", faisca);
  std::println("[{:>10}]", faisca);
}
```

```bash
g++ -std=c++23 -Wall -Wextra formatador.cpp -o formatador && ./formatador
```

```text saída
Faísca está em (3, 7)
[    (3, 7)]
```

A exceção aproveita o formatador de textos, e por isso o alinhamento `{:>10}` funcionou sem mais nenhuma linha. Os detalhes estão em [std::format](/conceitos/format-e-a-formatacao-de-texto-em-cpp). Com `std::hash` se faz algo parecido, mostrado em [Chave própria](/conceitos/chave-propria-hash-e-comparacao-em-cpp).

## Com funções, outro caminho

Funções só aceitam especialização completa, e ela se comporta de modo surpreendente junto com [sobrecarga](/conceitos/sobrecarga-e-valores-padrao-em-cpp). Há caminhos mais claros:

```cpp funcoes.cpp
#include <print>
#include <string>

template <typename T>
void mostrar(const T& valor) { std::println("valor {}", valor); }

void mostrar(const std::string& texto) { std::println("texto \"{}\"", texto); }

int main() {
  mostrar(42);
  mostrar(std::string("oi"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra funcoes.cpp -o funcoes && ./funcoes
```

```text saída
valor 42
texto "oi"
```

Com uma função comum e um molde disputando em condições iguais, **a função comum ganha**.

```ramos
Um tipo precisa de tratamento diferente. Como?
É uma função -> Sobrecarga, com uma função comum para esse tipo
É uma função, e só um trecho do corpo muda -> if constexpr
É uma classe -> Especialização completa
É uma classe, e a exceção vale para uma família -> Especialização parcial
A exceção vale para quem sabe fazer algo -> Concept
```

O `if constexpr` tem [artigo próprio](/conceitos/if-constexpr-e-decisoes-na-compilacao-em-cpp).

> [!nao] A surpresa do vector de bool
>
> `std::vector<bool>` é uma especialização da própria biblioteca: ela guarda oito valores por byte. Economiza memória, e em troca `v[0]` não devolve um `bool&` de verdade. É o exemplo clássico de exceção que mudou também o comportamento, e não apenas a memória gasta.

> [!atencao] A exceção tem de vir antes do uso
>
> Se um arquivo usa `Nome<int>` e só depois aparece a especialização, aquele arquivo já fabricou a versão geral. Com dois arquivos discordando, o programa quebra a [regra de uma definição](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp) e o compilador não é obrigado a avisar. Ponha a exceção no mesmo `.h` do tipo.
