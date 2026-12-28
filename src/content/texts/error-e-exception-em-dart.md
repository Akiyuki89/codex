> [!definicao]
>
> No Dart há duas famílias de problema. **`Exception`** é o que pode acontecer **mesmo com o código certo**: a internet caiu, o arquivo veio quebrado. **`Error`** é sinal de que **o código está errado**: posição que não existe, `!` em um `null`.

> [!analogia] Pneu furado e volante ao contrário
>
> **Pneu furado** acontece com qualquer carro. Você espera por isso: leva o estepe e segue viagem. **Volante montado ao contrário** é outra coisa. Não há estepe que resolva. O carro tem de **voltar para a fábrica**. Quem “dá um jeito” e continua dirigindo só vai bater mais longe.

```animacao
pneu-e-volante-fl
```

## As duas famílias

| | `Exception` | `Error` |
| --- | --- | --- |
| Culpa de | O mundo lá fora | O código |
| Exemplos | `FormatException`, `TimeoutException`, `SocketException` | `RangeError`, `StateError`, `ArgumentError`, `TypeError` |
| O que fazer | Pegar e oferecer uma saída | Achar a linha e consertar |
| Quem vê | A pessoa, com uma mensagem gentil | Você, no relatório |

## on Exception deixa passar

```dart main.dart
String primeiroDaFila(List<String> fila) => fila[0];

void main() {
  try {
    int.parse('quinze');
  } on Exception catch (e) {
    print('Tratado: ${e.runtimeType}');
  }

  try {
    primeiroDaFila([]);
  } on Exception catch (e) {
    print('Tratado: $e');
  }
}
```

```text
Tratado: FormatException
Unhandled exception:
RangeError (length): Invalid value: Valid value range is empty: 0
#0      List.[] (dart:core-patch/growable_array.dart)
#1      primeiroDaFila (main.dart:1:49)
#2      main (main.dart:11:5)
...
```

O texto errado foi tratado. A lista vazia **derrubou o programa**, porque `RangeError` é da outra família. É o comportamento desejado: durante o desenvolvimento, você vê o defeito na hora, e na linha certa.

Um `catch (e)` sem `on` pegaria os **dois**, e o defeito viraria uma mensagem “algo deu errado”, difícil de investigar.

## O conserto de um Error

Não é pôr um `try` em volta. É **tirar a causa**:

```dart main.dart
String? primeiroDaFila(List<String> fila) => fila.firstOrNull;

void main() {
  print(primeiroDaFila([]) ?? 'Ninguém na fila');
}
```

```text
Ninguém na fila
```

| Erro que apareceu | Conserto comum |
| --- | --- |
| `RangeError` | Conferir `isEmpty`, ou usar `firstOrNull` |
| `Null check operator used on a null value` | Trocar o `!` por uma conferência |
| `type 'X' is not a subtype of type 'Y'` | Validar o dado na entrada |
| `StateError: No element` | `firstOrNull` no lugar de `first` |
| `LateInitializationError` | Preencher antes, ou usar um tipo com `?` |

## Lançar o certo

Ao escrever uma função, escolha a família pela pergunta: **quem chamou poderia ter evitado?**

```dart main.dart
class Emprestimo {
  Emprestimo(this.dias) {
    if (dias <= 0) throw ArgumentError.value(dias, 'dias', 'precisa ser positivo');
  }
  final int dias;
  bool _devolvido = false;

  void devolver() {
    if (_devolvido) throw StateError('este livro já foi devolvido');
    _devolvido = true;
  }
}

void main() {
  final e = Emprestimo(14)..devolver();
  try {
    e.devolver();
  } on Error catch (erro) {
    print('${erro.runtimeType}: $erro');
  }
}
```

```text
StateError: Bad state: este livro já foi devolvido
```

- **`ArgumentError`**: você me passou um valor impossível.
- **`StateError`**: não é hora de chamar isto.
- **`UnsupportedError`**: eu não faço isso.
- **`UnimplementedError`**: ainda não foi escrito.

Aqui o `on Error` serviu só para mostrar o resultado. No aplicativo, ele não existiria.

## A única exceção à regra

A **rede de segurança** do aplicativo pega tudo, das duas famílias. Ela não resolve nada: **registra e manda para você**. Fica no começo do programa, uma vez só. Está em [zones](/conceitos/zones-em-dart) e em [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter).

> [!sim] Escreva o on, sempre
>
> `on TimeoutException`, `on FormatException`: quem lê sabe o que você esperava. O inesperado segue o caminho dele.

> [!nao] catch em volta da tela inteira
>
> Ele transforma dez defeitos diferentes em uma tela branca. Você fica sabendo pela avaliação de uma estrela.

> [!atencao] A fronteira nem sempre é nítida
>
> Um JSON com um campo de tipo trocado costuma estourar como `TypeError`, que é da família `Error`. Mas a culpa foi do **servidor**. Por isso, valide a resposta na entrada, com um [padrão](/conceitos/padroes-e-desestruturacao-em-dart), e lance uma `FormatException`. O problema passa para a família certa, e a tela consegue tratar.
