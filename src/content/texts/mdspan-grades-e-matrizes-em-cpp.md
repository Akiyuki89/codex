> [!definicao]
>
> **`std::mdspan`** é uma janela que mostra uma fileira de itens como se ela tivesse **linhas e colunas**, ou até mais dimensões. Veio no C++23. Como o [span](/conceitos/array-e-span-em-cpp), ele não é dono de nada.

> [!analogia] A fita de azulejos
>
> Os azulejos chegam da fábrica em uma **fita comprida**, um atrás do outro. Na parede, o pedreiro vai colando: seis, quebra a linha, mais seis, quebra a linha. Para achar na fita o azulejo da **terceira fileira, segunda coluna**, ele conta duas fileiras inteiras e mais um. A parede está na cabeça dele. A fita é uma só.

```animacao
fita-de-azulejos-cpp
```

## A conta

Com posições contadas a partir de zero:

```text a regra da grade
posição na fita = linha × colunas + coluna
```

Na linha 2, coluna 1, com 6 colunas: 2 × 6 + 1 = **13**. E a volta:

```text o caminho de volta
linha  = posição ÷ colunas, sem o resto
coluna = o resto dessa divisão
```

## Com mdspan

Segundo a documentação, assim se usa:

```cpp
#include <mdspan>
#include <vector>

std::vector<char> fita(3 * 6, '.');
std::mdspan mapa(fita.data(), 3, 6);

mapa[2, 1] = 'F';
for (std::size_t l = 0; l < mapa.extent(0); ++l)
  for (std::size_t c = 0; c < mapa.extent(1); ++c)
    desenhar(l, c, mapa[l, c]);
```

- O `vector` é o dono. O `mdspan` recebe o endereço e as medidas.
- `mapa[2, 1]` faz a conta por você.
- `extent(0)` é o número de linhas e `extent(1)`, o de colunas.

O GCC 15 desta trilha ainda não traz o cabeçalho, e por isso o trecho acima não foi rodado aqui. Veja a resposta dele:

```cpp tem.cpp
#include <mdspan>
int main() {}
```

```bash
g++ -std=c++23 tem.cpp -o tem
```

```text saída
tem.cpp:1:10: fatal error: mdspan: No such file or directory
```

Pela documentação, o GCC 16 já inclui `std::mdspan`. Nas bibliotecas do Clang e do Visual Studio, ele também existe em versões recentes.

## Uma janela feita por você

Enquanto isso, vinte linhas resolvem o caso de duas dimensões, com a mesma escrita:

```cpp grade.h
#pragma once
#include <cassert>
#include <span>

template <typename T>
class Grade {
public:
  Grade(std::span<T> fita, int linhas, int colunas)
      : fita_(fita), linhas_(linhas), colunas_(colunas) {
    assert(std::ssize(fita) == linhas * colunas);
  }

  T& operator[](int l, int c) const {
    assert(dentro(l, c));
    return fita_[l * colunas_ + c];
  }
  bool dentro(int l, int c) const { return l >= 0 && l < linhas_ && c >= 0 && c < colunas_; }
  std::span<T> linha(int l) const { return fita_.subspan(l * colunas_, colunas_); }
  int linhas() const { return linhas_; }
  int colunas() const { return colunas_; }

private:
  std::span<T> fita_;
  int linhas_, colunas_;
};
```

```cpp mapa.cpp
#include <print>
#include <string>
#include <string_view>

#include "grade.h"

int vizinhos(const Grade<char>& g, int l, int c, char qual) {
  int n = 0;
  for (int dl = -1; dl <= 1; ++dl) {
    for (int dc = -1; dc <= 1; ++dc) {
      if ((dl || dc) && g.dentro(l + dl, c + dc) && g[l + dl, c + dc] == qual) ++n;
    }
  }
  return n;
}

int main() {
  std::string fita = "B....."
                     ".B...."
                     "..B..B";
  Grade<char> mapa(fita, 3, 6);

  mapa[0, 5] = 'F';
  for (int l = 0; l < mapa.linhas(); ++l) std::println("{}", std::string_view(mapa.linha(l)));
  std::println("baterias em volta de (1, 2): {}", vizinhos(mapa, 1, 2, 'B'));
  std::println("baterias em volta de (0, 0): {}", vizinhos(mapa, 0, 0, 'B'));
  std::println("a fita: {}", fita);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mapa.cpp -o mapa && ./mapa
```

```text saída
B....F
.B....
..B..B
baterias em volta de (1, 2): 2
baterias em volta de (0, 0): 1
a fita: B....F.B......B..B
```

O `F` escrito na grade apareceu na fita: a janela mostra os dados do dono. E a função `dentro` cuida das bordas, onde quase todos os erros de grade acontecem. O `operator[]` com dois índices está em [Sobrecarga de operadores](/conceitos/sobrecarga-de-operadores-em-cpp).

## A ordem dos laços importa

A fita está arrumada por linha. Percorrer **linha por fora, coluna por dentro** segue a fita. Trocar os laços faz o programa pular de fileira em fileira:

```cpp ordem.cpp
#include <chrono>
#include <print>
#include <vector>

int main() {
  const int n = 4000;
  std::vector<int> fita(n * n, 1);
  long total = 0;

  auto medir = [&](auto&& trabalho) {
    auto inicio = std::chrono::steady_clock::now();
    trabalho();
    return std::chrono::duration<double>(std::chrono::steady_clock::now() - inicio).count();
  };

  double seguindo = medir([&] { for (int l = 0; l < n; ++l) for (int c = 0; c < n; ++c) total += fita[l * n + c]; });
  double pulando = medir([&] { for (int c = 0; c < n; ++c) for (int l = 0; l < n; ++l) total += fita[l * n + c]; });

  std::println("soma {}", total);
  std::println("pular custou mais que o dobro? {}", pulando > 2 * seguindo);
}
```

```bash
g++ -std=c++23 -O2 ordem.cpp -o ordem && ./ordem
```

```text saída
soma 32000000
pular custou mais que o dobro? true
```

Mesmos itens, mesma soma, outra ordem. O motivo está em [Cache da CPU](/conceitos/cache-da-cpu-e-localidade-em-cpp).

## Qual forma usar

| Forma | Prós e contras |
| --- | --- |
| `std::vector<std::vector<T>>` | Linhas de tamanhos diferentes; uma viagem ao heap por linha |
| `std::vector<T>` com a conta | Rápido; a conta aparece em todo lugar |
| `std::vector<T>` + `mdspan` ou `Grade` | Rápido e legível |
| `std::array<std::array<T, C>, L>` | Bom quando o tamanho é fixo e pequeno |

> [!nao] Colunas primeiro
>
> O `mdspan` aceita outra arrumação, `std::layout_left`, em que a fita segue as colunas. Algumas bibliotecas de matemática e a placa de vídeo usam matrizes assim. O código que usa `m[l, c]` não muda.

> [!atencao] Linha e coluna, x e y
>
> Na tela, x é a coluna e y é a linha. `mapa[x, y]` compila, roda em mapas quadrados e lê o lugar errado nos outros. Combine com a equipe: **linha primeiro**, sempre, ou seja, `mapa[y, x]`.
