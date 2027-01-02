> [!definicao]
>
> Um **target** (alvo) é uma peça que o CMake sabe montar: um executável ou uma biblioteca. Cada um guarda as suas **propriedades**: pastas de cabeçalhos, opções do compilador, bibliotecas de que precisa. No CMake moderno tudo é dito **sobre um target**, e nada vale para o projeto todo.

> [!analogia] O aviso do amendoim
>
> A padaria compra um recheio pronto. Na etiqueta está escrito: "**contém amendoim**". Quem faz o bolo com esse recheio precisa repetir o aviso, e quem serve o bolo também. O aviso **viaja com o ingrediente**. Já a marca da panela usada para cozinhar o recheio não interessa a ninguém lá fora.

```animacao
aviso-do-amendoim-cpp
```

## Três palavras

Toda propriedade leva uma destas palavras, que diz **para quem** ela vale:

| Palavra | Vale para a peça | Vale para quem usa a peça | No exemplo |
| --- | --- | --- | --- |
| `PRIVATE` | Sim | Não | A marca da panela |
| `INTERFACE` | Não | Sim | "Conserve na geladeira" |
| `PUBLIC` | Sim | Sim | "Contém amendoim" |

Como escolher? Olhe o **cabeçalho** da biblioteca. O que aparece nele, quem usa também precisa: `PUBLIC`. O que só aparece nos `.cpp`: `PRIVATE`.

## Uma cadeia de três

`vetor` é usado no cabeçalho de `fisica`, e `fisica` é usada pelo jogo:

```arvore
faisca/
├── CMakeLists.txt
├── main.cpp
├── vetor/include/vetor.h
└── fisica/
    ├── include/fisica.h
    └── fisica.cpp
```

```cpp vetor/include/vetor.h
#pragma once
struct Vetor { float x = 0, y = 0; };
```

```cpp fisica/include/fisica.h
#pragma once
#include "vetor.h"                       // aparece no cabeçalho: quem usa física precisa dele

Vetor cair(Vetor velocidade, float segundos);
```

```cpp fisica/fisica.cpp
#include "fisica.h"

Vetor cair(Vetor v, float s) { return {v.x, v.y + GRAVIDADE * s}; }
```

```cpp main.cpp
#include <print>
#include "fisica.h"

int main() {
  const Vetor v = cair({60, 0}, 0.5f);
  std::println("velocidade: ({}, {})", v.x, v.y);
}
```

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
set(CMAKE_CXX_SCAN_FOR_MODULES OFF)                            # não usamos módulos do C++20

add_library(vetor INTERFACE)                                   # só tem cabeçalho
target_include_directories(vetor INTERFACE vetor/include)

add_library(fisica STATIC fisica/fisica.cpp)
target_include_directories(fisica PUBLIC fisica/include)
target_compile_features(fisica PUBLIC cxx_std_23)
target_compile_definitions(fisica PRIVATE GRAVIDADE=900.0f)    # detalhe interno
target_link_libraries(fisica PUBLIC vetor)

add_executable(faisca main.cpp)
target_link_libraries(faisca PRIVATE fisica)                   # pede uma, recebe tudo
```

```bash
cmake -B build && cmake --build build && ./build/faisca
```

```text saída
[1/4] Building CXX object CMakeFiles/fisica.dir/fisica/fisica.cpp.o
[2/4] Linking CXX static library libfisica.a
[3/4] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[4/4] Linking CXX executable faisca
velocidade: (60, 450)
```

O `faisca` só falou em `fisica`. Mesmo assim recebeu a pasta de `vetor` e o C++23, porque os dois são `PUBLIC`. O valor da gravidade ficou lá dentro.

## Errar a palavra

Troque a última linha de `fisica` para `PRIVATE vetor`. A física compila, e quem quebra é o **jogo**:

```text saída
fisica/include/fisica.h:2:10: fatal error: vetor.h: No such file or directory
    2 | #include "vetor.h"                       // aparece no cabeçalho: quem usa física precisa dele
compilation terminated.
```

É o aviso do amendoim apagado: quem comeu o bolo descobriu sozinho. Quando um cabeçalho "não é encontrado" ao usar uma biblioteca, confira essa palavra antes de qualquer coisa.

## O jeito antigo e o atual

Muito tutorial ensina comandos que valem para **tudo** o que vier depois deles:

| Antigo, para a pasta toda | Atual, por target |
| --- | --- |
| `include_directories(...)` | `target_include_directories(alvo ...)` |
| `link_libraries(...)` | `target_link_libraries(alvo ...)` |
| `add_definitions(-DX)` | `target_compile_definitions(alvo ...)` |
| `set(CMAKE_CXX_FLAGS "...")` | `target_compile_options(alvo ...)` |

Com os antigos, o `-Wall` do seu código passa a valer para as bibliotecas dos outros, e chovem avisos que não são seus.

## Um target só para os avisos

Como `INTERFACE` é "só para quem usa", dá para criar uma peça que **não compila nada** e carrega as suas regras:

```cmake
add_library(rigor INTERFACE)
target_compile_options(rigor INTERFACE
  $<$<CXX_COMPILER_ID:MSVC>:/W4>
  $<$<NOT:$<CXX_COMPILER_ID:MSVC>>:-Wall -Wextra>)

target_link_libraries(fisica PRIVATE rigor)
target_link_libraries(faisca PRIVATE rigor)
```

O texto com `$<...>` se chama **generator expression**. Leia de dentro para fora: "se o compilador for o MSVC, use `/W4`; se não for, use `-Wall -Wextra`".

## Nomes com ::

Bibliotecas de fora aparecem como `nlohmann_json::nlohmann_json` ou `SDL3::SDL3`. O `::` é um aviso de segurança. Se o CMake não conhecer um nome com `::`, ele **para** na preparação. Um nome comum, como `SDL3`, seria entendido como "deve ser um arquivo do sistema", e o erro só apareceria no fim, no linker. Dê o mesmo cuidado às suas:

```cmake
add_library(faisca::fisica ALIAS fisica)
```

> [!atencao] PUBLIC em tudo para não pensar
>
> Funciona, e cobra depois. Cada detalhe interno vaza para o projeto inteiro: mexer em uma opção da física recompila a interface, o som e os testes. Comece com `PRIVATE` e troque só quando um cabeçalho pedir.
