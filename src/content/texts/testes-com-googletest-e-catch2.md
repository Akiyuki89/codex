> [!definicao]
>
> Um **teste automático** é um pequeno programa que usa o seu código e confere a resposta. **GoogleTest** e **Catch2** são bibliotecas que cuidam do resto: acham os testes, rodam um a um, contam os acertos e explicam as falhas.

> [!analogia] A lâmpada na loja de material
>
> Na loja antiga de bairro, o balconista não entrega a lâmpada na caixa e pronto. Ele a encaixa no **soquete do balcão**, ela acende, e só então vai para a sacola. Leva dois segundos. Sem isso, o freguês descobriria em casa, de noite, em cima da escada.

```animacao
lampada-no-balcao-cpp
```

## O que vamos testar

```cpp vida.h
#pragma once
#include <algorithm>

class Vida {
  int atual_, maxima_;
 public:
  explicit Vida(int maxima) : atual_(maxima), maxima_(maxima) {}
  int atual() const { return atual_; }
  bool morto() const { return atual_ == 0; }
  void dano(int n) { atual_ = std::max(0, atual_ - n); }
  void curar(int n) { atual_ = atual_ + n; }        // tem um erro aqui
};
```

## Com GoogleTest

```cpp com_gtest.cpp
#include <gtest/gtest.h>
#include "vida.h"

TEST(Vida, DanoNuncaDeixaNegativa) {
  Vida v(100);                      // preparar
  v.dano(250);                      // agir
  EXPECT_EQ(v.atual(), 0);          // conferir
  EXPECT_TRUE(v.morto());
}

TEST(Vida, CuraNaoPassaDoMaximo) {
  Vida v(100);
  v.dano(10);
  v.curar(50);
  EXPECT_EQ(v.atual(), 100) << "curou 50 depois de perder 10";
}
```

```bash
g++ -std=c++23 com_gtest.cpp -o com_gtest -lgtest_main -lgtest && ./com_gtest
```

```text saída
[==========] Running 2 tests from 1 test suite.
[----------] Global test environment set-up.
[----------] 2 tests from Vida
[ RUN      ] Vida.DanoNuncaDeixaNegativa
[       OK ] Vida.DanoNuncaDeixaNegativa (0 ms)
[ RUN      ] Vida.CuraNaoPassaDoMaximo
com_gtest.cpp:15: Failure
Expected equality of these values:
  v.atual()
    Which is: 140
  100
curou 50 depois de perder 10

[  FAILED  ] Vida.CuraNaoPassaDoMaximo (0 ms)
[----------] 2 tests from Vida (0 ms total)

[----------] Global test environment tear-down
[==========] 2 tests from 1 test suite ran. (0 ms total)
[  PASSED  ] 1 test.
[  FAILED  ] 1 test, listed below:
[  FAILED  ] Vida.CuraNaoPassaDoMaximo

 1 FAILED TEST
```

Leia de baixo para cima: qual falhou; depois, o que se esperava e o que veio. A cura passou do máximo. O conserto é uma linha em `vida.h`:

```cpp
void curar(int n) { atual_ = std::min(maxima_, atual_ + n); }
```

Não foi preciso abrir o jogo, procurar um inimigo, apanhar e achar um remédio.

| Macro | Se falhar |
| --- | --- |
| `EXPECT_EQ`, `EXPECT_LT`, `EXPECT_TRUE` | Anota e **continua** |
| `ASSERT_EQ`, `ASSERT_NE`… | **Para** este teste |
| `EXPECT_NEAR(a, b, folga)` | Para `float`: aceita uma diferença |
| `EXPECT_THROW(codigo, tipo)` | Confere se a exceção saiu |

Use `ASSERT` quando seguir adiante não faz sentido, como depois de um ponteiro nulo.

## Muitos casos, um teste

Em vez de copiar o teste cinco vezes, dê uma tabela:

```cpp tabela.cpp
#include <gtest/gtest.h>
#include "vida.h"

struct Caso { int dano, sobra; };

class DanoNaVida : public testing::TestWithParam<Caso> {};

TEST_P(DanoNaVida, Sobra) {
  Vida v(100);
  v.dano(GetParam().dano);
  EXPECT_EQ(v.atual(), GetParam().sobra);
}

INSTANTIATE_TEST_SUITE_P(Valores, DanoNaVida, testing::Values(Caso{0, 100}, Caso{1, 99}, Caso{100, 0}, Caso{101, 0}));
```

```bash
g++ -std=c++23 tabela.cpp -o tabela -lgtest_main -lgtest && ./tabela
```

```text saída
[       OK ] Valores/DanoNaVida.Sobra/0 (0 ms)
[       OK ] Valores/DanoNaVida.Sobra/1 (0 ms)
[       OK ] Valores/DanoNaVida.Sobra/2 (0 ms)
[       OK ] Valores/DanoNaVida.Sobra/3 (0 ms)
[  PASSED  ] 4 tests.
```

Os valores não são sorteados: 0, 1, o exato e o exato mais um. Os erros moram nas **bordas**.

## O mesmo com Catch2

```cpp com_catch.cpp
#include <catch2/catch_test_macros.hpp>
#include "vida.h"

TEST_CASE("a vida fica entre zero e o máximo", "[vida]") {
  Vida v(100);
  v.dano(10);

  SECTION("dano grande para em zero") {
    v.dano(250);
    REQUIRE(v.atual() == 0);
  }
  SECTION("cura grande para no máximo") {
    v.curar(50);
    REQUIRE(v.atual() == 100);
  }
}
```

```bash
g++ -std=c++23 com_catch.cpp -o com_catch -lCatch2Main -lCatch2 && ./com_catch
```

```text saída

~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
com_catch is a Catch2 v3.16.1 host application.
Run with -? for options

-------------------------------------------------------------------------------
a vida fica entre zero e o máximo
  cura grande para no máximo
-------------------------------------------------------------------------------
com_catch.cpp:12
...............................................................................

com_catch.cpp:14: FAILED:
  REQUIRE( v.atual() == 100 )
with expansion:
  140 == 100

===============================================================================
test cases: 1 | 1 failed
assertions: 2 | 1 passed | 1 failed
```

Duas ideias só dele. Os nomes são **frases**. E cada `SECTION` roda o teste **desde o começo**: a preparação de cima é refeita, e uma seção não atrapalha a outra. Uma macro só, `REQUIRE`, serve para qualquer comparação.

## Qual escolher

| | GoogleTest | Catch2 |
| --- | --- | --- |
| Preparação repetida | Classe com `SetUp` | `SECTION` |
| [Mocks](/conceitos/mocks-em-cpp) | Vêm junto (GoogleMock) | Precisa de outra biblioteca |
| Medir desempenho | Usa o Google Benchmark | Já traz um, pequeno |
| Rodar só alguns | `--gtest_filter=Vida.*` | `./testes "[vida]"` |
| Mais visto em | Empresas, projetos grandes | Projetos pequenos e médios |

Os dois servem. Escolha um e não misture. Existe ainda o **doctest**, parecido com o Catch2 e mais leve para compilar.

No CMake, com `enable_testing()` e `gtest_discover_tests(testes)` ou `catch_discover_tests(testes)`, o `ctest` roda todos. O projeto completo está em [Integração contínua](/conceitos/integracao-continua-para-cpp).

> [!atencao] O teste que nunca falhou
>
> Um teste que passou de primeira pode não estar testando nada. Quebre o código de propósito uma vez, e veja o vermelho aparecer. Se ele continuar verde, a pergunta está errada.
