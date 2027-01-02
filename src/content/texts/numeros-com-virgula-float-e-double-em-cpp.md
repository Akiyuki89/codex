> [!definicao]
>
> **`float`** e **`double`** guardam números com parte quebrada, como 1.5. Eles guardam uma quantidade limitada de algarismos. Quando o número precisa de mais, fica guardado o **valor mais próximo** que couber.

> [!analogia] A régua de risquinhos
>
> Meça uma ripa com uma régua que só tem risco a cada milímetro. A ripa termina **entre dois riscos**. Você anota o risco mais perto e segue a vida: a diferença é menor que um fio de cabelo. Só que, se emendar **mil ripas** medidas assim, a diferença aparece. O `double` é uma régua com muito mais riscos que o `float`, mas também é uma régua.

```animacao
regua-de-risquinhos-cpp
```

## O susto do 0.1

```cpp soma.cpp
#include <print>

int main() {
  double a = 0.1;
  double b = 0.2;

  std::println("{}", a + b);
  std::println("{}", a + b == 0.3);
}
```

```bash
g++ -std=c++23 -Wall -Wextra soma.cpp -o soma && ./soma
```

```text saída
0.30000000000000004
false
```

Não é defeito do C++. O computador conta em base 2, e nela um décimo não termina nunca, do mesmo modo que um terço vira 0,3333… para nós. Outras linguagens mostram a mesma coisa.

## Comparar com uma folga

Em vez de perguntar "é igual?", pergunte "**está perto o bastante?**":

```cpp perto.cpp
#include <cmath>
#include <print>

bool perto(double a, double b) {
  return std::abs(a - b) < 0.000001;
}

int main() {
  std::println("{}", perto(0.1 + 0.2, 0.3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra perto.cpp -o perto && ./perto
```

```text saída
true
```

`std::abs` tira o sinal: a distância entre 5 e 3 é a mesma que entre 3 e 5. O tamanho certo da folga depende da conta, assunto de [Comparar números com tolerância](/conceitos/comparar-numeros-com-tolerancia).

## float ou double

| | `float` | `double` |
| --- | --- | --- |
| Bytes | 4 | 8 |
| Algarismos confiáveis | Cerca de 7 | Cerca de 15 |
| Como se escreve | `0.1f`, com `f` | `0.1` |
| Onde aparece | Posições, cores e placa de vídeo | Contas gerais, ciência, relógio do jogo |

O `float` perde precisão em números grandes. Veja o que acontece com um relógio que conta milissegundos há pouco mais de quatro horas e meia:

```cpp relogio.cpp
#include <print>

int main() {
  float antigo = 16'777'216.0f;
  double novo = 16'777'216.0;

  std::println("float:  {} -> {}", antigo, antigo + 1.0f);
  std::println("double: {} -> {}", novo, novo + 1.0);
}
```

```bash
g++ -std=c++23 -Wall -Wextra relogio.cpp -o relogio && ./relogio
```

```text saída
float:  16777216 -> 16777216
double: 16777216 -> 16777217
```

No `float`, somar 1 **não fez nada**: entre aquele número e o próximo risco da régua há mais de uma unidade. Em um jogo isso vira um personagem que anda aos trancos quando está muito longe do começo do mapa.

## Os valores esquisitos

```cpp raros.cpp
#include <cmath>
#include <print>

int main() {
  double zero = 0.0;
  double infinito = 1.0 / zero;
  double nada = zero / zero;

  std::println("{} {}", infinito, std::isnan(nada));
  std::println("{}", nada == nada);
}
```

```bash
g++ -std=c++23 -Wall -Wextra raros.cpp -o raros && ./raros
```

```text saída
inf true
false
```

**NaN** quer dizer *not a number*, "não é um número". Ele não é igual a nada, nem a si mesmo, e contamina toda conta em que entra. Quando a posição de um objeto vira NaN, ele some da tela. Divisão por zero é a origem mais comum: confira antes de dividir.

Isso vale para números com vírgula. Dividir **inteiros** por zero costuma derrubar o programa.

## Mostrar com poucas casas

```cpp casas.cpp
#include <print>

int main() {
  std::println("{:.2f}", 3.14159);
}
```

```bash
g++ -std=c++23 -Wall -Wextra casas.cpp -o casas && ./casas
```

```text saída
3.14
```

O `:.2f` pede duas casas depois da vírgula. Isso muda só o que aparece; a variável continua inteira.

> [!atencao] Nunca use para dinheiro
>
> Somar centavos em `double` deixa o caixa com diferença no fim do dia. Guarde **centavos** em um inteiro (`1990` no lugar de `19.90`) e ponha a vírgula só na hora de mostrar.
