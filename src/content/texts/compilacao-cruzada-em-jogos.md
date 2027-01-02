> [!definicao]
>
> **Compilação cruzada** é compilar em uma máquina um programa feito para **outra**. A que compila se chama **host** (anfitriã); a que vai rodar, **target** (alvo). Ninguém compila um jogo dentro de um celular ou de um console: compila no computador e envia pronto.

> [!analogia] A fôrma do pé do cliente
>
> O sapateiro calça 42, e a cliente, 35. Ele não prova o sapato no próprio pé. Trabalha em cima de uma **fôrma** de madeira com as medidas dela. A bancada, o martelo e a cola são os dele; o **molde** é o dela. No fim o sapato não serve nele, e é assim que tem de ser.

```animacao
forma-do-pe-do-cliente-cpp
```

## Por que o programa não serve nos dois

Um executável tem instruções de **um** processador, no formato de **um** sistema. O comando `file` mostra:

```cpp bateria.cpp
long cargaTotal(const long* cargas, long quantas) {
  long soma = 0;
  for (long i = 0; i < quantas; ++i) soma += cargas[i];
  return soma;
}
```

O GCC do meu computador sabe gerar código para o processador de 64 bits dele e também para os de 32 bits da mesma família. Serve como um primeiro cruzamento:

```bash
g++ -c bateria.cpp -o para64.o
g++ -m32 -c bateria.cpp -o para32.o
file para64.o para32.o
```

```text saída
para64.o: ELF 64-bit LSB relocatable, x86-64, version 1 (SYSV)
para32.o: ELF 32-bit LSB relocatable, Intel i386, version 1 (SYSV)
```

O mesmo `.cpp`, dois resultados que não se misturam. E não muda só o processador: mudam os **tamanhos**. Ponha no código uma certeza que só vale aqui:

```cpp certeza.cpp
static_assert(sizeof(long) == 8, "este código conta com long de 8 bytes");
```

```bash
g++ -c certeza.cpp && echo "64 bits: passou"
g++ -m32 -c certeza.cpp
```

```text saída
64 bits: passou
certeza.cpp:1:28: error: static assertion failed: este código conta com long de 8 bytes
    1 | static_assert(sizeof(long) == 8, "este código conta com long de 8 bytes");
      |               ~~~~~~~~~~~~~^~~~
certeza.cpp:1:28: note: the comparison reduces to ‘(4 == 8)’
```

O `static_assert` é uma ótima ferramenta nesse assunto: ele confere **no alvo**, sem precisar rodar nada lá.

## As três peças

| Peça | O que é |
| --- | --- |
| Compilador para o alvo | Roda aqui e gera código de lá |
| *Sysroot* | Uma cópia dos cabeçalhos e bibliotecas do sistema de lá |
| Bibliotecas do jogo | raylib, SDL e as outras, **compiladas para lá** |

A terceira é onde mais se tropeça. O linker recusa juntar um `.a` do seu Linux a um programa para ARM. Por isso ajuda tanto baixar as bibliotecas **como código** e compilá-las junto, com [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp) ou [vcpkg e Conan](/conceitos/dependencias-com-vcpkg-e-conan).

## Contar ao CMake

O **arquivo de toolchain** descreve o destino. Este monta para Windows a partir do Linux, com um GCC especial chamado MinGW-w64:

```cmake windows.cmake
set(CMAKE_SYSTEM_NAME Windows)
set(CMAKE_SYSTEM_PROCESSOR x86_64)

set(CMAKE_C_COMPILER   x86_64-w64-mingw32-gcc)
set(CMAKE_CXX_COMPILER x86_64-w64-mingw32-g++)
set(CMAKE_RC_COMPILER  x86_64-w64-mingw32-windres)

set(CMAKE_FIND_ROOT_PATH /usr/x86_64-w64-mingw32)
set(CMAKE_FIND_ROOT_PATH_MODE_PROGRAM NEVER)
set(CMAKE_FIND_ROOT_PATH_MODE_LIBRARY ONLY)
set(CMAKE_FIND_ROOT_PATH_MODE_INCLUDE ONLY)
```

As três últimas linhas dizem: **programas**, procure aqui; **bibliotecas** e **cabeçalhos**, só na pasta do alvo. Sem isso, o CMake acha os do seu sistema e mistura tudo.

O uso é o de sempre, com uma opção a mais e uma pasta separada. No Ubuntu, o pacote se chama `g++-mingw-w64-x86-64`. Estes comandos são para a sua máquina, e não foram executados aqui:

```bash
cmake -B build-windows -DCMAKE_TOOLCHAIN_FILE=windows.cmake
cmake --build build-windows
```

Alguns aparelhos já entregam esse arquivo pronto:

| Destino | De onde vem a toolchain |
| --- | --- |
| Android | No NDK, o pacote de C++ do Google: `build/cmake/android.toolchain.cmake` |
| Navegador | No Emscripten: o `emcmake` a escolhe por você |
| iOS | Sem arquivo: o CMake usa `-DCMAKE_SYSTEM_NAME=iOS`, em um Mac com Xcode |
| Consoles | No kit do fabricante, com contrato |

## Cuidados no seu projeto

- **Ferramentas do próprio jogo.** Se a montagem compila um conversor de imagens e em seguida o **executa**, ele precisa ser feito para o host, e não para o alvo. Monte as ferramentas em separado.
- **Testes.** O executável do alvo não roda aqui. O CMake aceita um programa que o ajude, como o Wine ou o QEMU, na variável `CMAKE_CROSSCOMPILING_EMULATOR`.
- **Uma pasta por alvo.** Nunca aproveite a `build` de outro destino.

Com [presets](/conceitos/cmake-presets-em-cpp), cada destino vira um nome, e ninguém precisa decorar as opções.

> [!atencao] Compilou, então está pronto
>
> O compilador confere tipos. Ele não sabe que o aparelho tem metade da memória, outro driver de vídeo e um processador que esquenta. Reserve tempo para rodar **lá**, desde a primeira semana.
