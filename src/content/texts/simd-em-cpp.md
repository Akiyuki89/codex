> [!definicao]
>
> **SIMD** vem do inglês "uma instrução, vários dados". Os processadores têm gavetas largas, de 128, 256 ou 512 bits. Em uma de 128 cabem **quatro** `float`, e uma só instrução soma os quatro com outros quatro.

> [!analogia] A carretilha de massa
>
> Para cortar tiras de talharim, a avó tem uma faca e uma **carretilha com oito lâminas** no mesmo cabo. Com a faca, são oito passadas. Com a carretilha, uma. Há uma condição: as oito tiras são cortadas **do mesmo jeito**, e a massa precisa estar **aberta e lisa** na mesa. Com pedaços espalhados pela cozinha, a carretilha não serve.

```animacao
carretilha-de-massa-cpp
```

## O compilador já faz

Somar duas listas é o caso perfeito. Peça ao GCC que conte o que fez:

```cpp soma.cpp
void mover(float* __restrict x, const float* __restrict vx, float dt, int n) {
  for (int i = 0; i < n; ++i) x[i] += vx[i] * dt;
}

void contarAte(float* x, int n) {
  for (int i = 1; i < n; ++i) x[i] += x[i - 1];       // cada um depende do anterior
}
```

```bash
g++ -std=c++23 -O3 -fopt-info-vec -fopt-info-vec-missed -c soma.cpp
```

```text saída
soma.cpp:2:21: optimized: loop vectorized using 16 byte vectors
soma.cpp:2:21: optimized: loop vectorized using 8 byte vectors
soma.cpp:6:21: missed: couldn't vectorize loop
```

O laço da linha 2 foi **vetorizado** com 16 bytes, ou quatro `float` por vez; a linha dos 8 bytes é o tratamento das sobras. O da linha 6, não: para saber o segundo é preciso ter o primeiro pronto. (Das recusas, mostrei só a linha principal; a lista completa é longa.)

O `__restrict` é uma promessa do GCC, do Clang e do MSVC: "estas duas listas não se misturam". Sem ela, o compilador precisa conferir, na hora, se não há sobreposição.

## O que ajuda e o que atrapalha

| Ajuda | Atrapalha |
| --- | --- |
| Listas de números puros ([SoA](/conceitos/aos-e-soa-em-cpp)) | Campos espalhados em objetos |
| A mesma conta para todos | `if` com caminhos muito diferentes |
| Cada item independente | Item que depende do anterior |
| Laço com quantidade conhecida ao entrar | `break` no meio |
| Chamadas que o compilador consegue [embutir](/conceitos/inlining-e-otimizacoes-do-compilador-em-cpp) | Chamadas a funções de outro arquivo |

## Ligar as gavetas maiores

Sem outra ordem, o GCC usa só o que **todo** processador de 64 bits tem: 128 bits. Com `-mavx2`, usa 256:

```bash
g++ -std=c++23 -O3 -mavx2 -fopt-info-vec -c soma.cpp
```

```text saída
soma.cpp:2:21: optimized: loop vectorized using 32 byte vectors
soma.cpp:2:21: optimized: loop vectorized using 16 byte vectors
```

Agora são 32 bytes, oito por vez, com 16 para as sobras. Mas o programa **não abre** em um processador sem AVX2. Veja antes qual é a máquina mais fraca que o seu jogo aceita.

## À mão, com intrinsics

*Intrinsics* são funções que viram uma instrução cada. Estas são da família SSE, dos processadores Intel e AMD:

```cpp mao.cpp
#include <immintrin.h>
#include <print>

int main() {
  alignas(16) float x[4] = {1, 2, 3, 4};
  alignas(16) float v[4] = {10, 20, 30, 40};

  __m128 gx = _mm_load_ps(x);                   // enche a gaveta com quatro
  __m128 gv = _mm_load_ps(v);
  __m128 meio = _mm_set1_ps(0.5f);              // o mesmo número nas quatro
  gx = _mm_add_ps(gx, _mm_mul_ps(gv, meio));    // x + v * 0,5, quatro vezes
  _mm_store_ps(x, gx);

  std::println("{} {} {} {}", x[0], x[1], x[2], x[3]);
}
```

```bash
g++ -std=c++23 mao.cpp -o mao && ./mao
```

```text saída
6 12 18 24
```

O `ps` no fim quer dizer "vários `float`". Celulares e Macs novos usam ARM, com outra família de nomes (NEON). Código assim é difícil de ler e amarra o jogo a um tipo de processador. Quem precisa dele é o miolo de engines e bibliotecas.

## O jeito que vem aí

O C++26, com publicação oficial pendente em janeiro de 2027, traz **`std::simd`**: um tipo que se usa como um número e vale por vários. O GCC 16 tem uma versão experimental. No GCC 15, usado aqui, existe a antecessora, em `<experimental/simd>`:

```cpp futuro.cpp
#include <experimental/simd>
#include <print>
#include <vector>
namespace stdx = std::experimental;
using Varios = stdx::native_simd<float>;

int main() {
  std::vector<float> x(10, 1.0f), v(10, 8.0f);
  std::size_t i = 0;
  for (; i + Varios::size() <= x.size(); i += Varios::size()) {
    Varios gx(&x[i], stdx::element_aligned), gv(&v[i], stdx::element_aligned);
    gx += gv * 0.5f;
    gx.copy_to(&x[i], stdx::element_aligned);
  }
  std::println("de {} em {}, parou no item {}", Varios::size(), Varios::size(), i);
  for (; i < x.size(); ++i) x[i] += v[i] * 0.5f;          // os que sobraram, um a um
  std::println("primeiro {}, último {}", x.front(), x.back());
}
```

```bash
g++ -std=c++23 -O2 futuro.cpp -o futuro && ./futuro
```

```text saída
de 4 em 4, parou no item 8
primeiro 5, último 5
```

Dez não é múltiplo de quatro: sobram dois, tratados no laço de baixo. Essa **sobra** existe em todo código SIMD e é onde os erros costumam morar.

Um caso completo, com partículas de verdade, está em [Oito partículas por vez](/conceitos/particulas-em-cpp-oito-por-vez).

> [!atencao] Primeiro a arrumação
>
> Trocar o laço por intrinsics com os dados espalhados não adianta: a gaveta passa o tempo esperando a memória. Ponha os números em fila, ligue o `-O3` naquele arquivo, e o compilador costuma fazer o resto.
