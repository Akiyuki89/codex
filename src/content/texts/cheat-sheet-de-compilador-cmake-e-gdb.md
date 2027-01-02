> [!definicao]
>
> Três ferramentas que você usa todo dia, com os comandos que **valem a pena saber**. Os exemplos desta página foram executados.

> [!analogia] A parede do fundo
>
> Serra, lixadeira e **lupa**. A serra corta, a lixadeira prepara o lote, e a lupa serve quando algo saiu errado e ninguém sabe por quê.

## g++ e clang++

| Opção | Faz |
| --- | --- |
| `-std=c++23` | Escolhe a versão |
| `-Wall -Wextra -Wpedantic` | Avisos |
| `-Werror` | Aviso vira erro |
| `-g` | Guarda nomes e linhas, para depurar |
| `-O0`, `-O2`, `-O3` | Sem otimizar, o normal, o agressivo |
| `-DNDEBUG` | Desliga os `assert` |
| `-fsanitize=address,undefined` | Acusa memória e comportamento indefinido |
| `-fsanitize=thread` | Acusa disputa entre threads. Não junta com o de cima |
| `-I pasta`, `-L pasta`, `-lnome` | Cabeçalhos, bibliotecas, ligar `libnome` |
| `-c` | Só compila, gera `.o` |
| `-E`, `-S` | Mostra o que o pré-processador fez, e o assembly |

No Visual Studio: `/std:c++latest`, `/W4`, `/WX`, `/Zi`, `/O2`, `/fsanitize=address`.

## CMake: um modelo

```text pastas
faisca/
  CMakeLists.txt
  src/main.cpp  src/luz.cpp  src/luz.hpp
  testes/luz_teste.cpp
```

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.25)
project(faisca LANGUAGES CXX)

add_library(regras src/luz.cpp)                       # o que se testa, sem janela
target_include_directories(regras PUBLIC src)
target_compile_features(regras PUBLIC cxx_std_23)
target_compile_options(regras PRIVATE -Wall -Wextra)

add_executable(faisca src/main.cpp)
target_link_libraries(faisca PRIVATE regras)

enable_testing()
add_executable(testes testes/luz_teste.cpp)
target_link_libraries(testes PRIVATE regras)
add_test(NAME luz COMMAND testes)
```

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
cmake --build build -j
ctest --test-dir build --output-on-failure
./build/faisca
```

```text as duas últimas linhas de cada um
-- Generating done (0.0s)
[6/6] Linking CXX executable faisca
1/1 Test #1: luz ..............................   Passed    0.00 sec
100% tests passed, 0 tests failed out of 1
bateria: 0
```

| Quero | Escreva |
| --- | --- |
| Uma biblioteca instalada | `find_package(raylib REQUIRED)` e `target_link_libraries(jogo PRIVATE raylib)` |
| Baixar uma ao configurar | `FetchContent_Declare` com a **versão** fixa |
| `PRIVATE`, `PUBLIC`, `INTERFACE` | Só eu uso, eu e quem me usa, só quem me usa |
| Recomeçar do zero | Apagar a pasta `build` |
| Ver os comandos | `cmake --build build -v` |

## GDB

| Comando | Faz |
| --- | --- |
| `gdb ./jogo` e `run` | Abre, e roda |
| `break luz.cpp:3`, `break gastar` | Para ali |
| `break gastar if bateria < 5` | Para só nesse caso |
| `next`, `step`, `finish` | Próxima linha, entrar, sair da função |
| `continue` | Seguir até a próxima parada |
| `print x`, `print v.size()` | Mostra |
| `info locals`, `bt` | Variáveis daqui, e **quem chamou quem** |
| `frame 2` | Ir para outro nível da pilha |
| `watch x` | Parar quando **mudar** |
| `quit` | Sair |

Uma sessão inteira, sem abrir janela:

```bash
gdb -q -batch -ex 'break gastar if segundos > 8' -ex run -ex 'info args' -ex finish -ex bt ./build/faisca
```

```text saída
Breakpoint 1 at 0x…: file src/luz.cpp, line 3.
Breakpoint 1, gastar (bateria=4, segundos=12) at src/luz.cpp:3
3	    int resta = bateria - segundos / 2;
bateria = 4
segundos = 12
0x… in main () at src/main.cpp:5
5	    for (int t = 4; t <= 12; t += 4) bateria = gastar(bateria, t);
Value returned is $1 = 0
#0  0x… in main () at src/main.cpp:5
```

No VS Code e no Visual Studio, F9 marca a parada, F5 roda, F10 passa e F11 entra.

> [!atencao] Medir em Debug engana
>
> Sem `-O2`, o C++ pode ficar dez vezes mais lento, e em lugares que a versão final nem tem. Depure em `Debug`. Meça em `RelWithDebInfo`.
