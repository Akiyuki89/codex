> [!definicao]
>
> Um programa grande é dividido em arquivos. O **`.h`**, ou cabeçalho (*header*), traz as **declarações**: o que existe e como se chama. O **`.cpp`** traz as **definições**: como cada coisa funciona por dentro.

> [!analogia] O cardápio e a cozinha
>
> No restaurante você recebe um **cardápio**: o nome do prato e o que vem nele. Não recebe a receita. Quem sabe fazer está na **cozinha**. Se o cozinheiro mudar o jeito de refogar, o cardápio **não precisa ser impresso de novo**. E muitas mesas leem o mesmo cardápio, mas a cozinha é uma só.

```animacao
cardapio-e-cozinha-cpp
```

## Três arquivos

O cardápio, só com o que existe:

```cpp robo.h
#pragma once

#include <string>

struct Robo {
  std::string nome;
  int vida = 100;
};

void levarDano(Robo& robo, int quanto);
bool estaVivo(const Robo& robo);
```

A cozinha, com o como:

```cpp robo.cpp
#include "robo.h"

void levarDano(Robo& robo, int quanto) {
  robo.vida -= quanto;
  if (robo.vida < 0) robo.vida = 0;
}

bool estaVivo(const Robo& robo) {
  return robo.vida > 0;
}
```

A mesa, que só lê o cardápio:

```cpp main.cpp
#include <print>

#include "robo.h"

int main() {
  Robo faisca{"Faísca"};
  levarDano(faisca, 130);
  std::println("{} viva? {}", faisca.nome, estaVivo(faisca));
}
```

Ao compilar, entram **os dois** `.cpp`. O `.h` não aparece no comando, porque já foi incluído:

```bash
g++ -std=c++23 -Wall -Wextra main.cpp robo.cpp -o jogo && ./jogo
```

```text saída
Faísca viva? false
```

## O que o #include faz de verdade

Ele **copia e cola**. A linha `#include "robo.h"` é trocada pelo texto inteiro do arquivo antes de o compilador começar. Não há mágica, e isso explica quase todas as regras a seguir.

| Escrita | Procura |
| --- | --- |
| `#include <print>` | Nas pastas do compilador: coisas prontas |
| `#include "robo.h"` | Primeiro na sua pasta: coisas suas |

## Cada .cpp é uma ilha

O compilador traduz um `.cpp` por vez, sem saber dos outros:

**De três arquivos a um programa**

```fluxo
main.cpp + robo.h | Vira main.o. Sabe que levarDano existe, não sabe como é
robo.cpp + robo.h | Vira robo.o. Tem o corpo de levarDano
linker | Liga a chamada ao corpo
jogo | O programa pronto
```

Você pode fazer as etapas à mão:

```bash
g++ -std=c++23 -c main.cpp
g++ -std=c++23 -c robo.cpp
ls *.o
g++ main.o robo.o -o jogo && ./jogo
```

```text saída
main.o
robo.o
Faísca viva? false
```

O `-c` quer dizer "só compile, não junte". O ganho aparece em projetos grandes: se você mudou só `robo.cpp`, **só ele** precisa ser traduzido de novo. Em um jogo de dois mil arquivos, são segundos no lugar de uma hora.

Já mudar o **`.h`** obriga a traduzir todos os que o incluem. Cardápio novo, todas as mesas precisam ler.

## Por que #pragma once

Se `jogo.h` e `fase.h` incluem `robo.h`, e a `main.cpp` inclui os dois, o texto do robô seria colado **duas vezes**:

```cpp semguarda.h
struct Mola { int forca = 5; };
```

```cpp dobro.cpp
#include "semguarda.h"
#include "semguarda.h"

int main() {}
```

```bash
g++ -std=c++23 dobro.cpp -o dobro 2>&1 | grep error
```

```text saída
semguarda.h:1:8: error: redefinition of ‘struct Mola’
```

`#pragma once`, na primeira linha, diz "neste `.cpp`, cole só uma vez". Todos os compiladores atuais aceitam.

## O que vai em cada um

| No `.h` | No `.cpp` |
| --- | --- |
| `struct`, `class`, `enum class` | O corpo das funções |
| Declarações de funções | Funções ajudantes que só ele usa |
| `constexpr` e funções `inline` | Variáveis particulares |
| [Templates](/conceitos/templates-de-funcao-e-de-classe-em-cpp), inteiros | |

> [!nao] .h ou .hpp?
>
> As duas extensões funcionam igual. Muita gente usa `.hpp` para deixar claro que é C++ e não C. Escolha uma e use no projeto todo.

> [!atencao] undefined reference
>
> Se aparecer *undefined reference to `levarDano(...)`*, o cardápio foi lido, mas a **cozinha não entrou** no comando. Falta `robo.cpp` na linha do `g++`, ou falta o arquivo na lista do seu projeto.
