> [!definicao]
>
> **Instalar**, no CMake, é copiar o resultado da montagem para uma pasta limpa. **Exportar** é pôr junto arquivos que descrevem os [targets](/conceitos/cmake-moderno-targets-e-propriedades), para que outro projeto os encontre com `find_package`.

> [!analogia] O brinquedo na caixa da loja
>
> Na bancada, o carrinho está cercado de serragem, moldes e três rodas que não deram certo. Para a loja, seu Tião põe na caixa **o carrinho, as pilhas e o folheto**. A serragem fica. Quem compra lê o folheto e brinca, sem nunca ver a oficina.

```animacao
brinquedo-na-caixa-cpp
```

## A biblioteca

Uma só, pequena, que o estúdio quer usar em vários jogos:

```arvore
sorte/
├── CMakeLists.txt
├── sorteConfig.cmake.in
├── include/sorte/sorte.h
└── sorte.cpp
```

```cpp include/sorte/sorte.h
#pragma once
namespace sorte { int dado(int lados, unsigned semente); }
```

```cpp sorte.cpp
#include "sorte/sorte.h"

int sorte::dado(int lados, unsigned semente) {
  return int((semente * 1103515245u + 12345u) >> 16) % lados + 1;
}
```

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(sorte VERSION 1.2.0 LANGUAGES CXX)
include(GNUInstallDirs)
include(CMakePackageConfigHelpers)

add_library(sorte STATIC sorte.cpp)
add_library(sorte::sorte ALIAS sorte)
target_compile_features(sorte PUBLIC cxx_std_20)
target_sources(sorte PUBLIC FILE_SET HEADERS
  BASE_DIRS include FILES include/sorte/sorte.h)

# 1. o que vai na caixa
install(TARGETS sorte EXPORT sorteAlvos FILE_SET HEADERS)

# 2. o folheto, com os targets
set(pasta ${CMAKE_INSTALL_LIBDIR}/cmake/sorte)
install(EXPORT sorteAlvos NAMESPACE sorte:: DESTINATION ${pasta})

# 3. a capa do folheto e a versão
configure_package_config_file(sorteConfig.cmake.in sorteConfig.cmake INSTALL_DESTINATION ${pasta})
write_basic_package_version_file(sorteConfigVersion.cmake COMPATIBILITY SameMajorVersion)
install(FILES ${CMAKE_CURRENT_BINARY_DIR}/sorteConfig.cmake
              ${CMAKE_CURRENT_BINARY_DIR}/sorteConfigVersion.cmake DESTINATION ${pasta})
```

A capa é um modelo de duas linhas. Se a biblioteca dependesse de outra, ela seria procurada aqui, com `find_dependency`:

```cmake sorteConfig.cmake.in
@PACKAGE_INIT@
include("${CMAKE_CURRENT_LIST_DIR}/sorteAlvos.cmake")
```

O `FILE_SET HEADERS` resolve um problema antigo. Durante a montagem, os cabeçalhos estão em `sorte/include`. Depois, na pasta de instalação. Ele cuida dos dois endereços.

## Encher a caixa

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
cmake --install build --prefix ../caixa
```

```text saída
./include/sorte/sorte.h
./lib/cmake/sorte/sorteAlvos-release.cmake
./lib/cmake/sorte/sorteAlvos.cmake
./lib/cmake/sorte/sorteConfig.cmake
./lib/cmake/sorte/sorteConfigVersion.cmake
./lib/libsorte.a
```

Nenhum `.o`, nenhum `.cpp`. Sem o `--prefix`, a cópia iria para a pasta padrão do sistema, que pede permissão de administrador. Escolha sempre uma sua.

## Usar em outro projeto

Um jogo que não sabe nada sobre como `sorte` foi feita:

```cmake jogo/CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(jogo LANGUAGES CXX)

find_package(sorte 1.1 REQUIRED)

add_executable(jogo main.cpp)
target_link_libraries(jogo PRIVATE sorte::sorte)
```

```cpp jogo/main.cpp
#include <cstdio>
#include <sorte/sorte.h>

int main() { std::printf("%d %d %d\n", sorte::dado(6, 1), sorte::dado(6, 2), sorte::dado(6, 3)); }
```

```bash
cd ../jogo
cmake -B build -DCMAKE_PREFIX_PATH=../caixa
cmake --build build && ./build/jogo
```

```text saída
3 5 2
```

O `CMAKE_PREFIX_PATH` diz onde procurar. Quem vem do [vcpkg ou do Conan](/conceitos/dependencias-com-vcpkg-e-conan) recebe isso pronto.

## A versão que não serve

O jogo pede `1.1` e achou a `1.2.0`: serve. Se ele pedir a 2:

```bash
cmake -B build -DCMAKE_PREFIX_PATH=../caixa     # com find_package(sorte 2.0 REQUIRED)
```

```text saída
CMake Error at CMakeLists.txt:4 (find_package):
  Could not find a configuration file for package "sorte" that is compatible
  with requested version "2.0".

  The following configuration files were considered but not accepted:

    ../caixa/lib/cmake/sorte/sorteConfig.cmake, version: 1.2.0
      The version found is not compatible with the version requested.
```

O `SameMajorVersion` segue um combinado muito usado: mudou o **primeiro** número, algo quebrou; mudou o segundo, só há novidades. Se a sua biblioteca não cumpre isso, use `ExactVersion`.

## Vale a pena?

```ramos
Quem vai usar a biblioteca?
Só este projeto -> Não instale: add_subdirectory resolve
Dois ou três projetos seus -> FetchContent, apontando para o repositório
Outras equipes, ou gente de fora -> Instale e exporte
Precisa chegar sem o código-fonte -> Instale, e leia sobre ABI antes
```

O último caso exige cuidado. Uma biblioteca compilada só serve para quem usa um compilador compatível: veja [Estabilidade de ABI](/conceitos/estabilidade-de-abi-em-cpp).

> [!atencao] O caminho do seu computador na caixa
>
> Escrever `target_include_directories(sorte PUBLIC /projetos/sorte/include)` grava esse endereço **dentro do folheto**. No seu computador funciona; em qualquer outro, não. Use o `FILE_SET` e teste a caixa em outra pasta, com a original renomeada.
