> [!definicao]
>
> Um **operador** é um sinal que faz uma conta: `+`, `-`, `*`, `/`, `%`. Uma **conversão** é a troca de um valor para outro tipo. Muitas acontecem sozinhas, no meio da conta, e é aí que moram as surpresas.

> [!analogia] A pizza na oficina
>
> São 7 fatias para 2 aprendizes. Se a regra é **não cortar fatia**, cada um leva 3 e **sobra 1** na caixa. Se trouxerem uma faca, cada um leva 3 e meia. A conta é a mesma, 7 por 2. O que muda é se existe faca. No C++, a faca é o **ponto** em pelo menos um dos números.

```animacao
pizza-na-oficina-cpp
```

## As cinco contas

```cpp contas.cpp
#include <print>

int main() {
  std::println("soma {}, menos {}, vezes {}", 7 + 2, 7 - 2, 7 * 2);
  std::println("dividido {}, resto {}", 7 / 2, 7 % 2);
  std::println("com ponto {}", 7.0 / 2);
}
```

```bash
g++ -std=c++23 -Wall -Wextra contas.cpp -o contas && ./contas
```

```text saída
soma 9, menos 5, vezes 14
dividido 3, resto 1
com ponto 3.5
```

Vezes e dividido vêm antes de mais e menos, como na escola. Na dúvida, ponha parênteses: eles são de graça.

## Para que serve o resto

O `%` parece inútil até você precisar de algo que **dá a volta**:

```cpp volta.cpp
#include <print>

int main() {
  int segundos = 135;
  std::println("{}:{:02}", segundos / 60, segundos % 60);

  for (int quadro = 0; quadro < 7; ++quadro) {
    std::print("{} ", quadro % 3);
  }
  std::println("");
  std::println("8 é par? {}", 8 % 2 == 0);
}
```

```bash
g++ -std=c++23 -Wall -Wextra volta.cpp -o volta && ./volta
```

```text saída
2:15
0 1 2 0 1 2 0 
8 é par? true
```

A segunda linha é uma animação de três desenhos que se repete para sempre. O `{:02}` completa com zero à esquerda.

Cuidado com negativos: `-7 % 3` dá `-1`, e não 2. E o `%` só aceita inteiros.

## Os atalhos

| Escrito | Igual a |
| --- | --- |
| `vida += 10` | `vida = vida + 10` |
| `vida -= 3` | `vida = vida - 3` |
| `vida *= 2` | `vida = vida * 2` |
| `++vida` | `vida = vida + 1` |
| `--vida` | `vida = vida - 1` |

`++vida` e `vida++` somam um. A diferença é o que devolvem: o primeiro entrega o valor **já somado**; o segundo, o valor **de antes**. Sozinhos na linha, dá no mesmo. Esta trilha usa `++vida`.

## Quando dois tipos se encontram

O processador não soma um `int` com um `double`. O compilador converte um deles antes, sempre na direção de quem **perde menos**:

```cpp encontro.cpp
#include <print>

int main() {
  int acertos = 3;
  int tiros = 4;

  double errado = acertos / tiros;
  double certo = static_cast<double>(acertos) / tiros;

  std::println("{} {}", errado, certo);
}
```

```bash
g++ -std=c++23 -Wall -Wextra encontro.cpp -o encontro && ./encontro
```

```text saída
0 0.75
```

No `errado`, a conta foi feita **antes** de guardar: inteiro por inteiro, zero. Só depois o zero virou `double`. No `certo`, um dos lados virou `double` antes da divisão, e a faca entrou em cena.

## As duas formas de converter

| | Como se escreve | O que acontece |
| --- | --- | --- |
| Implícita | `double d = 3;` | Acontece sozinha |
| Explícita | `static_cast<int>(2.9)` | Você pediu, e quem lê percebe |

Você vai ver também `(int)2.9`, do tempo do C. Funciona, mas aceita conversões perigosas sem reclamar e é difícil de procurar no código. Prefira `static_cast`.

## O encontro que dá errado

Misturar um `int` negativo com um `unsigned`:

```cpp mistura.cpp
#include <print>

int main() {
  int vida = -1;
  unsigned int limite = 10;
  if (vida < limite) std::println("vida menor");
  else std::println("vida MAIOR que o limite?!");
}
```

```bash
g++ -std=c++23 -Wall -Wextra mistura.cpp -o mistura && ./mistura
```

```text saída
mistura.cpp: In function ‘int main()’:
mistura.cpp:6:12: warning: comparison of integer expressions of different signedness: ‘int’ and ‘unsigned int’ [-Wsign-compare]
    6 |   if (vida < limite) std::println("vida menor");
      |       ~~~~~^~~~~~~~
vida MAIOR que o limite?!
```

Ao encontrar o `unsigned`, o `-1` virou 4294967295. O aviso `-Wsign-compare` contou a história inteira antes de rodar: é para isso que ele está ligado.

Como o tamanho das listas é sem sinal, esse encontro é comum. Duas saídas: `std::ssize(lista)`, que devolve o tamanho **com** sinal, ou `std::cmp_less(vida, limite)`, que compara do jeito que você espera.

> [!atencao] Divisão por zero com inteiros
>
> `10 / 0` com inteiros costuma encerrar o programa na hora. Antes de dividir por algo que pode ser zero, como "acertos por tiros" no começo da partida, confira com um `if`.
