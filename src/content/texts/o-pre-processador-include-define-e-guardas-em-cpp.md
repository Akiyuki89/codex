> [!definicao]
>
> O **pré-processador** passa pelo seu arquivo **antes** do compilador. Ele obedece às linhas que começam com `#`: cola arquivos, troca palavras e apaga trechos. Ele mexe só em **texto**. Não sabe o que é um número, uma função ou um escopo.

> [!analogia] O ajudante da tesoura
>
> Antes de o pedido chegar ao conferente, passa por um ajudante com **tesoura, cola e um bilhete de trocas**. "Onde estiver escrito PRAZO, cole 15 dias." Ele faz exatamente isso, em todos os lugares, **sem ler o resto da frase**. Se alguém escreveu "DESPRAZO", azar. Quem lê depois nem sabe que ele esteve ali.

```animacao
ajudante-da-tesoura-cpp
```

## Ver o que ele faz

A opção `-E` mostra o texto depois da tesoura e da cola, sem compilar:

```cpp trocas.cpp
#define VIDAS 3
#define NOME "Faisca"

int main() {
  int vida = VIDAS;
  const char* quem = NOME;
}
```

```bash
g++ -E -P trocas.cpp
```

```text saída
int main() {
  int vida = 3;
  const char* quem = "Faisca";
}
```

As palavras `VIDAS` e `NOME` sumiram. O compilador nunca soube delas, e é por isso que elas não aparecem nas mensagens de erro nem no depurador.

## Os três trabalhos

| Linha | Trabalho |
| --- | --- |
| `#include <print>` | Cola o arquivo inteiro aqui |
| `#define A B` | Troca `A` por `B` daqui em diante |
| `#if`, `#ifdef`, `#else`, `#endif` | Mantém ou apaga um trecho |

Um `#include` inocente traz muita coisa. Conte as linhas que um programa de três linhas vira:

```cpp conta.cpp
#include <print>

int main() { std::println("oi"); }
```

```bash
g++ -std=c++23 -E -P conta.cpp | wc -l
```

```text saída
47223
```

Tudo isso é lido de novo em **cada** `.cpp`. É o principal motivo de projetos grandes demorarem a compilar, e o que os [módulos](/conceitos/modulos-do-cpp-20) tentam resolver.

## Guardas: cole uma vez só

Um `.h` colado duas vezes no mesmo arquivo redefine tudo e dá erro. Há dois jeitos de evitar:

```cpp antigo.h
#ifndef FAISCA_ANTIGO_H
#define FAISCA_ANTIGO_H

struct Mola { int forca = 5; };

#endif
```

```cpp novo.h
#pragma once

struct Roda { int raio = 3; };
```

```cpp guardas.cpp
#include <print>

#include "antigo.h"
#include "antigo.h"
#include "novo.h"
#include "novo.h"

int main() { std::println("{} {}", Mola{}.forca, Roda{}.raio); }
```

```bash
g++ -std=c++23 -Wall -Wextra guardas.cpp -o guardas && ./guardas
```

```text saída
5 3
```

O antigo diz: "se `FAISCA_ANTIGO_H` **não** foi definido, defina e continue; se já foi, pule até o `#endif`". O `#pragma once` faz isso em uma linha. Não está no documento oficial da linguagem, mas GCC, Clang e MSVC aceitam.

## Macro com parâmetro, e por que dói

```cpp dobro.cpp
#include <print>

#define DOBRO(x) x + x

constexpr int dobro(int x) { return x + x; }

int main() {
  std::println("macro:  {}", DOBRO(3) * 10);
  std::println("função: {}", dobro(3) * 10);
}
```

```bash
g++ -std=c++23 -Wall -Wextra dobro.cpp -o dobro && ./dobro
```

```text saída
macro:  33
função: 60
```

A macro virou `3 + 3 * 10`: colou o texto sem pensar na conta em volta. Use `constexpr` para valores e funções comuns para contas. Eles têm tipo, respeitam escopo e aparecem no depurador.

## Onde ele ainda é útil

**Código para cada sistema.** O compilador já define palavras que dizem onde está:

```cpp sistema.cpp
#include <print>

int main() {
#if defined(_WIN32)
  std::println("Windows");
#elif defined(__APPLE__)
  std::println("macOS");
#elif defined(__linux__)
  std::println("Linux");
#endif

#ifdef MODO_TESTE
  std::println("vidas infinitas ligadas");
#endif
}
```

```bash
g++ -std=c++23 sistema.cpp -o sistema && ./sistema
echo "---"
g++ -std=c++23 -DMODO_TESTE sistema.cpp -o sistema && ./sistema
```

```text saída
Linux
---
Linux
vidas infinitas ligadas
```

O `-D` no comando cria a palavra de fora, sem mexer no arquivo. Os trechos que não valem são **apagados**: nem entram no programa.

**Saber onde o código está.** Antes, `__FILE__` e `__LINE__`. Desde o C++20, sem macro:

```cpp onde.cpp
#include <print>
#include <source_location>

void registrar(const char* texto, std::source_location onde = std::source_location::current()) {
  std::println("{}:{}: {}", onde.file_name(), onde.line(), texto);
}

int main() {
  registrar("bateria sumiu");
}
```

```bash
g++ -std=c++23 -Wall -Wextra onde.cpp -o onde && ./onde
```

```text saída
onde.cpp:9: bateria sumiu
```

> [!nao] MAIÚSCULAS
>
> O costume é escrever macros em maiúsculas, para avisar quem lê: "cuidado, isto é tesoura e cola". Por isso mesmo, não use maiúsculas para suas constantes `constexpr`.

> [!atencao] min e max no Windows
>
> O arquivo `<windows.h>` define macros chamadas `min` e `max`, que quebram `std::min` e `std::max` com erros sem sentido. Escreva `#define NOMINMAX` **antes** de incluí-lo.
