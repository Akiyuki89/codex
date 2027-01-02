> [!definicao]
>
> O **CMake** é um programa que lê a descrição do seu projeto, no arquivo `CMakeLists.txt`, e prepara a montagem dele. Ele mesmo não compila. Escreve as ordens para quem compila: o Ninja, o Make, o Visual Studio ou o Xcode.

> [!analogia] O mestre de obras
>
> O dono da casa diz ao **mestre de obras**: "quero dois quartos e uma cozinha". Não diz quantos tijolos, nem a que horas chega o cimento. O mestre transforma o pedido em **ordens** para cada equipe. Trocou a equipe de pedreiros? O pedido do dono é o mesmo.

```animacao
mestre-de-obras-cpp
```

## Por que não usar só o g++

Com um arquivo, `g++ main.cpp -o jogo` resolve. Com vinte, aparecem três problemas: o comando fica enorme, tudo é recompilado a cada mudança, e quem usa Windows precisa de outro comando. O CMake cuida dos três.

## Quatro linhas

O projeto tem três arquivos:

```cpp mapa.h
#pragma once
#include <string>

int contarBaterias(const std::string& mapa);
```

```cpp mapa.cpp
#include "mapa.h"
#include <algorithm>

int contarBaterias(const std::string& mapa) {
  return int(std::count(mapa.begin(), mapa.end(), '*'));
}
```

```cpp main.cpp
#include <print>
#include "mapa.h"

int main() {
  std::println("baterias no mapa: {}", contarBaterias("..*..*.\n.*....."));
}
```

E a receita:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)

add_executable(faisca main.cpp mapa.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
```

| Linha | O que diz |
| --- | --- |
| `cmake_minimum_required` | A versão mais antiga do CMake que serve |
| `project` | O nome do projeto e as linguagens (`CXX` é C++) |
| `add_executable` | O programa `faisca` é feito destes `.cpp` |
| `target_compile_features` | Use C++23 neste programa |

Os `.h` não entram na lista: o CMake descobre quem inclui quem.

## Preparar e montar

```bash
cmake -B build
cmake --build build
./build/faisca
```

O primeiro comando **prepara**. Ele procura o compilador e cria a pasta `build`, onde fica tudo o que é gerado:

```text saída
-- The CXX compiler identification is GNU 15.2.0
-- Detecting CXX compiler ABI info
-- Detecting CXX compiler ABI info - done
-- Check for working CXX compiler: /usr/bin/c++ - skipped
-- Detecting CXX compile features
-- Detecting CXX compile features - done
-- Configuring done
-- Generating done
-- Build files have been written to: /home/ana/faisca/build
```

O segundo **monta**, e o terceiro roda:

```text saída
[1/6] Scanning mapa.cpp for CXX dependencies
[2/6] Scanning main.cpp for CXX dependencies
[3/6] Generating CXX dyndep file CMakeFiles/faisca.dir/CXX.dd
[4/6] Building CXX object CMakeFiles/faisca.dir/mapa.cpp.o
[5/6] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[6/6] Linking CXX executable faisca
baterias no mapa: 3
```

As linhas *Scanning* e *dyndep* procuram [módulos do C++20](/conceitos/modulos-do-cpp-20), e aparecem mesmo em projetos que não os usam. As que interessam são as três últimas: dois arquivos compilados e um programa juntado.

Mude só o `main.cpp` e peça para montar outra vez:

```bash
cmake --build build
```

```text saída
[1/5] Scanning main.cpp for CXX dependencies
[2/5] Generating CXX dyndep file CMakeFiles/faisca.dir/CXX.dd
[3/4] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[4/4] Linking CXX executable faisca
```

O `mapa.cpp` não mudou e nem aparece: o resultado dele foi aproveitado. Na prática, você prepara uma vez e depois repete só o segundo comando. Se mexer na receita, ele se prepara sozinho.

## Debug ou Release

| Tipo | Para quê | O que liga |
| --- | --- | --- |
| `Debug` | Procurar erros | Símbolos de depuração, sem otimizar |
| `Release` | Entregar | Otimização, sem os `assert` |
| `RelWithDebInfo` | Medir desempenho e receber relatórios de falha | Otimização **e** símbolos |

```bash
cmake -B build-debug -DCMAKE_BUILD_TYPE=Debug
cmake -B build-release -DCMAKE_BUILD_TYPE=Release
```

Duas pastas, duas montagens que não se atrapalham. Sem escolher nada, o Make e o Ninja não ligam nem uma coisa nem outra, e o jogo fica lento sem motivo aparente.

O Visual Studio e o Xcode funcionam de outro jeito: uma pasta serve para todos os tipos, e a escolha vai na montagem, com `cmake --build build --config Release`.

## Perguntas e mensagens

A receita pode ter **opções**, que a pessoa liga com `-D`:

```cmake
option(FAISCA_TRAPACAS "Liga as teclas de trapaça" OFF)
if(FAISCA_TRAPACAS)
  target_compile_definitions(faisca PRIVATE TEM_TRAPACAS=1)
endif()
message(STATUS "trapaças: ${FAISCA_TRAPACAS}")
```

Quem usa `cmake -B build -DFAISCA_TRAPACAS=ON` recebe o programa com a macro `TEM_TRAPACAS`. A escolha fica **guardada** na pasta `build`, no arquivo `CMakeCache.txt`. Vale até você mudar ou apagar a pasta.

## Quando dá errado

| Mensagem | O que houve |
| --- | --- |
| `does not appear to contain CMakeLists.txt` | Você está na pasta errada |
| `Cannot find source file` | Nome errado em `add_executable`, ou uma maiúscula trocada |
| `undefined reference to contarBaterias` | Faltou pôr o `mapa.cpp` na lista |
| `No CMAKE_CXX_COMPILER could be found` | Não há [compilador](/conceitos/instalar-um-compilador-gcc-clang-e-msvc-em-cpp) instalado |
| Nada do que você muda faz efeito | Um valor antigo no cache: apague a pasta `build` |

> [!nao] Não guarde a build no Git
>
> Ela é refeita a qualquer hora e tem caminhos do seu computador dentro. Escreva `build*/` no `.gitignore`. O que se guarda é a receita.

> [!atencao] Pegar todos os .cpp com GLOB
>
> `file(GLOB fontes *.cpp)` parece prático. Só que o CMake olha a pasta **na hora de preparar**. Um arquivo novo, vindo do colega, não entra na montagem até alguém preparar de novo, e o erro é um `undefined reference` sem explicação. Liste os arquivos.
