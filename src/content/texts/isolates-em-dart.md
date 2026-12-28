> [!definicao]
>
> Um **isolate** é um trabalhador do Dart com **memória própria** e o próprio atendente de fila. O aplicativo começa com um, o principal, que cuida da tela. Você pode criar outros para trabalho pesado, e eles rodam **de verdade ao mesmo tempo**.

> [!analogia] O malote entre duas filiais
>
> A empresa abriu uma **segunda filial**, em outro bairro. Ela tem as suas mesas, os seus arquivos, a sua gente. Se alguém de lá rabisca a tabela de preços, a de cá continua limpa. As duas trabalham **ao mesmo tempo**. Para combinar algo, mandam papéis pelo **malote**, e o que chega é uma cópia.

```animacao
malote-entre-filiais-fl
```

## Trabalhar ao lado

```dart main.dart
import 'dart:async';
import 'dart:isolate';

int fibonacci(int n) => n < 2 ? n : fibonacci(n - 1) + fibonacci(n - 2);

Future<void> main() async {
  var batidas = 0;
  final timer = Timer.periodic(const Duration(milliseconds: 5), (_) => batidas++);

  fibonacci(38);
  print('na mesma filial: $batidas batidas');

  await Isolate.run(() => fibonacci(38));
  print('em outra: ${batidas > 5 ? 'o relógio seguiu' : '$batidas batidas'}');
  timer.cancel();
}
```

```text
na mesma filial: 0 batidas
em outra: o relógio seguiu
```

`fibonacci(38)` é uma conta propositalmente pesada. Na primeira vez, o relógio **não bateu**: o único atendente estava ocupado. Na segunda, a conta foi para outro isolate, e o principal ficou livre.

O **`Isolate.run`** cria o trabalhador, entrega a tarefa, traz a resposta e o encerra. É o que você vai usar quase sempre, e tem um [artigo próprio](/conceitos/isolate-run-e-trabalho-longo-em-dart).

## A memória não é a mesma

```dart main.dart
import 'dart:isolate';

var prazo = 14;

Future<void> main() async {
  final la = await Isolate.run(() {
    prazo = 30;
    return prazo;
  });
  print('lá: $la');
  print('aqui: $prazo');
}
```

```text
lá: 30
aqui: 14
```

O outro isolate mudou a cópia **dele**. Quem vem de linguagens com *threads*, trabalhadores que dividem a memória, costuma estranhar. Em troca, não existe o defeito clássico de dois mexerem na mesma coisa ao mesmo tempo.

## Um trabalhador que fica

Criar um isolate para cada pedido, quando há muitos seguidos, é desperdício. Dá para manter um vivo e mandar mensagens. Os endereços se chamam **portas**:

```dart main.dart
import 'dart:isolate';

void filial(SendPort resposta) {
  final entrada = ReceivePort();
  resposta.send(entrada.sendPort);

  entrada.listen((pedido) {
    if (pedido == null) {
      entrada.close();
      return;
    }
    resposta.send('$pedido: pronta');
  });
}

Future<void> main() async {
  final malote = ReceivePort();
  await Isolate.spawn(filial, malote.sendPort);

  final mensagens = malote.asBroadcastStream();
  final paraFilial = await mensagens.first as SendPort;

  paraFilial.send('capa da Iracema');
  print(await mensagens.first);

  paraFilial.send(null);
  malote.close();
}
```

```text
capa da Iracema: pronta
```

- **`ReceivePort`** é a caixa de correio: um [Stream](/conceitos/streams-em-dart) do que chega.
- **`SendPort`** é o endereço dela, que se entrega ao outro.
- A primeira mensagem de lá para cá é o próprio endereço. Só então dá para mandar pedidos.
- **Feche as portas** no fim. Uma porta aberta mantém o programa vivo.

## O que cabe no malote

Números, textos, listas, mapas e objetos comuns vão, em geral **copiados**. Não vão coisas presas a um lugar, como uma porta de entrada ou uma conexão aberta. E o que é da tela, como widgets e `BuildContext`, deve ficar no principal.

| Pergunta | Resposta |
| --- | --- |
| Espero o servidor? | `await`. Isolate não ajuda |
| Uma conta pesada, de vez em quando? | `Isolate.run` |
| Muitas contas seguidas? | Um isolate que fica, com portas |
| Preciso mexer na tela? | Só no isolate principal |

> [!sim] Meça antes
>
> Se a conta leva dois milissegundos, deixe onde está. O isolate tem o custo de copiar os dados na ida.

> [!nao] Um isolate por item da lista
>
> Mil isolates para mil capas disputam os mesmos poucos núcleos do processador. Mande a lista inteira para um só.

> [!atencao] Na web não há isolates
>
> O navegador não oferece esse recurso ao Dart. No Flutter, a função `compute` funciona nos dois lados: no celular, roda à parte, e na web, roda na própria tela. O código compila, e a conta **trava** do mesmo jeito. Para a web, divida o trabalho em pedaços ou deixe-o no servidor.
