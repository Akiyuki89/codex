> [!definicao]
>
> Um **gerenciador de pacotes** lê uma lista de bibliotecas, resolve de quais **outras** elas precisam, baixa tudo na versão certa e mostra ao projeto onde está. Em C++ os dois mais usados são o **vcpkg**, da Microsoft, e o **Conan**, da JFrog.

> [!analogia] A lista e a notinha
>
> Você manda o aprendiz ao mercado com uma **lista**: farinha, ovos, leite. Ele traz, e guarda a **notinha**, onde está a marca e o peso de cada item. No mês que vem, a mesma lista com a mesma notinha dá **a mesma compra**. Só com a lista, podia vir outra farinha, e o bolo mudar.

```animacao
lista-e-notinha-cpp
```

## Por que não FetchContent sempre

O [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp) compila as bibliotecas dentro do seu projeto, a cada pasta nova. Um gerenciador faz isso **uma vez**, guarda o resultado e o aproveita em todos os projetos. Ele também resolve a árvore inteira: a SDL_image pede a libpng, que pede a zlib, e você só escreveu o primeiro nome.

## vcpkg

A lista fica na raiz do projeto:

```json vcpkg.json
{
  "dependencies": [
    "raylib",
    "nlohmann-json",
    { "name": "sdl3", "platform": "windows | linux" }
  ]
}
```

E o CMake recebe o arquivo de toolchain dele:

```bash
git clone https://github.com/microsoft/vcpkg.git
./vcpkg/bootstrap-vcpkg.sh                 # no Windows: bootstrap-vcpkg.bat
./vcpkg/vcpkg new --application            # cria o vcpkg.json e trava as versões
cmake -B build -DCMAKE_TOOLCHAIN_FILE=vcpkg/scripts/buildsystems/vcpkg.cmake
```

O último comando lê a lista, **compila** o que falta, guarda em um cache do usuário e segue. Na primeira vez isso pode levar muitos minutos. Estes comandos são para a sua máquina, e não foram executados aqui.

Depois, no `CMakeLists.txt`, é o `find_package` comum:

```cmake
find_package(raylib CONFIG REQUIRED)
find_package(nlohmann_json CONFIG REQUIRED)
target_link_libraries(faisca PRIVATE raylib nlohmann_json::nlohmann_json)
```

A notinha do vcpkg é a **baseline**: o código de um commit do catálogo dele. Com ela fixa, todas as bibliotecas ficam nas versões daquele dia.

## Conan

Instala-se com `pip install conan`. A lista é um arquivo de texto:

```ini conanfile.txt
[requires]
nlohmann_json/3.12.0

[generators]
CMakeDeps
CMakeToolchain
```

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)
find_package(nlohmann_json REQUIRED)
add_executable(faisca main.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
target_link_libraries(faisca PRIVATE nlohmann_json::nlohmann_json)
```

```cpp main.cpp
#include <nlohmann/json.hpp>
#include <print>

int main() {
  const auto save = nlohmann::json::parse(R"({"fase": 3, "baterias": [1, 2, 5]})");
  std::println("fase {}, {} baterias", save["fase"].get<int>(), save["baterias"].size());
}
```

```bash
conan profile detect                            # uma vez por computador
conan install . --output-folder=build --build=missing
cmake -B build -DCMAKE_TOOLCHAIN_FILE=build/conan_toolchain.cmake -DCMAKE_BUILD_TYPE=Release
cmake --build build && ./build/faisca
```

```text saída
nlohmann_json/3.12.0: Package installed da39a3ee5e6b4b0d3255bfef95601890afd80709
CMakeDeps necessary find_package() and targets for your CMakeLists.txt
    find_package(nlohmann_json)
    target_link_libraries(... nlohmann_json::nlohmann_json)
Install finished successfully
fase 3, 3 baterias
```

Ele baixou o pacote do servidor público, o ConanCenter, e ainda disse as duas linhas para escrever no CMake.

O **profile** descreve o seu computador: sistema, compilador, versão, Debug ou Release. Cada pacote compilado guarda a mesma descrição. Se existe um igual ao seu, vem pronto. Se não, o `--build=missing` manda compilar.

## Por que o compilador importa tanto

Em C++, uma biblioteca feita com um compilador pode não servir para outro. Nem para o mesmo, com opções diferentes. É o assunto de [Estabilidade de ABI](/conceitos/estabilidade-de-abi-em-cpp). Os dois programas existem, em boa parte, para não deixar misturar.

## A notinha do Conan

```bash
conan lock create .
```

Ele cria o `conan.lock`, com a versão e a impressão digital de **cada** pacote, inclusive os que vieram de carona. Guarde-o no repositório, ao lado da lista. Com ele presente, o `conan install` segue a notinha.

## Lado a lado

| | vcpkg | Conan 2 |
| --- | --- | --- |
| Lista | `vcpkg.json` | `conanfile.txt` ou `conanfile.py` |
| Trava | `builtin-baseline` | `conan.lock` |
| Entrega | Compila em casa e guarda | Baixa pronto, ou compila |
| Precisa de | Git | Python |
| Integração pronta | Visual Studio | CMake, Meson, Visual Studio e outros |
| Servidor da empresa | Cache compartilhado e catálogos próprios | Servidor próprio de pacotes |

```ramos
Por onde começar?
Uma ou duas bibliotecas pequenas -> FetchContent
Windows e Visual Studio -> vcpkg
Muitos sistemas e pacotes prontos da empresa -> Conan
O projeto já usa um deles -> Esse mesmo
```

> [!atencao] Misturar os dois mundos
>
> Instalar a SDL pelo sistema, a libpng pelo vcpkg e a zlib à mão acaba com duas cópias da mesma biblioteca no jogo, em versões diferentes. O resultado são quedas sem explicação. Escolha **uma** origem para todas.
