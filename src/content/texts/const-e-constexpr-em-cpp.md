> [!definicao]
>
> **`const`** marca uma variável que não pode mudar depois de criada. **`constexpr`** faz isso e ainda exige que o valor seja conhecido **durante a compilação**, antes de o programa rodar.

> [!analogia] Verniz e marmita
>
> Duas cenas. Na primeira, seu Tião passa **verniz** no brinquedo: dali em diante ninguém pinta por cima. Isso é `const`. Na segunda, a **marmita** é feita de véspera: na hora do almoço é só abrir, porque o trabalho já foi feito. Isso é `constexpr`. Toda marmita vai fechada, mas nem todo brinquedo envernizado foi feito de véspera.

```animacao
verniz-e-marmita-cpp
```

## const: pronto, não mexa

```cpp verniz.cpp
int main() {
  const int vidasNoInicio = 3;
  vidasNoInicio = 99;
}
```

```bash
g++ -std=c++23 verniz.cpp -o verniz 2>&1 | grep error
```

```text saída
verniz.cpp:3:17: error: assignment of read-only variable ‘vidasNoInicio’
```

*Read-only* é "só para leitura". O valor pode vir de uma conta ou do que a pessoa digitou. O que importa é que, **depois de nascer**, fica como está.

## Para que proibir a si mesmo

Em um programa de três linhas parece exagero. Em um de três mil, `const` responde na hora à pergunta "quem mudou isto?": **ninguém, não dá**. Quem lê tem uma coisa a menos para acompanhar.

Um bom hábito: escreva `const` em tudo e tire só quando precisar mudar.

## constexpr: conta feita de véspera

```cpp vespera.cpp
#include <print>

constexpr int quadrosPorSegundo = 60;
constexpr double milissegundosPorQuadro = 1000.0 / quadrosPorSegundo;

constexpr int aoQuadrado(int n) {
  return n * n;
}

int main() {
  constexpr int ladrilhos = aoQuadrado(12);
  std::println("{:.1f} ms por quadro", milissegundosPorQuadro);
  std::println("{} ladrilhos", ladrilhos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra vespera.cpp -o vespera && ./vespera
```

```text saída
16.7 ms por quadro
144 ladrilhos
```

As contas foram feitas pelo **compilador**. No programa pronto já estão o 16,7 e o 144. Uma função também pode ser `constexpr`: se receber valores conhecidos, ela roda na compilação; se não, roda normalmente.

## Uma prova

O `static_assert` é uma conferência feita na compilação. Se for falsa, o programa nem nasce:

```cpp prova.cpp
constexpr int larguraDoMapa = 30;
static_assert(larguraDoMapa % 16 == 0, "A largura precisa ser múltipla de 16");

int main() {}
```

```bash
g++ -std=c++23 prova.cpp -o prova 2>&1 | grep error
```

```text saída
prova.cpp:2:34: error: static assertion failed: A largura precisa ser múltipla de 16
```

Só dá para conferir assim porque `larguraDoMapa` é conhecida antes de rodar.

## O que não pode ser constexpr

```cpp depois.cpp
#include <iostream>

int main() {
  int digitado = 0;
  std::cin >> digitado;
  const int fase = digitado;
  constexpr int outra = digitado;
}
```

```bash
g++ -std=c++23 depois.cpp -o depois 2>&1 | grep error
```

```text saída
depois.cpp:7:25: error: the value of ‘digitado’ is not usable in a constant expression
```

O compilador não sabe o que a pessoa vai digitar. A linha do `const` passou; a do `constexpr` não.

## Lado a lado

| | `const` | `constexpr` |
| --- | --- | --- |
| Pode mudar depois? | Não | Não |
| Valor conhecido na compilação | Pode ser, não precisa | Obrigatório |
| Aceita o que foi digitado | Sim | Não |
| Uso comum | O que chega durante o jogo e não muda | Regras fixas do jogo |

## Números com nome

`if (altura > 480)` faz quem lê perguntar: 480 o quê? `if (altura > alturaDaTela)` responde. Um número solto com significado escondido é chamado de **número mágico**. Dê nome a ele, com `constexpr`, no alto do arquivo. Quando a tela mudar de tamanho, você altera um lugar só.

> [!nao] Há dois parentes
>
> `consteval` obriga a função a rodar na compilação, e `constinit` cuida do primeiro valor de variáveis globais. Ficam para [o módulo 3](/conceitos/constexpr-consteval-e-constinit-em-cpp).

> [!atencao] Nada de #define para constantes
>
> Código antigo usa `#define VIDAS 3`. Isso é troca de texto feita antes da compilação: não tem tipo, não respeita as chaves e dá mensagens de erro confusas. Use `constexpr`.
