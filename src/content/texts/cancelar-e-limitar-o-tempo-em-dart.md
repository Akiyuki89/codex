> [!definicao]
>
> Um **`Future`** em andamento **não pode ser interrompido** por quem espera. O que existe são três coisas diferentes: **desistir de esperar** (`timeout`), **ignorar o resultado** quando chegar e **avisar quem trabalha** para que ele pare.

> [!analogia] A pizza que demora
>
> Uma hora e nada. Você **desiste** e faz um sanduíche: isso é o `timeout`. Só que o motoboy **continua a caminho**. Quando ele tocar a campainha, você pode agradecer e **não receber**: ignorou o resultado. Para a pizza não ser feita, era preciso **ligar para a pizzaria**, e eles precisavam atender.

```animacao
pizza-que-demora-fl
```

## Desistir de esperar

```dart main.dart
import 'dart:async';

Future<String> buscar() async {
  await Future.delayed(const Duration(milliseconds: 150));
  print('(o servidor terminou)');
  return 'Iracema';
}

Future<void> main() async {
  try {
    print(await buscar().timeout(const Duration(milliseconds: 50)));
  } on TimeoutException {
    print('Demorou demais. Tente de novo.');
  }
  await Future.delayed(const Duration(milliseconds: 200));
}
```

```text
Demorou demais. Tente de novo.
(o servidor terminou)
```

Olhe a última linha da saída. Depois da desistência, **o trabalho terminou mesmo assim**. Em uma leitura, tanto faz. Em “confirmar empréstimo”, faz muita diferença: a pessoa viu “tente de novo”, e o empréstimo **foi feito**.

Prefere um valor reserva no lugar do erro? `timeout(prazo, onTimeout: () => 'sem título')`.

## Ignorar a resposta velha

A pessoa busca “ira” e, logo depois, “helena”. A primeira resposta demora mais e chega **por último**. A tela mostra “helena” no campo e os livros de “ira” embaixo.

A solução é numerar os pedidos:

```dart main.dart
Future<String> servidor(String termo, int demora) async {
  await Future.delayed(Duration(milliseconds: demora));
  return 'livros de "$termo"';
}

class Busca {
  int _pedido = 0;
  String tela = '';

  Future<void> buscar(String termo, int demora) async {
    final meu = ++_pedido;
    final resposta = await servidor(termo, demora);
    if (meu != _pedido) return;
    tela = resposta;
  }
}

Future<void> main() async {
  final busca = Busca();
  await Future.wait([busca.buscar('ira', 200), busca.buscar('helena', 50)]);
  print(busca.tela);
}
```

```text
livros de "helena"
```

Só o pedido **mais recente** pode escrever na tela. São três linhas, sem pacote nenhum.

## Com o pacote async

O **`CancelableOperation`** embrulha um `Future` e lhe dá um `cancel`:

```dart main.dart
import 'package:async/async.dart';

Future<void> main() async {
  final operacao = CancelableOperation.fromFuture(
    Future.delayed(const Duration(milliseconds: 100), () => 'Iracema'),
    onCancel: () => print('avisar quem trabalha'),
  );

  operacao.value.then((t) => print('Chegou $t'));
  await operacao.cancel();

  await Future.delayed(const Duration(milliseconds: 200));
  print(operacao.isCanceled);
}
```

```text
avisar quem trabalha
true
```

“Chegou” **nunca apareceu**. O resultado foi descartado. O `onCancel` é a ligação para a pizzaria: ali você fecha a conexão, se tiver como.

## Parar de verdade

Um laço longo só para se **ele mesmo olhar** se deve parar:

```dart main.dart
class Pedido {
  bool cancelado = false;
}

Future<int> importar(List<String> livros, Pedido pedido) async {
  var feitos = 0;
  for (final _ in livros) {
    if (pedido.cancelado) break;
    await Future.delayed(const Duration(milliseconds: 20));
    feitos++;
  }
  return feitos;
}

Future<void> main() async {
  final pedido = Pedido();
  final trabalho = importar(List.filled(50, 'livro'), pedido);

  await Future.delayed(const Duration(milliseconds: 100));
  pedido.cancelado = true;
  final feitos = await trabalho;
  print('Parou no meio? ${feitos > 0 && feitos < 50}');
}
```

```text
Parou no meio? true
```

É um acordo: você levanta a bandeira, e o trabalho a confere a cada volta. Para um cálculo em outro [isolate](/conceitos/isolates-em-dart) criado com `spawn`, existe o `kill`.

| Quero | Use |
| --- | --- |
| Não esperar para sempre | `timeout` |
| Só a resposta mais nova | Número do pedido |
| Descartar o resultado ao sair da tela | `CancelableOperation`, ou conferir `mounted` |
| Parar um Stream | `cancel` da [assinatura](/conceitos/streams-em-dart) |
| Interromper o pedido na rede | O recurso de cancelamento do pacote de rede |

> [!sim] Todo pedido de rede com limite
>
> Sem ele, uma conexão ruim deixa a rodinha girando por minutos. Dez a trinta segundos cobrem a maioria dos casos.

> [!nao] Repetir sozinho uma ação que grava
>
> Depois de um `timeout`, você **não sabe** se o servidor gravou. Repetir pode duplicar. Mande um código único com o pedido, para o servidor reconhecer a repetição.

> [!atencao] Cancelar também é resposta
>
> Decida o que a tela mostra quando a pessoa desiste. Voltar ao estado anterior, sem mensagem de erro, é o esperado. Ninguém quer ler “falhou” por ter tocado em “cancelar”.
