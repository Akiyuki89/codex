> [!definicao]
>
> Um **`StreamController`** é um cano com **duas pontas**. Em uma, você põe valores com **`add`**. Na outra, quem assinou recebe. No meio, dá para encaixar **transformações**.

> [!analogia] O correio elegante
>
> Na festa junina, você entrega o bilhete ao mensageiro. Ele lê, corrige o nome, joga fora o que não tem destinatário e leva **ao par certo**. Quem escreve não precisa achar a pessoa. Quem recebe não sabe de que mesa veio. O mensageiro é o cano, e o que ele faz no caminho são as transformações.

```animacao
correio-elegante-fl
```

## Criar e fechar

```dart main.dart
import 'dart:async';

class Avisos {
  final _controle = StreamController<String>.broadcast();

  Stream<String> get todos => _controle.stream;

  void publicar(String aviso) => _controle.add(aviso);
  Future<void> fechar() => _controle.close();
}

Future<void> main() async {
  final avisos = Avisos();
  avisos.publicar('ninguém ouviu este');

  avisos.todos.listen((a) => print('Bia leu: $a'));
  avisos.todos.listen((a) => print('Caio leu: $a'), onDone: () => print('fim'));

  avisos.publicar('Fechamos sexta');
  await avisos.fechar();
}
```

```text
Bia leu: Fechamos sexta
Caio leu: Fechamos sexta
fim
```

- **`.broadcast()`** permite vários ouvintes. O primeiro aviso saiu **antes** de alguém assinar e se perdeu.
- O controlador é **privado**. Para fora vai só o `stream`. Assim, ninguém de fora publica por engano.
- **`close`** encerra e dispara o `onDone`. Esquecer de fechar deixa ouvintes esperando para sempre.

## No meio do cano

```dart main.dart
Future<void> main() async {
  final digitado = Stream.fromIterable(['  ira', 'ira', 'i', 'iracema ']);

  final buscas = digitado
      .map((t) => t.trim())
      .where((t) => t.length >= 3)
      .distinct();

  print(await buscas.toList());
}
```

```text
[ira, iracema]
```

**`distinct`** ignora um valor igual ao **anterior**. O `i` caiu no `where`, por ser curto.

Se cada valor precisa esperar algo, como uma consulta, use **`asyncMap`**. Ele trata um por vez, em ordem.

## Debounce: esperar parar de digitar

Buscar a cada letra faria sete pedidos para “iracema”. O **debounce** só deixa passar depois de um **silêncio**:

```dart main.dart
import 'dart:async';

extension Debounce<T> on Stream<T> {
  Stream<T> debounce(Duration silencio) {
    Timer? espera;
    late final StreamController<T> saida;
    late final StreamSubscription<T> entrada;

    saida = StreamController<T>(
      onListen: () {
        entrada = listen(
          (valor) {
            espera?.cancel();
            espera = Timer(silencio, () => saida.add(valor));
          },
          onError: saida.addError,
          onDone: () => Future.delayed(silencio, saida.close),
        );
      },
      onCancel: () {
        espera?.cancel();
        return entrada.cancel();
      },
    );
    return saida.stream;
  }
}

Stream<String> digitando() async* {
  for (final t in ['i', 'ir', 'ira']) {
    yield t;
    await Future.delayed(const Duration(milliseconds: 20));
  }
  await Future.delayed(const Duration(milliseconds: 200));
  yield 'iracema';
}

Future<void> main() async {
  final buscas = digitando().debounce(const Duration(milliseconds: 100));
  await for (final t in buscas) {
    print('buscar "$t"');
  }
}
```

```text
buscar "ira"
buscar "iracema"
```

Quatro textos, **dois** pedidos. Cada letra nova cancela a espera anterior e começa outra.

Repare nos ganchos. **`onListen`** só liga a entrada quando alguém assina. **`onCancel`** desliga tudo. Sem o segundo, sobraria um temporizador vivo.

Não precisa escrever isso no seu projeto: o pacote **`stream_transform`**, do time do Dart, traz `debounce`, `throttle` e outros prontos.

## Qual ferramenta

| Situação | Use |
| --- | --- |
| Os valores saem de um laço ou de esperas em ordem | [`async*`](/conceitos/async-com-geradores-em-dart) |
| Os valores vêm de fora: toque, retorno de um pacote | `StreamController` |
| Um valor atual, que a tela mostra | [`ValueNotifier`](/conceitos/setstate-e-valuenotifier-no-flutter), mais direto |
| Um estado com regras e eventos | [Bloc](/conceitos/bloc-e-cubit-no-flutter) |

> [!sim] Um dono para cada controlador
>
> Quem cria fecha. Se a classe tem um `StreamController`, ela tem um `fechar`, e alguém o chama no `dispose`.

> [!nao] Publicar depois de fechar
>
> `add` em um controlador fechado derruba com `Cannot add new events after calling close`. Acontece quando uma resposta atrasada chega. Confira `isClosed` antes.

> [!atencao] O controlador comum guarda; a transmissão, não
>
> Sem `.broadcast()`, o que você publicar antes de alguém assinar fica **guardado** e sai de uma vez quando ele chegar. Com `.broadcast()`, perde-se. Os dois comportamentos estão certos, para usos diferentes. O susto vem de esperar um e ter o outro.
