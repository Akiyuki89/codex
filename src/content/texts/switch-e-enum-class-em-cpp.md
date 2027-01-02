> [!definicao]
>
> Um **`enum class`** é um tipo novo cuja lista de valores você mesmo escreve: `Parado`, `Andando`, `Pulando`. O **`switch`** olha um valor e pula direto para o **caso** que combina com ele.

> [!analogia] Os botões do elevador
>
> No elevador ninguém pergunta "é o primeiro? É o segundo? É o terceiro?". Você **aperta o botão** e ele vai direto. E não há botão para o andar 47 de um prédio de cinco: o painel só oferece **o que existe**. O `enum class` é o painel; o `switch` é o elevador.

```animacao
botoes-do-elevador-cpp
```

## Os dois juntos

```cpp estado.cpp
#include <print>

enum class Estado { Parado, Andando, Pulando };

void animar(Estado e) {
  switch (e) {
    case Estado::Parado:
      std::println("respira");
      break;
    case Estado::Andando:
      std::println("gira as rodas");
      break;
    case Estado::Pulando:
      std::println("estica a mola");
      break;
  }
}

int main() {
  Estado faisca = Estado::Parado;
  animar(faisca);
  faisca = Estado::Pulando;
  animar(faisca);
}
```

```bash
g++ -std=c++23 -Wall -Wextra estado.cpp -o estado && ./estado
```

```text saída
respira
estica a mola
```

Compare com usar números: `faisca = 2`. Dois é o quê? E nada impediria `faisca = 47`. Com o `enum class`, só entram os nomes da lista.

## O break e o escorregador

Sem `break`, a execução **continua no caso de baixo**:

```cpp escorre.cpp
#include <print>

int main() {
  int nivel = 1;
  switch (nivel) {
    case 1:
      std::println("espada de madeira");
    case 2:
      std::println("espada de ferro");
      break;
    case 3:
      std::println("espada de ouro");
      break;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra escorre.cpp -o escorre && ./escorre
```

```text saída
escorre.cpp: In function ‘int main()’:
escorre.cpp:7:19: warning: this statement may fall through [-Wimplicit-fallthrough=]
    7 |       std::println("espada de madeira");
      |       ~~~~~~~~~~~~^~~~~~~~~~~~~~~~~~~~~
escorre.cpp:8:5: note: here
    8 |     case 2:
      |     ^~~~
espada de madeira
espada de ferro
```

O nível 1 levou duas espadas. Esse aviso vem do `-Wextra`. Se escorrer for a sua intenção, escreva `[[fallthrough]];` no lugar do `break`, e o aviso some.

Vários casos com a mesma resposta podem ficar empilhados, sem nada no meio:

```cpp empilha.cpp
#include <print>

bool ehVogal(char c) {
  switch (c) {
    case 'a':
    case 'e':
    case 'i':
    case 'o':
    case 'u':
      return true;
    default:
      return false;
  }
}

int main() {
  std::println("{} {}", ehVogal('e'), ehVogal('f'));
}
```

```bash
g++ -std=c++23 -Wall -Wextra empilha.cpp -o empilha && ./empilha
```

```text saída
true false
```

O `default` pega tudo o que não combinou com ninguém.

## Esqueceu um? O compilador conta

Meses depois, a Faísca aprende a nadar. Você acrescenta o nome à lista e esquece o `switch`:

```cpp nadando.cpp
#include <print>

enum class Estado { Parado, Andando, Nadando };

int main() {
  Estado e = Estado::Nadando;
  switch (e) {
    case Estado::Parado: std::println("respira"); break;
    case Estado::Andando: std::println("gira as rodas"); break;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra nadando.cpp -o nadando
```

```text saída
nadando.cpp: In function ‘int main()’:
nadando.cpp:7:10: warning: enumeration value ‘Nadando’ not handled in switch [-Wswitch]
    7 |   switch (e) {
      |          ^
```

Em um jogo com trinta `switch`, esse aviso vale ouro. Ele só aparece porque **não há `default`**. Com um `enum class`, prefira listar todos os casos.

## Mostrar o nome

O C++23 não sabe escrever o nome de um `enum` sozinho. Faz-se uma função, e o `using enum` evita repetir `Estado::`:

```cpp nome.cpp
#include <print>
#include <string_view>

enum class Estado { Parado, Andando, Pulando };

std::string_view nome(Estado e) {
  using enum Estado;
  switch (e) {
    case Parado: return "Parado";
    case Andando: return "Andando";
    case Pulando: return "Pulando";
  }
  return "?";
}

int main() {
  Estado e = Estado::Andando;
  std::println("{} é o número {}", nome(e), static_cast<int>(e));
}
```

```bash
g++ -std=c++23 -Wall -Wextra nome.cpp -o nome && ./nome
```

```text saída
Andando é o número 1
```

Por dentro cada nome é um inteiro, contado a partir de zero. Para ver o número, só com `static_cast`: a troca nunca acontece sozinha.

## Só certas coisas entram no switch

| Aceita | Não aceita |
| --- | --- |
| `int`, `char`, `enum` | `std::string` |
| Casos com valor fixo: `case 3:` | Faixas: `case x > 3:` |

Para textos e faixas, use [`if` e `else if`](/conceitos/if-else-e-o-operador-ternario-em-cpp).

> [!nao] enum sem class
>
> O `enum` antigo joga os nomes soltos no arquivo e vira inteiro sozinho. Duas listas com `Parado` já brigam. Use `enum class` em código novo.

> [!atencao] Variável dentro de um caso
>
> Para criar uma variável dentro de um `case`, abra chaves: `case 1: { int dano = 5; ... break; }`. Sem elas, o compilador reclama que outro caso poderia pular a criação.
