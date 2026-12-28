> [!definicao]
>
> Em uma **fila**, sai primeiro **quem chegou primeiro**. Em uma **pilha**, sai primeiro **quem chegou por último**. A diferença está só na **ponta** de onde se tira.

> [!analogia] Bilheteria e caixas empilhadas
>
> Na **bilheteria**, você entra no fim e espera a vez. Furar dá briga. Já na mudança, as **caixas** são empilhadas, e a que você alcança é a de cima, a última que pôs. Para pegar a de baixo, precisa tirar as outras.

```animacao
bilheteria-e-caixas-fl
```

## Fila: Queue

```dart main.dart
import 'dart:collection';

void main() {
  final reservas = Queue<String>();
  reservas.addLast('Bia');
  reservas.addLast('Caio');
  reservas.addLast('Duda');

  print('Vez de ${reservas.removeFirst()}');
  print('Vez de ${reservas.removeFirst()}');
  print('Ainda espera: $reservas');
}
```

```text
Vez de Bia
Vez de Caio
Ainda espera: {Duda}
```

`Queue` se lê “quiu” e quer dizer fila. Ela mora em `dart:collection`, que já vem com o Dart. Dá para pôr e tirar **das duas pontas**, sem esforço.

## Por que não usar a List?

Porque tirar o **primeiro** de uma lista obriga todos os outros a dar um passo à frente. Esvaziamos as duas pelo começo, em um computador com Linux:

| Itens | `List.removeAt(0)` | `Queue.removeFirst()` |
| --- | --- | --- |
| 10 mil | 27 ms | 0,2 ms |
| 100 mil | 2.135 ms | 2,5 ms |

Dez vezes mais itens, cerca de oitenta vezes mais tempo na lista. Com vinte itens, não faz diferença nenhuma. Use o que for mais claro.

## Pilha: a própria List

No **fim**, a lista é rápida, porque ninguém precisa andar. É tudo o que uma pilha pede:

```dart main.dart
void main() {
  final desfazer = <String>[];

  desfazer.add('mudou o título');
  desfazer.add('mudou a capa');
  desfazer.add('apagou a nota');

  while (desfazer.isNotEmpty) {
    print('Desfeito: ${desfazer.removeLast()}');
  }
}
```

```text
Desfeito: apagou a nota
Desfeito: mudou a capa
Desfeito: mudou o título
```

O botão **desfazer** é o exemplo perfeito: volta primeiro o que você fez por último. As telas do Flutter também são uma pilha. Abrir uma tela a põe em cima, e voltar tira a de cima. É o assunto do [Navigator](/conceitos/navigator-no-flutter).

## Quando a ordem é a urgência

Em um pronto-socorro, ninguém atende por ordem de chegada. O pacote `collection` tem a **`PriorityQueue`**:

```dart main.dart
import 'package:collection/collection.dart';

void main() {
  final avisos = PriorityQueue<(int, String)>((a, b) => a.$1.compareTo(b.$1));
  avisos.add((3, 'livro novo na estante'));
  avisos.add((1, 'devolução vence hoje'));
  avisos.add((2, 'reserva liberada'));

  while (avisos.isNotEmpty) {
    print(avisos.removeFirst().$2);
  }
}
```

```text
devolução vence hoje
reserva liberada
livro novo na estante
```

Você dá a comparação, e ela sempre entrega o menor primeiro. É mais barato que ordenar a lista toda a cada chegada.

| Quem sai | Estrutura | Pôr | Tirar |
| --- | --- | --- | --- |
| O mais antigo | `Queue` | `addLast` | `removeFirst` |
| O mais novo | `List` | `add` | `removeLast` |
| O mais urgente | `PriorityQueue` | `add` | `removeFirst` |

> [!sim] Dê um nome ao uso
>
> Uma classe `FilaDeReservas`, com `entrar` e `chamarProximo`, esconde a `Queue`. Ninguém fura a fila por engano, porque não há como.

> [!nao] Tirar de fila vazia
>
> `removeFirst` e `removeLast` derrubam o programa se não houver ninguém. Confira `isNotEmpty` antes.

> [!atencao] O Dart também vive de uma fila
>
> Toques na tela, respostas do servidor e temporizadores entram em uma fila e são atendidos um por um. Entender isso explica por que a tela trava com uma conta longa. Está em [o event loop do Dart](/conceitos/o-event-loop-do-dart).
