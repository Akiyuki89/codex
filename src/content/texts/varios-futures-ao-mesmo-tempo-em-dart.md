> [!definicao]
>
> Quando os pedidos **não dependem um do outro**, dá para fazer todos **de uma vez** e esperar o conjunto. O tempo total passa a ser o do **mais lento**, e não a soma.

> [!analogia] As compras da família
>
> Pão, remédio e correio. Uma pessoa só faz uma coisa, volta, faz outra: a manhã inteira. **Três pessoas** saem juntas, e o almoço começa quando a **última** chega. Se a farmácia estava fechada, alguém volta sem o remédio. O pão chegou do mesmo jeito.

```animacao
compras-divididas-fl
```

## Um depois do outro, ou juntos

```dart main.dart
Future<String> livro() async {
  await Future.delayed(const Duration(milliseconds: 300));
  return 'Iracema';
}

Future<int> naFila() async {
  await Future.delayed(const Duration(milliseconds: 200));
  return 3;
}

String decimos(Stopwatch s) => '${(s.elapsedMilliseconds / 100).floor() / 10} s';

Future<void> main() async {
  final relogio = Stopwatch()..start();
  final a = await livro();
  final b = await naFila();
  print('$a, $b na fila: ${decimos(relogio)}');

  relogio.reset();
  final (titulo, fila) = await (livro(), naFila()).wait;
  print('$titulo, $fila na fila: ${decimos(relogio)}');
}
```

```text
Iracema, 3 na fila: 0.5 s
Iracema, 3 na fila: 0.3 s
```

`(livro(), naFila())` é um [record](/conceitos/records-em-dart) com dois pedidos **já em andamento**. O **`.wait`** espera os dois. E cada resposta mantém o seu tipo: `titulo` é `String`, `fila` é `int`.

O que faz um pedido começar é **chamar a função**, e não o `await`.

## Uma lista de pedidos

Para muitos pedidos iguais, use **`Future.wait`**:

```dart main.dart
Future<String> capa(int id) async {
  await Future.delayed(Duration(milliseconds: 100 * (4 - id)));
  return 'capa $id';
}

Future<void> main() async {
  final capas = await Future.wait([for (var id = 1; id <= 3; id++) capa(id)]);
  print(capas);
}
```

```text
[capa 1, capa 2, capa 3]
```

A capa 3 chegou primeiro, e a lista saiu **na ordem dos pedidos**. Você não precisa reorganizar.

## Se um falhar

```dart main.dart
import 'dart:async';

Future<String> livro() async => 'Iracema';
Future<int> naFila() async => throw Exception('servidor caiu');

Future<void> main() async {
  try {
    await (livro(), naFila()).wait;
  } on ParallelWaitError<(String?, int?), (AsyncError?, AsyncError?)> catch (e) {
    final (titulo, _) = e.values;
    print('Consegui: $titulo');
    print('Falhou: ${e.errors.$2?.error}');
  }
}
```

```text
Consegui: Iracema
Falhou: Exception: servidor caiu
```

O `.wait` espera **todos** terminarem e entrega um `ParallelWaitError`, com o que deu certo e o que deu errado. Já o `Future.wait` lança só o **primeiro** erro, e as respostas boas se perdem.

Muitas vezes, uma falha não deveria estragar a tela. Trate-a em cada pedido:

```dart main.dart
Future<int> filaQuebrada() async => throw Exception('servidor caiu');

Future<int?> filaOuNada() async {
  try {
    return await filaQuebrada();
  } on Exception {
    return null;
  }
}

Future<void> main() async {
  final (titulo, fila) = await (livro(), filaOuNada()).wait;
  print('$titulo, fila: ${fila ?? 'indisponível'}');
}
```

```text
Iracema, fila: indisponível
```

O livro aparece, e a fila mostra que faltou.

| Quero | Use |
| --- | --- |
| Dois ou três pedidos diferentes | `(a(), b()).wait` |
| Uma lista de pedidos iguais | `Future.wait([...])` |
| O primeiro que responder | `Future.any([...])` |
| O segundo depende do primeiro | Um `await` depois do outro |

## Não solte cem de uma vez

Cem capas ao mesmo tempo sobrecarregam a rede e o servidor. Vá em grupos:

```dart main.dart
import 'package:collection/collection.dart';

Future<String> capa(int id) async => 'capa $id';

Future<void> main() async {
  final ids = List.generate(7, (i) => i + 1);
  for (final grupo in ids.slices(3)) {
    print(await Future.wait(grupo.map(capa)));
  }
}
```

```text
[capa 1, capa 2, capa 3]
[capa 4, capa 5, capa 6]
[capa 7]
```

> [!sim] Junte o que a tela precisa para abrir
>
> Livro, avaliações e fila, em um `.wait` só. Uma rodinha, uma chegada.

> [!nao] await dentro do for por hábito
>
> `for (final id in ids) { await capa(id); }` espera uma por uma. Vinte capas de 200 milissegundos viram quatro segundos.

> [!atencao] Ao mesmo tempo, com um atendente só
>
> Nada disso cria outra linha de execução. São **esperas** que se sobrepõem, porque quem trabalha é a rede. Se os pedidos forem contas pesadas, `Future.wait` não ganha nada: elas rodam uma após a outra. O motivo está em [o event loop do Dart](/conceitos/o-event-loop-do-dart).
