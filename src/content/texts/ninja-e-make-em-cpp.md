> [!definicao]
>
> **Make** e **Ninja** são executores de tarefas. Recebem uma lista que diz "este arquivo é feito **daqueles**, com **este comando**", olham as datas e executam só o necessário. O CMake escreve essa lista, e um deles a cumpre.

> [!analogia] Só a louça suja
>
> Depois do almoço, ninguém tira do armário os pratos limpos para lavar de novo. Lava-se **o que foi usado**. O Make olha prato por prato e decide. O Ninja recebeu a lista do que foi usado já pronta, e chama a família inteira para lavar junto.

```animacao
so-a-louca-suja-cpp
```

## Um Makefile à mão

Vale escrever um, uma vez, para entender o que o CMake faz por você:

```cpp mapa.h
#pragma once
int baterias();
```

```cpp mapa.cpp
#include "mapa.h"
int baterias() { return 3; }
```

```cpp main.cpp
#include <cstdio>
#include "mapa.h"
int main() { std::printf("baterias: %d\n", baterias()); }
```

```text Makefile
faisca: main.o mapa.o
	g++ main.o mapa.o -o faisca

main.o: main.cpp mapa.h
	g++ -std=c++23 -c main.cpp

mapa.o: mapa.cpp mapa.h
	g++ -std=c++23 -c mapa.cpp
```

Cada regra tem três partes: o que se quer, **de que é feito** e o comando. O recuo precisa ser um **tab**, não espaços. É a pegadinha mais antiga do Make.

```bash
make
make
```

```text saída
g++ -std=c++23 -c main.cpp
g++ -std=c++23 -c mapa.cpp
g++ main.o mapa.o -o faisca
make: 'faisca' is up to date.
```

Na segunda vez ele não faz nada. Agora mude só o `mapa.cpp`, e depois o `mapa.h`:

```bash
touch mapa.cpp && make
echo ---
touch mapa.h && make
```

```text saída
g++ -std=c++23 -c mapa.cpp
g++ main.o mapa.o -o faisca
---
g++ -std=c++23 -c main.cpp
g++ -std=c++23 -c mapa.cpp
g++ main.o mapa.o -o faisca
```

O `.cpp` refez um arquivo; o `.h`, os dois que o incluem. Em um projeto de mil arquivos, um cabeçalho usado por todos custa uma compilação inteira. É o motivo de existir o artigo sobre [include enxuto](/conceitos/unity-builds-e-include-enxuto).

E se você esquecer de escrever `mapa.h` na regra? O Make acredita em você, não recompila, e o programa fica com metade velha. Por isso quase ninguém mantém Makefile grande à mão.

## O Ninja

O arquivo dele se chama `build.ninja` e foi pensado para ser **gerado**. Não tem `if`, nem laço, nem esperteza. Em troca, começa a trabalhar quase na hora, mesmo com dezenas de milhares de arquivos.

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
set(CMAKE_CXX_SCAN_FOR_MODULES OFF)        # não usamos módulos: menos passos
add_executable(faisca main.cpp mapa.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
```

```bash
cmake -B build -G Ninja
ninja -C build
```

```text saída
ninja: Entering directory `build'
[1/3] Building CXX object CMakeFiles/faisca.dir/mapa.cpp.o
[2/3] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[3/3] Linking CXX executable faisca
```

O `-G` escolhe o **gerador**. Para não repetir, defina a variável de ambiente `CMAKE_GENERATOR=Ninja` ou ponha em um [preset](/conceitos/cmake-presets-em-cpp). Usar `cmake --build build` dá no mesmo e funciona com qualquer gerador.

## "Por que ele recompilou isso?"

A melhor pergunta para o Ninja:

```bash
touch mapa.h
ninja -C build -d explain
```

```text saída
ninja explain: output CMakeFiles/faisca.dir/mapa.cpp.o older than most recent input mapa.h (datas)
[1/3] Building CXX object CMakeFiles/faisca.dir/mapa.cpp.o
ninja explain: output CMakeFiles/faisca.dir/main.cpp.o older than most recent input mapa.h (datas)
[2/3] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[3/3] Linking CXX executable faisca
```

Ele aponta o culpado pelo nome. Quando **tudo** recompila a cada comando, a resposta está aqui: em geral é um arquivo gerado de novo sem ter mudado.

## Lado a lado

| | Make | Ninja |
| --- | --- | --- |
| Arquivo | `Makefile` | `build.ninja` |
| Feito para | Gente e programas | Programas |
| Vários ao mesmo tempo | Com `-j8` | Já é o normal |
| Saída na tela | Cada comando | Uma linha de progresso |
| Se o comando mudar | Não percebe | Refaz |
| Onde está | Em todo Linux | Pacote `ninja-build`, e dentro do Visual Studio |

Cuidado com `make -j` **sem número**: ele abre quantos puder e engasga a máquina. Com pouca memória, limite também o Ninja: `ninja -j4`. Cada arquivo de C++ pode gastar centenas de megabytes enquanto compila.

No Windows, o Visual Studio usa o MSBuild por padrão, e aceita projetos CMake com Ninja também.

## Outros usos do make

Muita gente usa o `Makefile` como uma lista de atalhos do projeto:

```text Makefile de atalhos
.PHONY: montar testar
montar:
	cmake --build build
testar: montar
	ctest --test-dir build
```

O `.PHONY` avisa que `montar` é um nome, e não um arquivo a ser criado. Sem ele, no dia em que existir uma pasta chamada `testar`, o comando para de funcionar.

> [!atencao] O relógio torto
>
> Os dois confiam nas **datas** dos arquivos. Se o relógio do computador voltou, ou se os arquivos vieram de outra máquina com hora adiantada, eles podem deixar de recompilar algo que mudou. Se o resultado parece impossível, monte do zero uma vez antes de caçar o defeito no código.
