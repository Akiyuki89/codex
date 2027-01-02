> [!definicao]
>
> Uma **biblioteca** é código já compilado, pronto para ser usado por outros programas. A **estática** é copiada para dentro do seu executável. A **dinâmica** continua em um arquivo próprio, e o sistema a procura **quando o programa abre**.

> [!analogia] A furadeira própria e a do clube
>
> Para um serviço fora da oficina, seu Tião pode **levar a furadeira** na mala: pesa mais, e ele não depende de ninguém. Ou pode ir de mãos leves e pegar a do **clube de ferramentas** do bairro. Várias pessoas usam a mesma, e quando o clube compra uma nova todos ganham. Mas, se naquele dia ela não estiver lá, **não há serviço**.

```animacao
furadeira-propria-e-do-clube-cpp
```

## A mesma peça, dos dois jeitos

```cpp sorte.h
#pragma once
int dado(int lados);
```

```cpp sorte.cpp
#include "sorte.h"

int dado(int lados) {
  static unsigned s = 7;
  s = s * 1103515245u + 12345u;
  return int(s >> 16) % lados + 1;
}
```

```cpp main.cpp
#include <cstdio>
#include "sorte.h"

int main() { std::printf("%d %d %d\n", dado(6), dado(6), dado(6)); }
```

**Estática**: compile, junte os `.o` em um pacote com o `ar`, e entregue o pacote ao linker:

```bash
g++ -std=c++23 -O2 -c sorte.cpp -o sorte.o
ar rcs libsorte.a sorte.o
g++ -std=c++23 main.cpp -L. -l:libsorte.a -o estatico
./estatico
```

```text saída
3 3 1
```

**Dinâmica**: o `-shared` cria a biblioteca, e o `-fPIC` gera um código que funciona em qualquer endereço da memória:

```bash
g++ -std=c++23 -O2 -fPIC -shared sorte.cpp -o libsorte.so
g++ -std=c++23 main.cpp -L. -l:libsorte.so -Wl,-rpath,'$ORIGIN' -o dinamico
./dinamico
```

```text saída
3 3 1
```

Os dois dão a mesma resposta. O `-rpath '$ORIGIN'` diz "procure as bibliotecas **na pasta do próprio programa**". Sem isso, o Linux só olha nas pastas do sistema.

## O que acontece se ela sumir

```bash
mv libsorte.so guardada.so
./estatico
./dinamico
mv guardada.so libsorte.so
```

```text saída
3 3 1
./dinamico: error while loading shared libraries: libsorte.so: cannot open shared object file: No such file or directory
```

É o famoso "**faltou a DLL**", na versão Linux. Para ver de quem um programa depende, use `ldd ./dinamico` no Linux, `otool -L` no macOS e `dumpbin /dependents` no Windows.

## Comparando

| | Estática | Dinâmica |
| --- | --- | --- |
| Entregar | Um arquivo só | O executável e as bibliotecas juntas |
| Trocar a peça | Recompilar e reenviar tudo | Trocar um arquivo, se a [ABI](/conceitos/estabilidade-de-abi-em-cpp) for a mesma |
| Dois programas usando | Cada um leva a sua cópia | Dividem a mesma na memória |
| [LTO](/conceitos/lto-e-pgo-em-cpp) | Alcança lá dentro | Para na fronteira |
| Plugins e mods | Não serve | É o caminho |

Há ainda um lado **legal**. Algumas licenças, como a LGPL, facilitam muito o uso quando a biblioteca é dinâmica. Leia a licença antes de escolher.

## Carregar com o jogo aberto

Uma biblioteca dinâmica pode ser aberta **durante** a execução, pelo nome do arquivo. É assim que funcionam os plugins e a recarga de código sem fechar o jogo:

```cpp plugin.cpp
extern "C" int danoDoChefe(int fase) { return 10 + fase * 5; }
```

```cpp jogo.cpp
#include <dlfcn.h>
#include <print>

int main() {
  void* lib = dlopen("./libplugin.so", RTLD_NOW);
  if (!lib) { std::println("sem plugin: {}", dlerror()); return 1; }

  using Funcao = int (*)(int);
  auto dano = reinterpret_cast<Funcao>(dlsym(lib, "danoDoChefe"));
  if (dano) std::println("o chefe da fase 3 tira {}", dano(3));
  dlclose(lib);
}
```

```bash
g++ -std=c++23 -fPIC -shared plugin.cpp -o libplugin.so
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo -ldl && ./jogo
```

```text saída
o chefe da fase 3 tira 25
```

O `extern "C"` é necessário porque o C++ **enfeita** os nomes das funções com os tipos dos parâmetros, e cada compilador enfeita de um jeito. Com ele, o nome fica como você escreveu. No Windows, as funções equivalentes são `LoadLibrary` e `GetProcAddress`.

## No Windows há mais um passo

Lá, as funções de uma DLL ficam escondidas, a não ser que você escreva `__declspec(dllexport)` ao fabricá-la e `__declspec(dllimport)` ao usá-la. Todo projeto resolve isso com uma macro, e o CMake gera uma pronta com `generate_export_header`. E, ao lado da DLL, nasce um `.lib` pequeno, que só ensina o linker a achá-la. Esse trecho vem da documentação da Microsoft; não foi rodado aqui.

> [!atencao] Quem pediu a memória, devolve
>
> Se a DLL faz `new` e o jogo faz `delete`, no Windows eles podem usar **dois** alocadores diferentes, e o programa quebra. Ofereça na biblioteca um par, `criarX` e `destruirX`, e cada lado cuida do que é seu.
