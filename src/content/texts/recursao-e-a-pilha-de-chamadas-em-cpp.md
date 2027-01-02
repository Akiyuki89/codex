> [!definicao]
>
> **Recursão** é quando uma função chama **a si mesma**, com uma versão menor do problema, até chegar a um caso tão pequeno que a resposta é imediata. Esse caso se chama **caso base**.

> [!analogia] As bonecas russas
>
> Seu Tião faz bonecas que se abrem ao meio, com outra menor dentro. Para achar a moeda escondida, você abre a maior, e dentro há outra; abre, e há outra. A regra é sempre a mesma: **"abra e repita com a de dentro"**. Um dia aparece uma que **não abre**. Essa é a parada. Depois, você fecha todas, da menor para a maior.

```animacao
bonecas-russas-cpp
```

## Abrir e fechar

```cpp bonecas.cpp
#include <print>
#include <string>

void abrir(int tamanho) {
  std::string recuo(8 - tamanho * 2, ' ');
  if (tamanho == 1) {
    std::println("{}a menor: achei a moeda!", recuo);
    return;
  }
  std::println("{}abre a boneca {}", recuo, tamanho);
  abrir(tamanho - 1);
  std::println("{}fecha a boneca {}", recuo, tamanho);
}

int main() {
  abrir(4);
}
```

```bash
g++ -std=c++23 -Wall -Wextra bonecas.cpp -o bonecas && ./bonecas
```

```text saída
abre a boneca 4
  abre a boneca 3
    abre a boneca 2
      a menor: achei a moeda!
    fecha a boneca 2
  fecha a boneca 3
fecha a boneca 4
```

As duas peças de toda recursão estão ali:

- **Caso base:** `tamanho == 1`. Resolve na hora e volta.
- **Passo:** chama a si mesma com algo **menor**. Se não diminui, não termina.

Repare que "fecha" só acontece depois que a chamada de dentro acabou.

## A pilha

Quando uma função chama outra, o computador guarda onde parou e as variáveis locais em uma região chamada **pilha de chamadas**. Cada chamada põe uma bandeja em cima; cada `return` tira. Com `abrir(4)`, no momento da moeda há quatro bandejas, cada uma com o seu próprio `tamanho`.

O assunto em geral, com desenho, está em [Pilha de chamadas e estouro](/conceitos/pilha-de-chamadas-e-estouro).

## Sem parada, estoura

```cpp semfim.cpp
#include <print>

int descer(int n) {
  return descer(n + 1) + 1;
}

int main() {
  std::println("{}", descer(0));
}
```

```bash
g++ -std=c++23 semfim.cpp -o semfim
./semfim
echo "código de saída: $?"
```

```text saída
Segmentation fault
código de saída: 139
```

*Segmentation fault* é o sistema encerrando um programa que tocou em memória que não é dele. Aqui a pilha passou do espaço reservado, que costuma ser de 8 MB no Linux e 1 MB no Windows. Em C++ isso derruba o programa: não há uma mensagem educada.

## Onde a recursão brilha

Pintar uma área, como o baldinho do programa de desenho: pinte esta casa e faça o mesmo com as vizinhas.

```cpp balde.cpp
#include <print>
#include <string>
#include <vector>

void pintar(std::vector<std::string>& mapa, int x, int y) {
  if (y < 0 || y >= std::ssize(mapa)) return;
  if (x < 0 || x >= std::ssize(mapa[y])) return;
  if (mapa[y][x] != '.') return;

  mapa[y][x] = '~';
  pintar(mapa, x + 1, y);
  pintar(mapa, x - 1, y);
  pintar(mapa, x, y + 1);
  pintar(mapa, x, y - 1);
}

int main() {
  std::vector<std::string> mapa{
      "#########",
      "#..#....#",
      "#..#.##.#",
      "#..###..#",
      "#########",
  };
  pintar(mapa, 1, 1);
  for (const auto& linha : mapa) std::println("{}", linha);
}
```

```bash
g++ -std=c++23 -Wall -Wextra balde.cpp -o balde && ./balde
```

```text saída
#########
#~~#....#
#~~#.##.#
#~~###..#
#########
```

A água encheu só a sala da esquerda. Aqui há três casos base: fora do mapa na vertical, fora na horizontal, e casa que não é chão.

## Quando é má ideia

O exemplo mais famoso de recursão é também um mau uso dela. Conte quantas vezes a função é chamada:

```cpp fibo.cpp
#include <print>

long long chamadas = 0;

long long fibo(int n) {
  ++chamadas;
  if (n < 2) return n;
  return fibo(n - 1) + fibo(n - 2);
}

int main() {
  std::println("fibo(30) = {}", fibo(30));
  std::println("chamadas: {}", chamadas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra fibo.cpp -o fibo && ./fibo
```

```text saída
fibo(30) = 832040
chamadas: 2692537
```

Com um laço seriam 30 somas. A recursão recalcula os mesmos valores milhares de vezes.

```ramos
Que forma tem o problema?
Uma coisa depois da outra, como contar ou somar -> Laço
Coisas dentro de coisas: pastas, árvores, menus -> Recursão
Mapa enorme, com milhões de casas -> Laço com uma lista de pendências, para não estourar a pilha
```

> [!atencao] Recursão escondida
>
> `a()` chama `b()`, que chama `a()`. Ninguém chama a si mesma, e mesmo assim a pilha cresce até estourar. Se um programa cai com *Segmentation fault* e você não usa ponteiros, procure uma volta assim.
