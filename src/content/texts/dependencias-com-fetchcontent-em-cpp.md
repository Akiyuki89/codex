> [!definicao]
>
> O **FetchContent** é a parte do CMake que **baixa o código de uma biblioteca** enquanto prepara o projeto e a trata como se fosse uma pasta sua. Quem recebe o projeto não instala nada: a receita já sabe buscar.

> [!analogia] O kit de ingredientes na porta
>
> Dona Lia assinou um serviço que entrega **os ingredientes crus**, na quantidade certa, com o nome de cada marca no papel. Nada de descobrir onde se vende açafrão. Ela cozinha na **própria panela**, no próprio fogão, do jeito dela. Demora mais que marmita, e sai sempre igual.

```animacao
kit-de-ingredientes-cpp
```

## O modelo de sempre

O jogo vai ler a fase de um JSON, com a biblioteca nlohmann/json:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)

include(FetchContent)

FetchContent_Declare(json
  GIT_REPOSITORY https://github.com/nlohmann/json.git
  GIT_TAG        v3.12.0
  GIT_SHALLOW    TRUE
  SYSTEM)
FetchContent_MakeAvailable(json)

add_executable(faisca main.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
target_link_libraries(faisca PRIVATE nlohmann_json::nlohmann_json)
```

```cpp main.cpp
#include <nlohmann/json.hpp>
#include <print>

int main() {
  const auto fase = nlohmann::json::parse(R"({"nome": "Cozinha", "baterias": 5})");
  std::println("{}: {} baterias", fase["nome"].get<std::string>(), fase["baterias"].get<int>());
}
```

```bash
cmake -B build && cmake --build build && ./build/faisca
```

```text saída
Cozinha: 5 baterias
```

| Trecho | O que pede |
| --- | --- |
| `FetchContent_Declare` | Só anota: o que é e de onde vem |
| `GIT_TAG` | A versão exata |
| `GIT_SHALLOW TRUE` | Baixa só ela, sem o histórico |
| `SYSTEM` | Trate como coisa de fora: os avisos dela não aparecem |
| `FetchContent_MakeAvailable` | Agora sim: baixa e inclui no projeto |

O último nome, `nlohmann_json::nlohmann_json`, é o [target](/conceitos/cmake-moderno-targets-e-propriedades) que a biblioteca cria. Cada uma escolhe o seu, e ele está na documentação dela.

## Várias de uma vez

Declare todas e só depois peça, em uma linha:

```cmake
FetchContent_MakeAvailable(json raylib googletest)
```

A ordem importa quando duas usam uma terceira: **vale a primeira declaração**. Se a sua receita declara `json` antes, a versão que você escolheu ganha da versão que outra biblioteca pediria.

Opções da biblioteca são ligadas antes do `MakeAvailable`:

```cmake
set(JSON_BuildTests OFF CACHE INTERNAL "")
```

## Três jeitos de dizer a versão

| Como | Confiança |
| --- | --- |
| `GIT_TAG main` | Nenhuma: muda a cada dia |
| `GIT_TAG v3.12.0` | Boa, embora uma etiqueta possa ser trocada pelo dono |
| `GIT_TAG` com o código completo do commit | Total: aquele código só existe em um conteúdo |

Em vez do Git, dá para baixar um arquivo com `URL` e conferir a impressão digital com `URL_HASH SHA256=...`. Se o arquivo mudar um byte, o CMake recusa. É mais rápido que clonar e dispensa o Git instalado.

## Já tenho instalada

Às vezes a pessoa tem a biblioteca no sistema. Com uma palavra a mais, o CMake a procura antes de baixar:

```cmake
FetchContent_Declare(json
  GIT_REPOSITORY https://github.com/nlohmann/json.git
  GIT_TAG        v3.12.0
  FIND_PACKAGE_ARGS 3.12)
```

O `FIND_PACKAGE_ARGS` precisa ser o último item da declaração.

E quando você quer **mexer na biblioteca**, ou está sem internet, aponte para uma pasta sua. O nome da variável é `FETCHCONTENT_SOURCE_DIR_` mais o nome em maiúsculas:

```bash
cmake -B build -DFETCHCONTENT_SOURCE_DIR_JSON=../json-meu
```

Nada é baixado. Foi assim que o exemplo lá de cima rodou.

## O preço

A biblioteca é compilada junto, em **cada** pasta `build`: Debug, Release e a do servidor de testes. Uma pequena nem se nota. Com cinco grandes, a primeira montagem passa de segundos para muitos minutos. Duas saídas:

- guardar o que já foi compilado, com o [ccache](/conceitos/ccache-e-builds-rapidas);
- usar pacotes prontos, com [vcpkg ou Conan](/conceitos/dependencias-com-vcpkg-e-conan).

```ramos
Como trazer esta biblioteca?
Poucas, pequenas, com CMake próprio -> FetchContent
Muitas, ou demoradas para compilar -> vcpkg ou Conan
Um único arquivo .h -> Copie para a pasta terceiros, com a licença
Faz parte do sistema, como OpenGL -> find_package
```

> [!atencao] A licença veio junto
>
> O FetchContent traz o código e não pergunta nada. Antes de incluir, leia a licença da biblioteca. Muitas exigem que o nome do autor apareça nos créditos do jogo, e algumas têm condições que não combinam com um programa vendido. Guarde uma lista com nome, versão e licença de cada uma.
