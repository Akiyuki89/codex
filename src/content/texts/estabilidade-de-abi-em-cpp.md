> [!definicao]
>
> **ABI** (*application binary interface*) é o combinado entre dois pedaços de programa **já compilados**: em que posição está cada campo, como se passam os parâmetros, qual o nome de cada função. A **API** é o combinado no texto do código. Uma mudança pode manter a API e quebrar a ABI.

> [!analogia] O formulário impresso
>
> Na secretaria, o funcionário digita fichas olhando a **posição**: a terceira linha é o telefone. Um dia imprimem um formulário novo, com "apelido" na segunda linha. Tudo desceu uma. Ninguém avisou o funcionário, que segue digitando a terceira linha como telefone. Não há erro nenhum na tela. Só que agora o telefone de todo mundo é **o endereço**.

```animacao
formulario-impresso-cpp
```

## Ver a quebra

Uma biblioteca entrega o estado do Faísca. O jogo foi compilado com a versão 1:

```cpp estado.h
#pragma once
struct Estado {
  int vida;
  int baterias;
};
extern "C" void lerEstado(Estado* e);
```

```cpp estado.cpp
#include "estado.h"
extern "C" void lerEstado(Estado* e) { e->vida = 100; e->baterias = 7; }
```

```cpp jogo.cpp
#include <cstdio>
#include "estado.h"

int main() {
  Estado e[2]{};                          // folga, para o exemplo não invadir nada
  lerEstado(&e[0]);
  std::printf("vida %d, baterias %d\n", e[0].vida, e[0].baterias);
}
```

```bash
g++ -std=c++23 -fPIC -shared estado.cpp -o libestado.so
g++ -std=c++23 jogo.cpp -L. -lestado -Wl,-rpath,'$ORIGIN' -o jogo
./jogo
```

```text saída
vida 100, baterias 7
```

Na versão 2, alguém acrescenta um escudo, **no meio**, e refaz só a biblioteca:

```cpp v2/estado.h
#pragma once
struct Estado {
  int vida;
  int escudo;                             // novo
  int baterias;
};
extern "C" void lerEstado(Estado* e);
```

```cpp v2/estado.cpp
#include "estado.h"
extern "C" void lerEstado(Estado* e) { e->vida = 100; e->escudo = 50; e->baterias = 7; }
```

```bash
g++ -std=c++23 -fPIC -shared v2/estado.cpp -o libestado.so      # só a biblioteca
./jogo                                                          # o jogo é o de antes
```

```text saída
vida 100, baterias 50
```

Nenhum erro, nenhum aviso. O jogo continua lendo as baterias **na segunda posição**, e lá agora mora o escudo. Foi sorte o número aparecer: a biblioteca também escreveu quatro bytes **depois** do fim da struct que o jogo conhece. Sem a folga que deixei, ela teria estragado outra variável.

Recompilando o jogo com o `estado.h` novo, tudo volta ao normal. O código dele não mudaria uma vírgula: a API é a mesma.

## O que quebra e o que não quebra

| Mudança na biblioteca | Quebra a ABI? |
| --- | --- |
| Mudar o corpo de uma função no `.cpp` | Não |
| Acrescentar uma função nova, comum | Não |
| Acrescentar, tirar ou trocar a ordem de campos | **Sim** |
| Acrescentar um método `virtual` | **Sim**, a [tabela](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) muda de lugar |
| Mudar o tipo de um parâmetro | **Sim** |
| Mudar uma função `inline` do `.h` | Sim: quem compilou antes tem a versão velha dentro |
| Trocar de compilador ou de versão da biblioteca padrão | Depende |

Sobre a última linha: GCC e Clang, no Linux, combinam entre si. O Visual Studio mantém a mesma ABI desde 2015. Mas o que um fabrica com `std::string` na fronteira não conversa com o outro.

## Como manter

```ramos
Quem usa a sua biblioteca?
Só o seu projeto, compilado inteiro de cada vez -> Não se preocupe com ABI
Plugins e mods feitos por outras pessoas -> Fronteira em C, com versão
Clientes que recebem só o binário -> Pimpl, e uma versão nova a cada quebra
```

**Fronteira em C.** Funções `extern "C"`, números, ponteiros e structs só com esses tipos. Nada de `std::string`, [exceções](/conceitos/excecoes-e-noexcept-em-cpp) ou classes atravessando.

**Struct que diz o próprio tamanho.** Quem chama preenche o primeiro campo, e a biblioteca sabe com que versão está falando:

```cpp versao.cpp
#include <algorithm>
#include <cstddef>
#include <cstdio>
#include <cstring>

struct EstadoV1 { std::size_t tamanho; int vida, baterias; };
struct EstadoV2 { std::size_t tamanho; int vida, baterias, escudo; };    // só se acrescenta no fim

extern "C" void lerEstado(std::size_t* saida) {                          // o primeiro campo é o tamanho
  EstadoV2 completo{*saida, 100, 7, 50};
  std::memcpy(saida, &completo, std::min(*saida, sizeof(completo)));     // copia só o que cabe
}

int main() {
  EstadoV1 velho{sizeof(EstadoV1), 0, 0};
  EstadoV2 novo{sizeof(EstadoV2), 0, 0, 0};
  lerEstado(&velho.tamanho);
  lerEstado(&novo.tamanho);
  std::printf("velho: %d, %d\n", velho.vida, velho.baterias);
  std::printf("novo: %d, %d, %d\n", novo.vida, novo.baterias, novo.escudo);
}
```

```bash
g++ -std=c++23 versao.cpp -o versao && ./versao
```

```text saída
velho: 100, 7
novo: 100, 7, 50
```

O Windows e o Vulkan usam essa ideia em centenas de structs.

**[Pimpl](/conceitos/pimpl-e-tempo-de-compilacao-em-cpp).** A classe pública tem sempre o tamanho de um ponteiro, e o miolo muda à vontade.

> [!atencao] Misturar opções também quebra
>
> Duas partes compiladas com opções diferentes podem discordar sobre o tamanho de um tipo. No Visual Studio, misturar Debug e Release faz isso com todos os contêineres. Compile o jogo e as bibliotecas com a mesma receita.
