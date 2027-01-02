> [!definicao]
>
> A **camada de abstração de plataforma** é um grupo pequeno de funções com nomes seus, como `sistema::mensagemDeErro`. O cabeçalho é único. Por trás dele há **um arquivo por sistema**, e só um entra em cada montagem.

> [!analogia] O adaptador de tomada
>
> Seu Tião exporta um abajur. Cada país tem um formato de tomada. Ele poderia fabricar dez abajures diferentes, e consertar cada defeito dez vezes. Em vez disso faz **um abajur só** e põe na caixa o **adaptador** do país. Tudo o que é estrangeiro mora naquela pecinha.

```animacao
adaptador-de-tomada-cpp
```

## O problema: #ifdef por todo lado

Sem a camada, o código do jogo fica assim:

```text em quinze arquivos diferentes
#ifdef _WIN32
  Sleep(16);
#elif defined(__APPLE__) || defined(__linux__)
  usleep(16000);
#endif
```

Cada sistema novo obriga a visitar todos esses lugares. E quem trabalha no Windows nunca compila a outra metade, que vai estragando sem ninguém ver.

O artigo [Janela, entrada e plataforma](/conceitos/janela-entrada-e-plataforma) mostrou a parte dos eventos. Aqui entra a organização dos **arquivos**, que serve para todo o resto.

## Um cabeçalho, vários .cpp

```arvore
faisca/
├── CMakeLists.txt
├── main.cpp (o jogo)
└── plataforma/
    ├── sistema.h (igual para todos)
    ├── sistema_posix.cpp (Linux e macOS)
    └── sistema_windows.cpp
```

O cabeçalho só tem nomes do projeto:

```cpp plataforma/sistema.h
#pragma once
#include <cstddef>
#include <string>

namespace sistema {
std::string nome();
std::string mensagemDeErro(int codigo);     // o texto do sistema para um número de erro
std::size_t tamanhoDaPagina();              // o menor pedaço de memória que ele entrega
}
```

A versão para Linux e macOS. Os dois seguem um padrão chamado **POSIX**, e por isso dividem boa parte do código:

```cpp plataforma/sistema_posix.cpp
#include "sistema.h"
#include <cstring>
#include <unistd.h>

namespace sistema {
std::string nome() {
#ifdef __APPLE__
  return "macOS";
#else
  return "Linux";
#endif
}
std::string mensagemDeErro(int codigo) { return std::strerror(codigo); }
std::size_t tamanhoDaPagina() { return std::size_t(sysconf(_SC_PAGESIZE)); }
}
```

A do Windows, com as funções da documentação da Microsoft. Ela não foi compilada aqui:

```cpp plataforma/sistema_windows.cpp
#include "sistema.h"
#define NOMINMAX
#include <windows.h>
#include <system_error>

namespace sistema {
std::string nome() { return "Windows"; }
std::string mensagemDeErro(int codigo) { return std::system_category().message(codigo); }
std::size_t tamanhoDaPagina() {
  SYSTEM_INFO info;
  GetSystemInfo(&info);
  return info.dwPageSize;
}
}
```

O `<windows.h>` ficou preso nesse arquivo. Nenhum outro recebe as macros dele.

## O jogo não sabe onde está

```cpp main.cpp
#include <print>
#include "plataforma/sistema.h"

int main() {
  std::println("rodando em {}", sistema::nome());
  std::println("erro 2 quer dizer: {}", sistema::mensagemDeErro(2));
  std::println("página de memória: {} bytes", sistema::tamanhoDaPagina());
}
```

Quem escolhe o arquivo é a receita de montagem:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca LANGUAGES CXX)

add_library(plataforma STATIC)
if(WIN32)
  target_sources(plataforma PRIVATE plataforma/sistema_windows.cpp)
else()
  target_sources(plataforma PRIVATE plataforma/sistema_posix.cpp)
endif()
target_compile_features(plataforma PUBLIC cxx_std_23)

add_executable(faisca main.cpp)
target_link_libraries(faisca PRIVATE plataforma)
```

```bash
cmake -B build && cmake --build build && ./build/faisca
```

```text saída
rodando em Linux
erro 2 quer dizer: No such file or directory
página de memória: 4096 bytes
```

Se esquecerem uma função no arquivo de um sistema, a montagem **daquele** sistema falha no [linker](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp), com o nome da função que falta. O aviso chega cedo e aponta o lugar.

## O que já vem resolvido

Muita coisa que antes pedia essa camada está hoje na biblioteca padrão:

| Precisa de | Use |
| --- | --- |
| Arquivos e pastas | [std::filesystem](/conceitos/filesystem-em-cpp) |
| Esperar e medir tempo | [std::chrono](/conceitos/chrono-em-cpp) e `std::this_thread::sleep_for` |
| Threads | [std::jthread](/conceitos/threads-com-jthread-em-cpp) |
| Janela, teclado, controle, som | raylib, SDL ou GLFW |

Sobra pouco para escrever: pasta de saves, caixa de mensagem do sistema, relatório de queda, memória com regras próprias. Uma camada com vinte funções atende muito jogo.

## Um guarda para o combinado

Ninguém lembra da regra às onze da noite. Um comando lembra. Este procura nomes de sistema **fora** da pasta `plataforma`:

```bash
grep -rnE '_WIN32|__APPLE__|__linux__|windows\.h' --include='*.cpp' --include='*.h' . \
  | grep -v '^./plataforma/' || echo "limpo"
```

```text saída
limpo
```

Ponha-o entre os testes automáticos. No dia em que aparecer um `#ifdef` no código do jogo, a montagem reclama.

> [!atencao] A camada que esconde demais
>
> Se um sistema tem algo que os outros não têm, como a vibração fina de um controle, não finja que todos têm. Ofereça a pergunta junto: `temVibracao()`. Nivelar tudo pelo mais pobre deixa o jogo sem graça em todos.
