> [!definicao]
>
> O **cache** é uma memória pequena e muito rápida, grudada no processador. Ele guarda cópias do que foi usado há pouco. **Localidade** é o costume de usar dados que moram perto uns dos outros, para que o próximo já esteja lá quando for preciso.

> [!analogia] O fardo de latas
>
> Você quer uma lata de refrigerante. O depósito fica do outro lado da cidade e **não vende lata solta**: o caminhão traz um **fardo de dezesseis**. A primeira lata demorou uma hora. As outras quinze já estão na sua cozinha. Se você beber do fardo, ótimo. Se cada lata que você quer for de um fardo diferente, o caminhão vai e volta a cada gole.

```animacao
fardo-de-latas-cpp
```

## Quem espera quem

Ordens de grandeza, que mudam de um processador para outro:

| Onde o dado está | Tamanho comum | Espera aproximada |
| --- | --- | --- |
| Cache L1 | 32 a 64 KB por núcleo | 1 ns |
| Cache L2 | 1 a 3 MB por núcleo | 4 ns |
| Cache L3 | Dezenas de MB, dividido por todos | 10 a 20 ns |
| Memória principal | Gigabytes | 80 a 100 ns |

Em 100 ns, um processador faz centenas de contas. Por isso, em muito código de jogo, a conta é de graça e o que se paga é **o transporte**.

O "fardo" é a **linha de cache**: 64 bytes nos computadores comuns. Cabem nela dezesseis `float`. Pediu um, vêm os dezesseis.

## A mesma soma, duas ordens

Uma grade de 4.000 por 4.000. Um programa soma linha por linha; o outro, coluna por coluna:

```cpp grade.cpp
#include <print>
#include "medir.h"

const int N = 4000;
std::vector<int> grade(N * N, 1);             // a linha 0, depois a linha 1, e assim por diante
volatile long sumidouro;

void porLinha() {
  long s = 0;
  for (int lin = 0; lin < N; ++lin)
    for (int col = 0; col < N; ++col) s += grade[lin * N + col];
  sumidouro = s;
}

void porColuna() {
  long s = 0;
  for (int col = 0; col < N; ++col)
    for (int lin = 0; lin < N; ++lin) s += grade[lin * N + col];
  sumidouro = s;
}

int main() {
  double a = medianaMs(porLinha), b = medianaMs(porColuna);
  std::println("por linha:  {:6.1f} ms", a);
  std::println("por coluna: {:6.1f} ms, {:.0f} vezes mais", b, b / a);
}
```

O `medir.h` é o de [Medir antes de otimizar](/conceitos/medir-antes-de-otimizar-em-cpp).

```bash
g++ -std=c++23 -O2 grade.cpp -o grade && ./grade
```

```text saída
por linha:     4.9 ms
por coluna:   26.3 ms, 5 vezes mais
```

Os dois leem os mesmos 16 milhões de números e chegam à mesma soma. Por linha, o vizinho já está no fardo. Por coluna, cada leitura pula 4.000 números, ou 16.000 bytes, e cai em outro fardo.

## Contar as viagens

O `cachegrind`, que vem com o Valgrind, imita um cache e conta as vezes em que o dado **não estava lá** (*cache miss*, ou falta). O número não depende de a máquina estar ocupada:

```cpp conta.cpp
#include <cstdio>
#include <vector>

int main(int argc, char**) {
  const int N = 1000;
  std::vector<int> g(N * N, 1);
  long s = 0;
  if (argc == 1) {
    for (int l = 0; l < N; ++l) for (int c = 0; c < N; ++c) s += g[l * N + c];
  } else {
    for (int c = 0; c < N; ++c) for (int l = 0; l < N; ++l) s += g[l * N + c];
  }
  std::printf("%ld\n", s);
}
```

```bash
g++ -std=c++23 -O1 conta.cpp -o conta
valgrind --tool=cachegrind --cache-sim=yes ./conta        # por linha
valgrind --tool=cachegrind --cache-sim=yes ./conta x      # por coluna
```

```text saída
por linha
D refs:         2,680,103  (1,505,713 rd   + 1,174,390 wr)
D1  misses:       141,316  (   76,311 rd   +    65,005 wr)
por coluna
D refs:         2,680,103  (1,505,713 rd   + 1,174,390 wr)
D1  misses:     1,078,813  (1,013,808 rd   +    65,005 wr)
```

`D refs` são os acessos a dados, e `D1 misses`, as faltas no cache L1. A quantidade de acessos é a mesma. Entre parênteses, `rd` é leitura e `wr` é escrita. Por linha, falta mais ou menos uma leitura a cada dezesseis, que é o tamanho do fardo. Por coluna, faltam quase todas.

## O contêiner também conta

Um `std::vector` guarda tudo colado. Uma `std::list` guarda cada item em um canto do heap, com um endereço apontando para o próximo. Ao percorrer a lista, o processador só descobre onde está o terceiro depois de buscar o segundo:

```cpp lista.cpp
#include <list>
#include <print>
#include <random>
#include "medir.h"

int main() {
  const int n = 1'000'000;
  std::vector<int> v(n);
  for (int i = 0; i < n; ++i) v[i] = (i * 7919L) % n;
  std::list<int> l(v.begin(), v.end());
  l.sort();                                    // muda os elos de lugar, como acontece com o uso
  volatile long fim;
  double a = medianaMs([&] { long s = 0; for (int x : v) s += x; fim = s; });
  double b = medianaMs([&] { long s = 0; for (int x : l) s += x; fim = s; });
  std::println("vector: {:6.2f} ms", a);
  std::println("list:   {:6.2f} ms, {:.0f} vezes mais", b, b / a);
}
```

```bash
g++ -std=c++23 -O2 lista.cpp -o lista && ./lista
```

```text saída
vector:   0.11 ms
list:    74.36 ms, 672 vezes mais
```

É por isso que `std::vector` é a [primeira escolha](/conceitos/como-escolher-o-conteiner-em-cpp) mesmo quando o livro diz que a lista "insere mais rápido".

## Como usar isso

- Percorra na ordem em que os dados estão guardados.
- Guarde objetos por valor no `vector`, e não ponteiros para eles.
- Em grades, o laço de fora anda nas linhas, e o de dentro, nas colunas.
- Deixe fora da `struct` o que o laço quente não lê. É o começo de [AoS e SoA](/conceitos/aos-e-soa-em-cpp).

> [!nao] O processador também adivinha
>
> Ao notar que você anda em passos iguais, ele busca os próximos fardos antes de você pedir. Isso se chama *prefetch*. Andar em ordem ganha duas vezes: com o fardo e com o adiantamento.

> [!atencao] Dado pequeno esconde o problema
>
> Uma grade de 100 por 100 cabe inteira no cache, e as duas ordens empatam. Teste com o tamanho que o jogo terá de verdade.
