> [!definicao]
>
> **Integração contínua** (CI) é juntar o trabalho de todos várias vezes ao dia e deixar uma máquina conferir cada junção. Ela baixa o código, monta, roda os testes e avisa. Em C++ isso vale em dobro: cada compilador e cada sistema reclamam de coisas diferentes.

> [!analogia] O ensaio a cada mudança de fala
>
> No grupo de teatro, alguém troca uma frase do segundo ato e acha que não mexe em nada. Mas aquela frase era a **deixa** para a luz apagar. Por isso o diretor tem uma regra: mudou uma fala, **ensaia-se a peça inteira** no mesmo dia. O tropeço aparece na quinta, com a sala vazia, e não na estreia.

```animacao
ensaio-a-cada-mudanca-cpp
```

## Primeiro, um comando só

Antes do servidor, tenha **um** comando que faz tudo. Se ele funciona na sua mesa, o servidor só precisa chamá-lo.

```arvore
faisca/
├── CMakeLists.txt
├── mapa.h
└── testes.cpp
```

```cpp mapa.h
#pragma once
#include <algorithm>
#include <string_view>

inline int contarBaterias(std::string_view mapa) { return int(std::ranges::count(mapa, '*')); }
```

```cpp testes.cpp
#include <gtest/gtest.h>
#include "mapa.h"

TEST(Mapa, ContaBaterias) { EXPECT_EQ(contarBaterias("..*.*"), 2); }
TEST(Mapa, MapaVazio) { EXPECT_EQ(contarBaterias(""), 0); }
```

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
set(CMAKE_CXX_SCAN_FOR_MODULES OFF)

find_package(GTest REQUIRED)
add_executable(testes testes.cpp)
target_compile_features(testes PRIVATE cxx_std_23)
target_link_libraries(testes PRIVATE GTest::gtest_main)

enable_testing()
include(GoogleTest)
gtest_discover_tests(testes)
```

```bash conferir.sh
set -e                                       # para no primeiro erro
cmake -B build -DCMAKE_BUILD_TYPE=Debug -DCMAKE_CXX_FLAGS="-Wall -Wextra -Werror"
cmake --build build
ctest --test-dir build --output-on-failure
```

```bash
bash conferir.sh
```

```text saída
[1/2] Building CXX object CMakeFiles/testes.dir/testes.cpp.o
[2/2] Linking CXX executable testes
1/2 Test #1: Mapa.ContaBaterias ...............   Passed    0.00 sec
2/2 Test #2: Mapa.MapaVazio ...................   Passed    0.00 sec
100% tests passed, 0 tests failed out of 2
```

O `set -e` é importante. Sem ele, a montagem falha e o script segue adiante, testando a versão de ontem. O `-Werror` transforma [aviso em erro](/conceitos/avisos-ligados-wall-wextra-e-werror-em-cpp): no servidor, aviso ignorado vira pilha de avisos.

## O servidor

No GitHub, o arquivo mora em `.github/workflows/`. Se é o seu primeiro, leia [Primeiro workflow](/conceitos/primeiro-workflow-do-github-actions). Este monta nos três sistemas. Ele é para o seu repositório, e não foi executado aqui:

```yaml .github/workflows/conferir.yml
name: conferir
on:
  push:
    branches: [main]
  pull_request:

jobs:
  montar:
    strategy:
      fail-fast: false
      matrix:
        sistema: [ubuntu-latest, windows-latest, macos-latest]
        tipo: [Debug, Release]
    runs-on: ${{ matrix.sistema }}
    steps:
      - uses: actions/checkout@v7
      - name: Preparar
        run: cmake -B build -DCMAKE_BUILD_TYPE=${{ matrix.tipo }}
      - name: Montar
        run: cmake --build build --config ${{ matrix.tipo }} --parallel
      - name: Testar
        run: ctest --test-dir build -C ${{ matrix.tipo }} --output-on-failure
```

| Trecho | Por quê |
| --- | --- |
| `matrix` | Três sistemas vezes dois tipos: seis montagens lado a lado |
| `fail-fast: false` | Se o Windows falhar, quero saber também do macOS |
| `--config` e `-C` | O Visual Studio escolhe o tipo nessa hora; os outros ignoram |
| `--output-on-failure` | Sem isso, só aparece "falhou", sem o motivo |

Com o GoogleTest, troque o `find_package` por [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp): a máquina do servidor é limpa e não o tem instalado.

## Uma rodada com vigias

Um teste pode passar por sorte, lendo memória que não é dele. Acrescente um trabalho só para os [sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido):

```yaml
  vigias:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: cmake -B build -DCMAKE_BUILD_TYPE=Debug -DCMAKE_CXX_FLAGS="-fsanitize=address,undefined -fno-sanitize-recover=all"
      - run: cmake --build build --parallel
      - run: ctest --test-dir build --output-on-failure
```

Outros trabalhos que valem o lugar: conferir o [clang-format](/conceitos/clang-format-e-clang-tidy), passar o clang-tidy nos arquivos mudados e, uma vez por noite, montar o pacote que vai ao jogador.

## Ficar rápido

Se a resposta demora uma hora, ninguém espera por ela. Os dois maiores ganhos:

- **Cache das compilações.** Guarde a pasta do [ccache](/conceitos/ccache-e-builds-rapidas) entre as rodadas, com a ação `actions/cache`.
- **Dependências prontas.** Guarde também o cache do vcpkg ou do Conan.

E divida: o que responde em cinco minutos roda a **cada envio**; o que leva uma hora, **à noite**.

## O que é diferente em jogos

| Problema | Saída |
| --- | --- |
| O servidor não tem placa de vídeo | Testar a lógica sem janela, como em [Testar código de jogo](/conceitos/testar-codigo-de-jogo) |
| Teste de imagem | Uma máquina própria com placa, ou desenho por software |
| O projeto tem 200 GB de arquivos | Não baixar os assets no trabalho que só compila |
| Montar a engine inteira leva horas | Máquina própria, que fica ligada com a pasta pronta |

Por causa das duas últimas linhas, muitos estúdios têm computadores próprios ligados ao serviço, ou usam Jenkins e TeamCity. A ideia é a mesma.

> [!atencao] O vermelho que virou paisagem
>
> Um teste que falha "de vez em quando" ensina a equipe a ignorar o aviso. Em um mês, ninguém olha mais. Conserte no dia, ou tire o teste da rodada e anote por quê. O verde precisa querer dizer alguma coisa.
