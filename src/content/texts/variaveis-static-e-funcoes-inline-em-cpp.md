> [!definicao]
>
> **`static`** em uma variável local faz com que ela **não morra** no fim da função: na próxima chamada, o valor ainda está lá. **`inline`** em uma função diz que a mesma definição pode aparecer em mais de um arquivo sem dar briga.

> [!analogia] A catraca da oficina
>
> Toda noite o quadro da oficina é apagado. Mas na porta há uma **catraca com contador**. Ela não liga para o dia que terminou: amanhã continua do número em que parou. Ninguém precisa anotar o total em outro lugar, e **ninguém de fora mexe** no contador, porque ele fica dentro da catraca.

```animacao
catraca-da-oficina-cpp
```

## static dentro da função

```cpp catraca.cpp
#include <print>

void semStatic() {
  int vezes = 0;
  ++vezes;
  std::print("{} ", vezes);
}

void comStatic() {
  static int vezes = 0;
  ++vezes;
  std::print("{} ", vezes);
}

int main() {
  for (int i = 0; i < 4; ++i) semStatic();
  std::println("");
  for (int i = 0; i < 4; ++i) comStatic();
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra catraca.cpp -o catraca && ./catraca
```

```text saída
1 1 1 1 
1 2 3 4 
```

Na segunda função, o `= 0` só acontece **na primeira vez** que a execução passa por ali. Depois, a linha é pulada.

O nome continua com escopo local: só `comStatic` enxerga `vezes`. Muda o **tempo de vida**, que agora vai até o fim do programa.

## Para que serve

Dar um número novo a cada inimigo é um bom uso:

```cpp numeros.cpp
#include <print>

int proximoId() {
  static int ultimo = 0;
  return ++ultimo;
}

int main() {
  int a = proximoId();
  int b = proximoId();
  std::println("inimigos {} e {}", a, b);
}
```

```bash
g++ -std=c++23 -Wall -Wextra numeros.cpp -o numeros && ./numeros
```

```text saída
inimigos 1 e 2
```

Outro uso é guardar algo caro de montar, como uma tabela, que fica pronta na primeira chamada e é reaproveitada.

O preço: a função passa a ter **memória**, e duas chamadas iguais dão respostas diferentes. Isso atrapalha testes e recomeço de fase. Se o valor faz parte do jogo, guarde-o em um objeto do jogo.

## static fora de função

Aqui a palavra tem **outro** sentido: "este nome é só deste arquivo".

```cpp som.cpp
#include <print>

static int volume = 7;
static void ajustar() { volume = volume > 10 ? 10 : volume; }

void tocar() {
  ajustar();
  std::println("som no volume {}", volume);
}
```

```cpp main.cpp
void tocar();

static int volume = 100;

int main() {
  tocar();
  return volume == 100 ? 0 : 1;
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp som.cpp -o jogo && ./jogo
```

```text saída
som no volume 7
```

Dois arquivos com uma variável `volume` cada, sem briga. Sem o `static`, o linker reclamaria de dois donos para o mesmo nome. Em código novo, o mesmo efeito se consegue com um [namespace sem nome](/conceitos/namespaces-em-cpp).

## inline: o nome engana

Há trinta anos, `inline` era um pedido: "cole o corpo da função no lugar da chamada, para ir mais depressa". Hoje o compilador decide isso **sozinho**, com ou sem a palavra. O que ela garante é outra coisa:

> A mesma função pode estar definida em vários arquivos, desde que o texto seja igual.

Isso acontece o tempo todo com arquivos `.h`, que são copiados para dentro de cada `.cpp`:

```cpp regras.h
#pragma once

inline constexpr int vidasNoInicio = 3;

inline int dobro(int n) { return n * 2; }
```

```cpp a.cpp
#include "regras.h"

int emA() { return dobro(vidasNoInicio); }
```

```cpp b.cpp
#include <print>

#include "regras.h"

int emA();

int main() { std::println("{} {}", emA(), dobro(10)); }
```

```bash
g++ -std=c++23 -Wall -Wextra a.cpp b.cpp -o regras && ./regras
```

```text saída
6 20
```

Apague o `inline` de `dobro` e o programa não fecha: *multiple definition of `dobro(int)`*. O motivo está em [A regra de uma definição](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp).

## Três sentidos de static

| Onde está escrito | Quer dizer |
| --- | --- |
| Dentro de uma função | A variável sobrevive entre as chamadas |
| Fora, no arquivo | O nome é particular deste arquivo |
| Dentro de uma classe | Um só para todos os objetos; veja [Membros estáticos](/conceitos/membros-estaticos-em-cpp) |

> [!nao] E com várias threads?
>
> A criação de uma `static` local é segura: se duas threads chegarem juntas, uma espera a outra. Mudar o valor **depois** não é protegido. Isso fica para o módulo de concorrência.

> [!atencao] static em um .h
>
> `static int pontos = 0;` dentro de um `.h` compila e cria **uma variável para cada arquivo** que o inclui. Um soma, o outro continua lendo zero. Para uma só de verdade, use `inline`.
