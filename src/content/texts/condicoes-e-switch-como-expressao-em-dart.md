> [!definicao]
>
> Uma **condição** decide **qual trecho roda**. O **`if`** responde a uma pergunta de sim ou não. O **`switch`** compara um valor com vários moldes e segue o primeiro que servir. No Dart, o `switch` também pode ser uma **expressão**: um trecho que **vale** alguma coisa e pode ser guardado.

> [!analogia] O separador de moedas
>
> Você despeja as moedas no alto do aparelho. Cada uma rola pela rampa e cai no **primeiro furo** em que cabe: 10, 25, 50 centavos, 1 real. Ninguém pergunta moeda por moeda. A forma decide o caminho. E, se surgir uma ficha de fliperama, é preciso haver uma gaveta para “o resto”.

```animacao
separador-de-moedas-fl
```

## if, else if, else

```dart main.dart
String aviso(int diasDeAtraso) {
  if (diasDeAtraso <= 0) {
    return 'Em dia';
  } else if (diasDeAtraso <= 7) {
    return 'Atrasado: devolva logo';
  } else {
    return 'Empréstimos bloqueados';
  }
}

void main() {
  print(aviso(0));
  print(aviso(3));
  print(aviso(30));
}
```

```text
Em dia
Atrasado: devolva logo
Empréstimos bloqueados
```

As perguntas são feitas **de cima para baixo**, e só a primeira que der certo vale. Para juntar perguntas: **`&&`** é “e”, **`||`** é “ou”, **`!`** é “não”.

## O ternário

Para escolher entre **dois valores**, há uma forma curta: pergunta, `?`, valor do sim, `:`, valor do não.

```dart main.dart
void main() {
  const livres = 1;
  print('$livres ${livres == 1 ? 'exemplar livre' : 'exemplares livres'}');
}
```

```text
1 exemplar livre
```

Em telas do Flutter ele aparece muito, para mostrar um texto ou outro. Um dentro do outro, porém, vira charada.

## O switch que devolve valor

```dart main.dart
enum Situacao { naEstante, emprestado, reservado }

String rotulo(Situacao situacao) => switch (situacao) {
  Situacao.naEstante => 'Pode levar',
  Situacao.emprestado => 'Volta em breve',
  Situacao.reservado => 'Alguém pediu antes',
};

void main() {
  print(rotulo(Situacao.reservado));
}
```

```text
Alguém pediu antes
```

Um **`enum`** é uma lista fechada de opções. Leia cada linha como “se for isto, **vale** aquilo”. Não há `return`, nem `break`, nem variável criada antes só para ser preenchida.

## O compilador cobra o que faltou

Meses depois, alguém cria a opção `perdido` e esquece o rótulo:

```dart main.dart
enum Situacao { naEstante, emprestado, reservado, perdido }

String rotulo(Situacao situacao) => switch (situacao) {
  Situacao.naEstante => 'Pode levar',
  Situacao.emprestado => 'Volta em breve',
  Situacao.reservado => 'Alguém pediu antes',
};
```

```text
error - main.dart:3:37 - The type 'Situacao' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'Situacao.perdido'. Try adding a wildcard pattern or cases that match 'Situacao.perdido'. - non_exhaustive_switch_expression
```

O projeto **não compila** até alguém decidir. Uma fila de `if` deixaria passar, e a pessoa veria um espaço vazio na tela.

## Moldes, e não só valores

Cada caso pode ser um **molde**: uma faixa, um tipo, um formato. O **`when`** soma uma condição, e o **`_`** é a gaveta do resto:

```dart main.dart
String multa(int dias, {bool socio = false}) => switch (dias) {
  <= 0 => 'sem multa',
  _ when socio => 'sócio não paga',
  <= 7 => 'R\$ 0,75 por dia',
  _ => 'fale com o balcão',
};

void main() {
  print(multa(-2));
  print(multa(5));
  print(multa(5, socio: true));
  print(multa(20));
}
```

```text
sem multa
R$ 0,75 por dia
sócio não paga
fale com o balcão
```

A **ordem** importa: ganha o primeiro que servir. Há moldes para listas, classes e registros em [padrões e desestruturação](/conceitos/padroes-e-desestruturacao-em-dart).

## Qual usar

| Situação | Use |
| --- | --- |
| Rodar ou não um trecho | `if` |
| Um de dois valores | Ternário |
| Um de vários valores | `switch` como expressão |
| Vários caminhos, cada um com várias linhas | `switch` comum, com `case` |

O `switch` comum também aceita os moldes. Desde o Dart 3, um caso com conteúdo **não escorre** para o seguinte, e o `break` ficou dispensável.

> [!sim] Devolva cedo
>
> Trate os casos estranhos nas primeiras linhas, com `return`. O caminho normal fica no fim, encostado na margem, sem três níveis de chaves.

> [!nao] Pôr _ em switch de enum
>
> A gaveta do resto engole a opção nova, e o compilador não avisa mais. Em enums, escreva todos os casos.

> [!atencao] O ponto pode vir sozinho
>
> Quando o tipo já é conhecido, o Dart aceita `.reservado` no lugar de `Situacao.reservado`, desde a versão 3.10. O nome é *dot shorthand*. É só um jeito mais curto de escrever a mesma coisa, e você vai vê-lo em telas do Flutter, como em `.center`.
