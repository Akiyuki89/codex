> [!definicao]
>
> O **tipo** de um valor diz **o que dá para fazer** com ele. Números somam, textos se juntam, respostas de sim ou não decidem. Os básicos do Dart são **`int`** (inteiro), **`double`** (com casas depois da vírgula), **`String`** (texto) e **`bool`** (verdadeiro ou falso).

> [!analogia] A gaveta de talheres
>
> Garfo, faca, colher. Cada um serve para uma coisa, e cada um tem o seu vão na gaveta. Dá para tomar sopa de garfo? Você passa fome. O Dart é aquela pessoa que **não deixa** pôr a faca no vão das colheres. Irrita no primeiro dia. No terceiro, você acha tudo de olhos fechados.

```animacao
gaveta-de-talheres-fl
```

## Os quatro

```dart main.dart
void main() {
  int paginas = 256;
  double nota = 4.5;
  String titulo = 'Dom Casmurro';
  bool disponivel = true;

  print('$titulo, $paginas páginas, nota $nota, disponível: $disponivel');
  print(paginas.runtimeType);
}
```

```text
Dom Casmurro, 256 páginas, nota 4.5, disponível: true
int
```

O número com casas usa **ponto**, e não vírgula. `runtimeType` conta o tipo de um valor, e só serve para espiar.

Há também o **`num`**, que aceita os dois tipos de número. Use quando tanto faz.

Tudo em Dart é **objeto**, até o `7`. Por isso dá para escrever `7.isOdd` ou `4.5.round()`.

## Contas

```dart main.dart
void main() {
  print(7 / 2);
  print(7 ~/ 2);
  print(7 % 2);
  print(10 / 5);
}
```

```text
3.5
3
1
2.0
```

- **`/`** divide e sempre devolve `double`. Até `10 / 5` é `2.0`.
- **`~/`** divide e joga fora o resto. Bom para “quantas caixas cheias”.
- **`%`** dá só o resto. Bom para “é par?”.

## Nada muda de tipo sozinho

```dart main.dart
void main() {
  int paginas = 256;
  double media = paginas;
  int porDia = paginas / 14;
  print('$media $porDia');
}
```

```text
error - main.dart:3:18 - A value of type 'int' can't be assigned to a variable of type 'double'. Try changing the type of the variable, or casting the right-hand type to 'double'. - invalid_assignment
error - main.dart:4:16 - A value of type 'double' can't be assigned to a variable of type 'int'. Try changing the type of the variable, or casting the right-hand type to 'int'. - invalid_assignment
```

Em algumas linguagens isso passa, e a conta sai errada calada. Aqui, você diz o que quer:

| De | Para | Escreva |
| --- | --- | --- |
| `int` | `double` | `paginas.toDouble()` |
| `double` | `int`, arredondando | `media.round()` |
| `double` | `int`, cortando as casas | `media.toInt()` |
| Qualquer um | `String` | `valor.toString()` ou `'$valor'` |
| `String` | `int` | `int.tryParse(texto)` |

## Texto que vira número

O que a pessoa digita chega **sempre** como texto. E pessoas digitam qualquer coisa:

```dart main.dart
void main() {
  print(int.tryParse('14'));
  print(int.tryParse('14 dias'));
  print(double.tryParse('25.90'));
  print(double.tryParse('25,90'));
}
```

```text
14
null
25.9
null
```

Quando não entende, o `tryParse` devolve **`null`**, que quer dizer “nada aqui”. Repare no último: a vírgula do brasileiro **não é aceita**. Troque antes, com `texto.replaceAll(',', '.')`.

Existe o `int.parse`, sem o `try`. Ele derruba o programa se o texto não for número. Guarde-o para textos que o seu próprio código escreveu.

## bool não é número

```dart main.dart
void main() {
  final reservas = 0;
  if (reservas) {
    print('Há fila');
  }
}
```

```text
error - main.dart:3:7 - Conditions must have a static type of 'bool'. Try changing the condition. - non_bool_condition
```

Quem vem de JavaScript ou Python estranha. No Dart, a condição precisa ser uma pergunta com resposta: `if (reservas > 0)`, `if (titulo.isNotEmpty)`.

> [!sim] Um tipo para cada ideia
>
> Código de barras é `String`, mesmo só com algarismos. Ninguém soma códigos, e o número `0123` perderia o zero da frente. CPF, CEP e telefone, a mesma coisa.

> [!nao] double para dinheiro
>
> A conta sai com centavos fantasmas. O motivo e o conserto estão em [números, dinheiro e datas](/conceitos/numeros-dinheiro-e-datas-em-dart).

> [!atencao] Inteiro tem limite, e na web ele é menor
>
> No celular, um `int` usa 64 bits, e depois do maior valor ele dá a volta para o negativo, sem avisar. No navegador, quando o Dart vira JavaScript, inteiros só são exatos até 2 elevado a 53. Números de identificação gigantes, vindos do servidor, devem viajar como `String`.
