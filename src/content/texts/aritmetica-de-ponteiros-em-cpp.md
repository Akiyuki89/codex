> [!definicao]
>
> **Aritmética de ponteiros** é fazer contas com endereços: somar um número a um ponteiro para chegar a outro item, ou subtrair dois para saber a distância. Só vale dentro do **mesmo array**.

> [!analogia] A amarelinha
>
> No chão há casas desenhadas a giz. "Ande **uma casa**" não quer dizer "ande um centímetro". Você pula uma casa **inteira**, e cada desenho tem o seu tamanho de casa. Depois da última fica o **céu**: dá para apontar para ele e dizer "é ali que termina". Pisar lá, não.

```animacao
amarelinha-no-giz-cpp
```

## Pular casas

```cpp pulo.cpp
#include <print>

int main() {
  int casas[4] = {10, 20, 30, 40};
  int* p = casas;

  std::println("{}", *p);
  std::println("{}", *(p + 2));

  ++p;
  std::println("{}", *p);

  std::println("iguais? {}", casas[3] == *(casas + 3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra pulo.cpp -o pulo && ./pulo
```

```text saída
10
30
20
iguais? true
```

Um array usado sozinho, como em `int* p = casas;`, vira o endereço da primeira casa. E os colchetes são um apelido: `casas[3]` quer dizer "pule 3 e abra".

## Uma casa não é um byte

O tamanho do pulo vem do **tipo** do ponteiro:

```cpp bytes.cpp
#include <cstdint>
#include <print>

template <typename T>
std::intptr_t pulo() {
  static T v[2];
  return reinterpret_cast<std::intptr_t>(v + 1) - reinterpret_cast<std::intptr_t>(v);
}

int main() {
  std::println("char {}, int {}, double {}", pulo<char>(), pulo<int>(), pulo<double>());
}
```

```bash
g++ -std=c++23 -Wall -Wextra bytes.cpp -o bytes && ./bytes
```

```text saída
char 1, int 4, double 8
```

Não precisa entender a função; repare no resultado. Somar 1 andou 1, 4 ou 8 bytes. O compilador faz a multiplicação por você.

## Do começo ao céu

Um trecho de memória é descrito por dois ponteiros: o **primeiro** item e **uma casa depois** do último.

```cpp ceu.cpp
#include <print>

int somar(const int* inicio, const int* fim) {
  int total = 0;
  for (const int* p = inicio; p != fim; ++p) total += *p;
  return total;
}

int main() {
  int casas[4] = {10, 20, 30, 40};
  std::println("todas: {}", somar(casas, casas + 4));
  std::println("as do meio: {}", somar(casas + 1, casas + 3));
  std::println("quantas: {}", (casas + 4) - casas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ceu.cpp -o ceu && ./ceu
```

```text saída
todas: 100
as do meio: 50
quantas: 4
```

O `fim` pode ser calculado e comparado. **Ler** o que está nele é proibido. Por que usar uma casa a mais? Porque a conta `fim - inicio` dá a quantidade certa, e um trecho vazio fica sendo `inicio == fim`.

Essa dupla "começo e uma depois do fim" está em toda a biblioteca padrão, com o nome de [iteradores](/conceitos/iteradores-em-cpp).

## As contas que valem

| Conta | Resultado | Vale? |
| --- | --- | --- |
| `p + 3`, `p - 1`, `++p` | Outro endereço | Sim, sem sair do array (o céu pode) |
| `p2 - p1` | Número de itens | Sim, no mesmo array |
| `p1 < p2` | `bool` | Sim, no mesmo array |
| `p1 + p2` | | Não compila |
| `p * 2` | | Não compila |

Fazer contas entre ponteiros de arrays **diferentes**, ou passar do céu, é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp).

## O jeito de hoje

Quase todo laço com ponteiros pode virar isto:

```cpp span.cpp
#include <array>
#include <print>
#include <span>
#include <vector>

int somar(std::span<const int> casas) {
  int total = 0;
  for (int c : casas) total += c;
  return total;
}

int main() {
  int antigo[3] = {1, 2, 3};
  std::array<int, 3> fixo{4, 5, 6};
  std::vector<int> lista{7, 8, 9};

  std::println("{} {} {}", somar(antigo), somar(fixo), somar(lista));
  std::println("do segundo em diante: {}", somar(std::span(lista).subspan(1)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra span.cpp -o span && ./span
```

```text saída
6 15 24
do segundo em diante: 17
```

O **`std::span`** é um ponteiro que anda **junto com o tamanho**. Aceita qualquer fila contínua, não copia nada e sabe onde termina. Ele tem [artigo próprio](/conceitos/array-e-span-em-cpp).

## Então para que aprender isto

Porque a aritmética aparece por baixo: em bibliotecas em C, em leitura de arquivos, em pixels de uma imagem e em código de engine. Um pixel na coluna `x` e linha `y` mora em `pixels + y * largura + x`. Você vai ler essa linha muitas vezes.

> [!atencao] *p++ engana
>
> `*p++` lê o valor de `p` e **depois** avança o ponteiro. `(*p)++` soma um ao valor. A diferença são dois parênteses. Em código seu, escreva em duas linhas.
