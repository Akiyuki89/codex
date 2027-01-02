> [!definicao]
>
> Um **módulo** da engine é uma pasta que cuida de um assunto e vira uma **biblioteca** na hora de montar. O módulo mostra poucos cabeçalhos e esconde o resto. O jogo fica em outra pasta, do lado de fora.

> [!analogia] O painel com o contorno das ferramentas
>
> Na parede da oficina há um painel de madeira. Atrás de cada gancho, seu Tião pintou o **contorno** da ferramenta: o martelo só cabe no desenho do martelo. Quem chega sabe onde buscar. Quem devolve errado percebe na hora, porque sobra um contorno vazio. Os brinquedos prontos não ficam nesse painel. Eles vão para a prateleira da loja.

```animacao
painel-com-contornos-cpp
```

## O mapa

```arvore
bancada/
├── CMakeLists.txt (junta tudo)
├── engine/
│   ├── nucleo/ (registro, memória, tempo)
│   │   ├── CMakeLists.txt
│   │   ├── include/nucleo/ (o que os outros veem)
│   │   └── src/ (o que é só dele)
│   ├── plataforma/ (janela, entrada, arquivos)
│   ├── recursos/
│   ├── desenho/
│   ├── fisica/
│   └── cena/ (entidades e sistemas)
├── jogos/
│   ├── faisca/ (código e fases)
│   └── ovelhas/ (o segundo jogo)
├── ferramentas/ (editor, conversores)
├── testes/
└── externo/ (bibliotecas dos outros)
```

O que separar em módulos e como escrever a receita de cada um já foi assunto de [Organizar um projeto grande](/conceitos/organizar-um-projeto-grande-em-cpp). Aqui interessam três decisões que são próprias de uma engine.

## 1. O nome do módulo aparece no include

O cabeçalho fica em `include/nucleo/relogio.h`, com o nome repetido. Assim quem usa escreve:

```cpp
#include <nucleo/relogio.h>
#include <desenho/lista.h>
```

Batendo o olho nos includes de um arquivo, você sabe de quais módulos ele depende. Com `#include "relogio.h"`, não saberia.

## 2. O jogo é um cliente

O Faísca não mora dentro de `engine/`. Ele liga a biblioteca e usa só o que ela mostra. Esta é uma versão mínima, com dois módulos e um jogo:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(bancada CXX)
set(CMAKE_CXX_STANDARD 23)

add_subdirectory(engine/nucleo)
add_subdirectory(engine/desenho)
add_subdirectory(jogos/faisca)
```

```cmake engine/nucleo/CMakeLists.txt
add_library(nucleo STATIC src/relogio.cpp)
target_include_directories(nucleo PUBLIC include PRIVATE src)
```

```cmake engine/desenho/CMakeLists.txt
add_library(desenho STATIC src/lista.cpp)
target_include_directories(desenho PUBLIC include PRIVATE src)
target_link_libraries(desenho PRIVATE nucleo)
```

```cmake jogos/faisca/CMakeLists.txt
add_executable(faisca main.cpp)
target_link_libraries(faisca PRIVATE desenho nucleo)
```

Os quatro arquivos de código são pequenos:

```cpp engine/nucleo/include/nucleo/relogio.h
#pragma once
namespace bancada {
int passosEm(double segundos);                 // 60 passos por segundo
}
```

```cpp engine/nucleo/src/relogio.cpp
#include <nucleo/relogio.h>
int bancada::passosEm(double segundos) { return int(segundos * 60); }
```

```cpp engine/desenho/include/desenho/lista.h
#pragma once
namespace bancada {
int ordensPorSegundo(int objetos);             // quantas ordens vão para a placa
}
```

```cpp engine/desenho/src/lista.cpp
#include <desenho/lista.h>
#include <nucleo/relogio.h>
int bancada::ordensPorSegundo(int objetos) { return objetos * passosEm(1); }
```

```cpp jogos/faisca/main.cpp
#include <desenho/lista.h>
#include <print>

int main() { std::println("Faísca: {} ordens de desenho por segundo", bancada::ordensPorSegundo(12)); }
```

```bash
cmake -S . -B montagem -G Ninja > /dev/null
cmake --build montagem | tail -1
./montagem/jogos/faisca/faisca
```

```text saída
[12/12] Linking CXX executable jogos/faisca/faisca
Faísca: 720 ordens de desenho por segundo
```

O `tail -1` mostra só a última linha da montagem.

## 3. A receita impede o atalho

Chega a semana da pressa. Alguém quer que o núcleo avise a tela e escreve, dentro de `relogio.cpp`, um include do módulo de desenho:

```cpp
#include <desenho/lista.h>        // dentro de engine/nucleo/src/relogio.cpp
```

```bash
cmake --build montagem 2>&1 | grep error
```

```text saída
relogio.cpp:1:10: fatal error: desenho/lista.h: No such file or directory
```

O compilador nem encontra o arquivo. O `CMakeLists.txt` do núcleo não cita `desenho`, então a pasta dele não está no caminho de busca. A regra das [camadas](/conceitos/as-camadas-de-uma-engine) deixou de depender da memória de alguém.

O contrário também vale. Como o `desenho` liga o `nucleo` com `PRIVATE`, quem usa só o desenho não ganha o núcleo de brinde. Se um cabeçalho **público** do desenho incluir algo do núcleo, a palavra certa passa a ser `PUBLIC`.

## Um teste rápido para cada pasta

| Pergunta | Se a resposta for não |
| --- | --- |
| Consigo dizer o assunto dela em uma frase, sem "e"? | São dois módulos |
| Outro jogo usaria isto sem mudar nada? | É do jogo |
| Ela compila sem o que está acima? | Há uma seta para cima |
| Alguém de fora precisa deste cabeçalho? | Ele vai para `src/` |

A última pergunta é a que mais ajuda com o tempo. Tudo que está em `include/` é promessa: mudar ali quebra os outros. O que está em `src/` você muda quando quiser.

> [!nao] Quantos módulos?
>
> Comece com três: `nucleo`, `plataforma` e `desenho`. Pasta com um arquivo só não precisa virar biblioteca. Divida quando a montagem ficar lenta ou quando duas pessoas passarem a mexer no mesmo lugar por motivos diferentes.

> [!atencao] A pasta "util"
>
> Ela começa com uma função de texto e termina com quarenta arquivos que todos incluem. Cada mudança ali recompila a engine inteira. Dê a cada coisa o módulo do assunto dela. Se não achar o assunto, talvez ela seja do jogo.
