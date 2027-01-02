> [!definicao]
>
> Uma **função** é um bloco de código com **nome**. Você a escreve uma vez e a chama quantas vezes quiser. Ela pode receber valores, os **parâmetros**, e devolver um resultado, o **retorno**.

> [!analogia] A aprendiz das rodas
>
> Na oficina há uma aprendiz que só faz rodas. Você entrega um pedaço de madeira e diz o tamanho; ela devolve a roda pronta. Você **não precisa saber** como ela corta. Se um dia ela trocar de ferramenta, o seu pedido continua igual. O combinado é só este: **o que entra e o que sai**.

```animacao
aprendiz-das-rodas-cpp
```

## As quatro partes

```cpp dano.cpp
#include <print>

int calcularDano(int forca, int escudo) {
  int dano = forca - escudo;
  if (dano < 0) return 0;
  return dano;
}

int main() {
  int golpe = calcularDano(10, 3);
  std::println("{} {}", golpe, calcularDano(2, 8));
}
```

```bash
g++ -std=c++23 -Wall -Wextra dano.cpp -o dano && ./dano
```

```text saída
7 0
```

| Parte | No exemplo | O que diz |
| --- | --- | --- |
| Tipo do retorno | `int` | O que ela devolve |
| Nome | `calcularDano` | Como é chamada |
| Parâmetros | `int forca, int escudo` | O que precisa receber |
| Corpo | Entre `{ }` | O que ela faz |

Na chamada, os valores entram **na ordem**: 10 vira `forca`, 3 vira `escudo`. Quando o `return` é executado, a função acaba ali.

## Quando não há o que devolver

```cpp vazia.cpp
#include <print>

void mostrarBarra(int vida) {
  for (int i = 0; i < 10; ++i) {
    std::print("{}", i < vida ? '#' : '-');
  }
  std::println("");
}

int main() {
  mostrarBarra(10);
  mostrarBarra(4);
}
```

```bash
g++ -std=c++23 -Wall -Wextra vazia.cpp -o vazia && ./vazia
```

```text saída
##########
####------
```

`void` é "vazio". A função trabalha e não entrega nada de volta.

## Conhecida antes de usada

O compilador lê de cima para baixo. Usar uma função que aparece só depois dá erro:

```cpp depois.cpp
int main() {
  return dobro(2);
}

int dobro(int n) { return n * 2; }
```

```bash
g++ -std=c++23 depois.cpp -o depois 2>&1 | grep error
```

```text saída
depois.cpp:2:10: error: ‘dobro’ was not declared in this scope
```

Ou você a escreve antes, ou avisa que ela existe. O aviso é a primeira linha da função com `;` no lugar do corpo, e se chama **declaração** ou protótipo:

```cpp avisada.cpp
#include <print>

int dobro(int n);

int main() {
  std::println("{}", dobro(21));
}

int dobro(int n) { return n * 2; }
```

```bash
g++ -std=c++23 -Wall -Wextra avisada.cpp -o avisada && ./avisada
```

```text saída
42
```

É essa separação entre "existe" e "é assim" que permite [dividir o programa em arquivos](/conceitos/arquivos-h-e-cpp).

## Esqueceu o return

```cpp esqueceu.cpp
int bonus(int fase) {
  if (fase > 5) return 100;
}

int main() { return bonus(1); }
```

```bash
g++ -std=c++23 -Wall -Wextra esqueceu.cpp -o esqueceu
```

```text saída
esqueceu.cpp: In function ‘int bonus(int)’:
esqueceu.cpp:3:1: warning: control reaches end of non-void function [-Wreturn-type]
    3 | }
      | ^
```

É só um aviso, mas o caso é grave: com `fase` igual a 1, a função termina sem devolver nada, e o resultado é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Todo caminho precisa chegar a um `return`.

## Devolver mais de uma coisa

Só se devolve **um** valor. Se precisar de dois, junte-os em uma [struct](/conceitos/struct-juntar-dados-que-andam-juntos-em-cpp):

```cpp dois.cpp
#include <print>

struct Resultado {
  int dano;
  bool critico;
};

[[nodiscard]] Resultado atacar(int forca) {
  bool critico = forca > 8;
  return {critico ? forca * 2 : forca, critico};
}

int main() {
  Resultado r = atacar(9);
  std::println("dano {}, crítico {}", r.dano, r.critico);
}
```

```bash
g++ -std=c++23 -Wall -Wextra dois.cpp -o dois && ./dois
```

```text saída
dano 18, crítico true
```

O `[[nodiscard]]` pede um aviso se alguém chamar `atacar(9);` e jogar o resultado fora. Ponha nas funções cujo único sentido é o valor devolvido.

## Quando criar uma função

- O mesmo trecho apareceu pela segunda vez.
- Você ia escrever um comentário dizendo "aqui calcula o dano". O nome da função **é** esse comentário.
- A função atual não cabe mais na tela.

Um bom nome começa com verbo: `calcularDano`, `mostrarBarra`, `procurar`. Se você precisa de "e" no nome, como `moverEDesenhar`, são duas funções.

> [!atencao] Muitos parâmetros do mesmo tipo
>
> `criarInimigo(3, 50, 10, 2)` compila mesmo com os números trocados de lugar, e ninguém percebe. Passando de três ou quatro, agrupe-os em uma `struct`, com nome em cada campo.
