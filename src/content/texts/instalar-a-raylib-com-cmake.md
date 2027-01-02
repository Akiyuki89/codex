> [!definicao]
>
> O **CMake** é um programa que lê uma receita, o arquivo `CMakeLists.txt`, e prepara a montagem do seu projeto em qualquer sistema. Com uma parte dele chamada **FetchContent**, a receita também **baixa a raylib** e a compila junto com o seu jogo.

> [!analogia] O pedido com número da peça
>
> Quando falta uma dobradiça, seu Tião não escreve "manda uma dobradiça". Ele escreve **o endereço do fornecedor e o número exato da peça**. Chega sempre a mesma, e qualquer aprendiz consegue repetir o pedido. O `CMakeLists.txt` é esse bilhete.

```animacao
pedido-com-numero-da-peca-cpp
```

## Antes: as ferramentas

Você precisa de três coisas: o [compilador](/conceitos/instalar-um-compilador-gcc-clang-e-msvc-em-cpp), o CMake e o Git, que faz o download.

| Sistema | O que instalar |
| --- | --- |
| Windows | Visual Studio com "Desenvolvimento para desktop com C++" (o CMake vem junto) e o Git |
| macOS | `xcode-select --install` e `brew install cmake` |
| Ubuntu e Debian | `build-essential`, `git`, `cmake` e os pacotes abaixo |

No Linux, a janela e o som dependem de arquivos do sistema. A documentação da raylib pede estes, no Ubuntu:

```bash
sudo apt install build-essential git cmake libasound2-dev libx11-dev \
  libxrandr-dev libxi-dev libgl1-mesa-dev libglu1-mesa-dev \
  libxcursor-dev libxinerama-dev libwayland-dev libxkbcommon-dev
```

## A pasta do projeto

```arvore
faisca/
├── CMakeLists.txt (a receita)
└── main.cpp (o jogo)
```

O jogo, por enquanto, é uma janela:

```cpp main.cpp
#include <raylib.h>

int main() {
  InitWindow(640, 360, "Faísca");
  SetTargetFPS(60);
  while (!WindowShouldClose()) {
    BeginDrawing();
    ClearBackground(DARKBLUE);
    DrawText("Funcionou!", 180, 150, 50, YELLOW);
    EndDrawing();
  }
  CloseWindow();
}
```

E a receita:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES C CXX)

include(FetchContent)
FetchContent_Declare(raylib
  GIT_REPOSITORY https://github.com/raysan5/raylib.git
  GIT_TAG 6.2
  GIT_SHALLOW TRUE)
FetchContent_MakeAvailable(raylib)

add_executable(faisca main.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
target_link_libraries(faisca PRIVATE raylib)
```

Linha por linha:

| Trecho | O que pede |
| --- | --- |
| `project(... C CXX)` | O projeto usa C (a raylib) e C++ (o jogo) |
| `GIT_TAG 6.2` | A versão exata: daqui a um ano, a receita monta a mesma coisa |
| `GIT_SHALLOW TRUE` | Baixa só essa versão, sem o histórico inteiro |
| `add_executable` | O programa `faisca` é feito do `main.cpp` |
| `cxx_std_23` | Liga o C++23 |
| `target_link_libraries` | Junta a raylib ao programa |

## Preparar e montar

Dentro da pasta `faisca`:

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
```

O primeiro comando lê a receita, baixa a raylib e cria a pasta `build`. O segundo compila. No final aparece algo assim:

```text saída
[8/11] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[9/11] Building C object _deps/raylib-build/raylib/CMakeFiles/raylib.dir/rmodels.c.o
[10/11] Linking C static library _deps/raylib-build/raylib/libraylib.a
[11/11] Linking CXX executable faisca
```

Agora rode. No Linux e no macOS é `./build/faisca`. No Windows com Visual Studio, o programa fica em `build\Debug\faisca.exe`.

Mude a cor do texto no `main.cpp` e peça só o segundo comando:

```bash
cmake --build build
```

```text saída
[1/4] Scanning main.cpp for CXX dependencies
[2/4] Generating CXX dyndep file CMakeFiles/faisca.dir/CXX.dd
[3/4] Building CXX object CMakeFiles/faisca.dir/main.cpp.o
[4/4] Linking CXX executable faisca
```

Desta vez só o que é seu foi refeito. A raylib já estava pronta e ficou quieta.

## O caminho curto, sem CMake

Para um arquivo só, quem já tem a raylib instalada no sistema compila direto. É assim que os exemplos deste módulo aparecem:

```bash
g++ -std=c++23 main.cpp -o faisca -lraylib
```

`-lraylib` pede ao **linker**, o programa que junta as partes, que inclua a biblioteca. No Linux ele costuma precisar das vizinhas também: `-lraylib -lGL -lm -lpthread -ldl -lrt -lX11`.

Se você usa o projeto com CMake, não precisa de nada disso: troque o conteúdo do `main.cpp` pelo do exemplo e monte de novo.

## Quando dá errado

| Mensagem | O que houve |
| --- | --- |
| `raylib.h: No such file or directory` | O compilador não achou a biblioteca: faltou o `target_link_libraries` ou a instalação |
| `undefined reference to 'InitWindow'` | Compilou, mas faltou juntar: `-lraylib` no fim do comando |
| `X11/Xlib.h` ou `alsa/asoundlib.h` não encontrado | Faltam os pacotes do Linux listados acima |
| Erro de rede no primeiro comando | O Git não conseguiu baixar; confira a conexão e apague a pasta `build` |

A segunda mensagem é tão comum que tem artigo próprio sobre [o linker](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp).

> [!nao] Não guarde a pasta build
>
> Ela é refeita a qualquer hora pela receita. No Git, ponha `build/` no arquivo `.gitignore`. O que se guarda é o bilhete do pedido, não a dobradiça.

> [!atencao] Versão solta
>
> Trocar `GIT_TAG 6.2` por `master` pega o que estiver na página hoje. Amanhã o projeto pode não montar mais, sem você ter mudado nada. Fixe sempre a versão e suba de propósito.
