> [!definicao]
>
> Um **laço** repete um bloco de código enquanto uma condição for verdadeira. Cada repetição é uma **volta**. O C++ tem quatro escritas: `while`, `do while`, `for` e o `for` que percorre uma lista.

> [!analogia] Lixar, pintar, parafusar
>
> Três tarefas na bancada. **Lixar**: enquanto estiver áspero, lixe; se a peça já veio lisa, não lixe nenhuma vez. **Pintar**: dê uma demão, olhe, e repita se ainda aparecer madeira; a primeira demão sempre acontece. **Parafusar as rodas**: são quatro, você já sabe antes de começar. É o `while`, o `do while` e o `for`.

```animacao
lixar-pintar-parafusar-cpp
```

## while: não sei quantas voltas

```cpp lixa.cpp
#include <print>

int main() {
  int aspereza = 70;
  int passadas = 0;

  while (aspereza > 0) {
    aspereza -= 25;
    ++passadas;
  }
  std::println("Ficou lisa com {} passadas.", passadas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra lixa.cpp -o lixa && ./lixa
```

```text saída
Ficou lisa com 3 passadas.
```

A pergunta vem **antes** da volta. Com `aspereza` começando em 0, seriam zero passadas.

## do while: pelo menos uma vez

Combina com menus e perguntas: primeiro mostra, depois decide se repete.

```cpp menu.cpp
#include <iostream>
#include <print>

int main() {
  char opcao = ' ';
  do {
    std::print("[j]ogar ou [s]air? ");
    std::cin >> opcao;
    if (opcao == 'j') std::println("  jogando...");
  } while (opcao != 's' && std::cin);
  std::println("Até logo!");
}
```

```bash
g++ -std=c++23 -Wall -Wextra menu.cpp -o menu && ./menu
```

```text saída
[j]ogar ou [s]air? j
  jogando...
[j]ogar ou [s]air? j
  jogando...
[j]ogar ou [s]air? s
Até logo!
```

O `&& std::cin` faz o laço parar se a entrada acabar. Repare também no ponto e vírgula depois do `while (...)`: só o `do while` pede.

## for: sei de onde a onde

```cpp rodas.cpp
#include <print>

int main() {
  for (int roda = 1; roda <= 4; ++roda) {
    std::println("parafusa a roda {}", roda);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra rodas.cpp -o rodas && ./rodas
```

```text saída
parafusa a roda 1
parafusa a roda 2
parafusa a roda 3
parafusa a roda 4
```

As três partes entre parênteses rodam em momentos diferentes:

**A ordem dentro do for**

```fluxo
int roda = 1 | Uma vez só, antes de tudo
roda <= 4 | Antes de cada volta. Se for falso, acabou
o bloco | A volta em si
++roda | Depois de cada volta, e volta à pergunta
```

Você vai ver muito `for (int i = 0; i < n; ++i)`. Começar do zero e usar `<` é o costume, porque o primeiro item de uma lista tem o número 0.

Para descer ou pular, mude o passo:

```cpp passos.cpp
#include <print>

int main() {
  for (int t = 3; t > 0; --t) std::print("{}... ", t);
  std::println("já!");
  for (int x = 0; x <= 100; x += 25) std::print("{} ", x);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra passos.cpp -o passos && ./passos
```

```text saída
3... 2... 1... já!
0 25 50 75 100 
```

## for com dois-pontos: um por um

Quando existe uma lista, o contador é desnecessário:

```cpp cada.cpp
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<std::string> inimigos{"aspirador", "gato", "vassoura"};

  for (const std::string& nome : inimigos) {
    std::println("cuidado com: {}", nome);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra cada.cpp -o cada && ./cada
```

```text saída
cuidado com: aspirador
cuidado com: gato
cuidado com: vassoura
```

Leia `:` como "em": para cada `nome` **em** `inimigos`. Não há como errar o começo nem o fim. Use este sempre que precisar de todos os itens.

## Qual usar

```ramos
O que você sabe antes de começar?
Tenho uma lista e quero todos -> for com dois-pontos
Sei o número de voltas -> for com contador
Só sei quando parar, e pode ser que nem comece -> while
Precisa acontecer ao menos uma vez -> do while
```

## O laço que não termina

```text não rode
int vida = 10;
while (vida > 0) {
  std::println("lutando");
}
```

Ninguém muda `vida` lá dentro, então a resposta é "sim" para sempre. No terminal, **Ctrl+C** interrompe um programa assim. Ao escrever um laço, procure a linha que aproxima do fim.

Há laços infinitos de propósito: um jogo inteiro é um `while (true)` que lê, calcula e desenha até alguém fechar a janela. É o [game loop](/conceitos/o-game-loop).

> [!atencao] Erro por um
>
> `i <= tamanho` em vez de `i < tamanho` dá **uma volta a mais** e lê um item que não existe. Em inglês, *off-by-one*. Confira sempre a primeira e a última volta na mão.
