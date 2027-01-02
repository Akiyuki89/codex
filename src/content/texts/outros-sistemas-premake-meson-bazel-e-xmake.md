> [!definicao]
>
> Um **sistema de build** descreve de que o programa é feito e cuida da montagem. O CMake é o mais usado em C++, e não é o único. **Premake**, **Meson**, **Bazel** e **xmake** fazem o mesmo trabalho com outra escrita e outras prioridades.

> [!analogia] Quatro transportadoras
>
> Para levar um sofá até a outra cidade, todas perguntam o mesmo: o que é, de onde sai e para onde vai. Uma tem formulário curto. Outra aceita bilhete escrito à mão. A terceira só compensa para quem manda **mil sofás por dia**. O sofá chega igual. A que o **vizinho já usa** costuma ser a escolha mais tranquila.

```animacao
quatro-transportadoras-cpp
```

## O mesmo programa em todos

Um executável `faisca`, feito de dois arquivos:

```cpp main.cpp
#include <cstdio>
int baterias();
int main() { std::printf("baterias: %d\n", baterias()); }
```

```cpp mapa.cpp
int baterias() { return 3; }
```

## Meson

A receita se chama `meson.build`. A linguagem é pequena de propósito: não tem como escrever um programa dentro dela.

```text meson.build
project('faisca', 'cpp',
  version: '1.0',
  default_options: ['cpp_std=c++23', 'warning_level=3'])

executable('faisca', 'main.cpp', 'mapa.cpp')
```

```bash
meson setup build
meson compile -C build
./build/faisca
```

```text saída
Project name: faisca
Project version: 1.0
Build targets in project: 1
[1/3] Compiling C++ object faisca.p/mapa.cpp.o
[2/3] Compiling C++ object faisca.p/main.cpp.o
[3/3] Linking target faisca
baterias: 3
```

Ele sempre usa o Ninja por baixo e se instala com o `pip`, do Python. É comum em programas livres do Linux, como partes do sistema gráfico.

Dos quatro, foi o único executado para este artigo. Os próximos exemplos seguem a documentação de cada ferramenta.

## Premake

A receita é um programa em **Lua**, no arquivo `premake5.lua`. O Premake só gera projetos, para o Visual Studio, o Xcode ou o Make, e sai de cena.

```lua premake5.lua
workspace "Faisca"
  configurations { "Debug", "Release" }

project "faisca"
  kind "ConsoleApp"
  language "C++"
  cppdialect "C++20"
  files { "main.cpp", "mapa.cpp" }

  filter "configurations:Debug"
    symbols "On"
  filter "configurations:Release"
    optimize "On"
```

```bash
premake5 vs2022      # ou: premake5 gmake
```

Muitas engines feitas em casa o adotaram, porque a equipe vive no Visual Studio e já usa Lua nos scripts do jogo.

## xmake

Também é Lua, e junta três coisas em um programa só: a receita, a montagem e o download de bibliotecas.

```lua xmake.lua
add_rules("mode.debug", "mode.release")
add_requires("raylib")

target("faisca")
  set_kind("binary")
  set_languages("c++23")
  add_files("*.cpp")
  add_packages("raylib")
```

```bash
xmake          # baixa, compila e junta
xmake run
```

O `add_requires` faz o papel do vcpkg ou do Conan. É o caminho mais curto entre uma pasta vazia e um jogo rodando. Em troca, há menos gente usando, e menos respostas prontas na internet.

## Bazel

Criado no Google. Cada passo roda em uma **caixa fechada**, que só enxerga os arquivos declarados. Por isso ele sabe com certeza o que precisa ser refeito, e pode aproveitar o que **outra pessoa** da empresa já compilou.

```py BUILD.bazel
load("@rules_cc//cc:cc_binary.bzl", "cc_binary")

cc_binary(
    name = "faisca",
    srcs = ["main.cpp", "mapa.cpp"],
)
```

```bash
bazel run //:faisca
```

Falta ainda um `MODULE.bazel`, que lista as dependências, inclusive o próprio `rules_cc`. O preço aparece cedo: cada biblioteca de fora precisa de uma descrição para ele. Compensa com centenas de programadores e um repositório gigante.

## Comparar

| | Receita | Cuida das bibliotecas? | Brilha em |
| --- | --- | --- | --- |
| CMake | Linguagem própria | Com FetchContent, vcpkg ou Conan | Compatibilidade: todos o conhecem |
| Meson | Linguagem própria, enxuta | Sim, com *wraps* | Receita que se lê bem |
| Premake | Lua | Não | Gerar projetos do Visual Studio |
| xmake | Lua | Sim | Começar depressa |
| Bazel | Starlark, parecida com Python | Sim | Equipes enormes |

E as engines? A Unreal tem o próprio sistema, o [Unreal Build Tool](/conceitos/modulos-target-e-build-cs-na-unreal), com receitas em C#. A Godot usa o SCons, com receitas em Python.

```ramos
Qual eu uso?
Projeto novo, sem preferência -> CMake
Vou contribuir com um projeto existente -> O que já está lá
Trabalho com Unreal -> O da Unreal
Quero experimentar, sozinho -> xmake ou Meson
```

> [!atencao] Trocar por causa da sintaxe
>
> A escrita do CMake incomoda muita gente, e a vontade de mudar aparece toda semana. Antes, liste as suas bibliotecas e veja quais oferecem suporte à nova ferramenta. Quase todas trazem um `CMakeLists.txt`. Sem ele, quem escreve a receita delas é você.
