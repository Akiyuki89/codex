> [!definicao]
>
> Com ponteiros há **duas** coisas que podem ser trancadas: o **papel** com o endereço e o **conteúdo** do lugar. O `const` tranca uma, outra ou as duas, conforme a posição. E um ponteiro pode guardar também o endereço de uma **função**, para chamá-la mais tarde.

> [!analogia] O cartão do encanador na geladeira
>
> Preso na geladeira há um **cartão** de encanador. Se ele está **colado com cola**, você não o troca por outro, mas pode ligar e pedir o que quiser. Se está com **ímã**, dá para trocar o cartão. E há um detalhe bonito: o cartão não é o conserto, é **quem chamar** quando der problema. Trocou o cartão, trocou quem aparece na sua porta.

```animacao
cartao-do-encanador-cpp
```

## Duas trancas

```cpp trancas.cpp
int main() {
  int a = 1;
  int b = 2;

  const int* leitura = &a;
  leitura = &b;
  *leitura = 9;

  int* const colado = &a;
  *colado = 9;
  colado = &b;
}
```

```bash
g++ -std=c++23 trancas.cpp -o trancas 2>&1 | grep error
```

```text saída
trancas.cpp:7:12: error: assignment of read-only location ‘* leitura’
trancas.cpp:11:10: error: assignment of read-only variable ‘colado’
```

Duas linhas passaram e duas foram recusadas. Em uma tabela:

| Declaração | Mudar o valor? | Apontar para outro? |
| --- | --- | --- |
| `int* p` | Sim | Sim |
| `const int* p` | **Não** | Sim |
| `int* const p` | Sim | **Não** |
| `const int* const p` | **Não** | **Não** |

## O truque da leitura

Leia **da direita para a esquerda**, trocando `*` por "ponteiro para":

- `const int* p` → "p é ponteiro para int constante".
- `int* const p` → "p é constante, ponteiro para int".

O `const` cola no que está à **esquerda** dele. Quando não há nada à esquerda, cola no da direita. Por isso `const int*` e `int const*` são iguais, e você vai ver os dois.

O primeiro é, de longe, o mais usado: "deixo você olhar, não mexer". Repare que ele não torna a variável constante. Quem tiver outro caminho até ela pode mudá-la.

## Guardar uma ação

Uma função também mora em um endereço. Guardando-o, dá para decidir **depois** quem será chamada:

```cpp acoes.cpp
#include <print>

void pular() { std::println("boing!"); }
void atirar() { std::println("pew!"); }

int main() {
  void (*botaoA)() = pular;
  botaoA();

  botaoA = atirar;
  botaoA();
}
```

```bash
g++ -std=c++23 -Wall -Wextra acoes.cpp -o acoes && ./acoes
```

```text saída
boing!
pew!
```

A pessoa foi às opções e trocou o botão A. O resto do jogo não mudou: continua chamando `botaoA()`.

A escrita é esquisita. Leia de dentro para fora: `(*botaoA)` é um ponteiro; `()` no fim, para uma função sem parâmetros; `void` na frente, que não devolve nada. Os parênteses em volta são obrigatórios, porque `void *botaoA()` seria uma função que devolve um ponteiro.

Com um apelido, a conta fica limpa:

```cpp tabela.cpp
#include <array>
#include <print>

using Conta = int (*)(int, int);

int somar(int a, int b) { return a + b; }
int vezes(int a, int b) { return a * b; }

int aplicar(Conta conta, int a, int b) { return conta(a, b); }

int main() {
  std::println("{} {}", aplicar(somar, 3, 4), aplicar(vezes, 3, 4));

  const std::array<Conta, 2> tabela{somar, vezes};
  for (Conta c : tabela) std::print("{} ", c(10, 2));
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra tabela.cpp -o tabela && ./tabela
```

```text saída
7 12
12 20 
```

Passar uma função para outra chamar se chama **callback**, algo como "me ligue de volta". A tabela de funções é usada em menus, em máquinas de estado e dentro das próprias [funções virtuais](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp).

## O limite, e o que usar hoje

O ponteiro para função só sabe **quem** chamar. Não leva dados junto: "atire com a arma **desta** Faísca" não cabe nele.

```ramos
O que a ação precisa levar?
Nada, só chamar uma função que já existe -> Ponteiro para função resolve
Valores de onde foi criada -> Lambda
Precisa ser guardada em uma variável e trocada depois -> function, da biblioteca padrão
É uma biblioteca em C que pede um callback -> Ponteiro para função, obrigatoriamente
```

Uma lambda que não leva nada vira ponteiro para função sozinha. É útil com bibliotecas em C:

```cpp lambda.cpp
#include <print>

int main() {
  int (*dobro)(int) = [](int n) { return n * 2; };
  std::println("{}", dobro(21));
}
```

```bash
g++ -std=c++23 -Wall -Wextra lambda.cpp -o lambda && ./lambda
```

```text saída
42
```

> [!atencao] Ponteiro para função também pode ser nulo
>
> Um botão sem ação é um `nullptr`, e chamá-lo derruba o programa. Antes de `botaoA();`, confira com `if (botaoA)`. Ou comece com uma função que não faz nada, e a conferência deixa de ser necessária.
