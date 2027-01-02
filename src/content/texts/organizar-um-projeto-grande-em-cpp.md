> [!definicao]
>
> **Organizar** um projeto é dividi-lo em partes que se entendem separadamente, e deixar escrito **quem pode usar quem**. Em C++, a divisão aparece em três lugares: nas pastas, nos arquivos `.h` e na receita do CMake.

> [!analogia] Os corredores do mercado
>
> No mercado, ninguém decorou onde está o sabão. Há um corredor de **limpeza**, com placa. O estoquista que arruma a limpeza não atrapalha quem repõe as frutas. E a porta do **depósito** diz "só funcionários": o freguês usa a prateleira, e não a pilha de caixas lá atrás. Agora imagine tudo em uma montanha só, no meio do salão.

```animacao
corredores-do-mercado-cpp
```

## Por assunto, não por tipo

A primeira ideia costuma ser uma pasta com todos os `.h` e outra com todos os `.cpp`. Com duzentos arquivos, mexer na física obriga a procurar nas duas. Agrupe pelo **assunto**:

```arvore
faisca/
├── CMakeLists.txt
├── nucleo/ (contas e tipos usados por todos)
│   ├── include/nucleo/vetor.h
│   └── CMakeLists.txt
├── regras/ (o jogo em si, sem tela)
│   ├── include/regras/partida.h
│   ├── src/partida.cpp
│   └── CMakeLists.txt
├── tela/ (desenho e teclado)
├── testes/
└── app/main.cpp (junta tudo)
```

O nome da parte se repete dentro de `include/`. Assim o `#include "regras/partida.h"` diz de onde a peça veio.

## Uma parte de cada vez

O que `regras` mostra ao mundo:

```cpp regras/include/regras/partida.h
#pragma once
#include "nucleo/vetor.h"

class Partida {
 public:
  void andar(Vetor passo);
  int baterias() const { return baterias_; }

 private:
  Vetor faisca_{0, 0}, bateria_{3, 0};
  int baterias_ = 0;
};
```

```cpp regras/src/partida.cpp
#include "regras/partida.h"

namespace {                                          // só existe neste arquivo
Vetor proximoLugar(Vetor v) { return {v.x + 2, v.y}; }
}

void Partida::andar(Vetor passo) {
  faisca_ = faisca_ + passo;
  if (faisca_ == bateria_) { ++baterias_; bateria_ = proximoLugar(bateria_); }
}
```

A função `proximoLugar` é assunto interno. Dentro de um `namespace` sem nome, nenhum outro arquivo consegue usá-la, e você pode mudá-la sem medo. É a porta "só funcionários".

## A receita

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca CXX)
set(CMAKE_CXX_STANDARD 23)

add_library(nucleo INTERFACE)                         # só tem .h
target_include_directories(nucleo INTERFACE nucleo/include)

add_library(regras regras/src/partida.cpp)
target_include_directories(regras PUBLIC regras/include)
target_link_libraries(regras PUBLIC nucleo)           # regras usa nucleo

add_executable(faisca app/main.cpp)
target_link_libraries(faisca PRIVATE regras)          # o jogo usa regras

add_executable(testes testes/partida_teste.cpp)
target_link_libraries(testes PRIVATE regras)
```

Em um projeto maior, cada pasta teria o próprio `CMakeLists.txt`. As linhas `target_link_libraries` são o mapa do projeto: lendo só elas, você sabe quem depende de quem. `PUBLIC` quer dizer "quem me usa também enxerga"; `PRIVATE`, "é assunto meu". Os detalhes estão em [CMake moderno](/conceitos/cmake-moderno-targets-e-propriedades).

```cpp app/main.cpp
#include <print>
#include "regras/partida.h"

int main() {
  Partida p;
  for (int i = 0; i < 5; ++i) p.andar({1, 0});
  std::println("baterias: {}", p.baterias());
}
```

```cpp testes/partida_teste.cpp
#include <print>
#include "regras/partida.h"

int main() {
  Partida p;
  p.andar({3, 0});
  std::println("pegou ao chegar: {}", p.baterias() == 1 ? "ok" : "FALHOU");
}
```

```bash
cmake -B build && cmake --build build
./build/faisca
./build/testes
```

```text saída
baterias: 2
pegou ao chegar: ok
```

O teste usou as regras sem ligar tela nenhuma. Isso só foi possível porque `regras` não depende de `tela`.

## Para que lado vão as setas

| Parte | Pode usar | Não pode usar |
| --- | --- | --- |
| `nucleo` | A biblioteca padrão | Qualquer outra parte |
| `regras` | `nucleo` | `tela`, raylib, arquivos |
| `tela` | `nucleo`, `regras` | `testes` |
| `app` | Todas | |

Se `regras` precisar desenhar algo, a seta viraria ao contrário. O jeito de resolver sem isso está em [Interfaces e dependências](/conceitos/interfaces-e-dependencias-em-cpp).

## Quando dividir

Não no primeiro dia. Um jogo de quinhentas linhas vive bem em cinco arquivos. Os sinais de que chegou a hora:

- mudar uma linha recompila metade do projeto;
- você não sabe em que arquivo procurar;
- uma parte poderia ser testada, e não dá porque arrasta a janela junto.

> [!atencao] A pasta "util"
>
> Toda equipe cria uma pasta `util` ou `comum`, e em um ano ela tem de tudo: datas, sons, cores, matemática. Dê à pasta o nome do assunto. Se não acha um nome, são dois assuntos.
