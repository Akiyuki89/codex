> [!definicao]
>
> Uma **zone** (“zona”) é uma **área com regras próprias** em volta de um trecho de código. As regras valem também para o que ele **agendou para depois**: temporizadores e continuações de `await`. O uso mais comum é recolher os erros que escaparam de todo `try`.

> [!analogia] As regras da casa da avó
>
> Na casa da avó, valem as **regras dela**: sapato na porta, nada de bola na sala. Valem para tudo o que começa ali, até para a brincadeira marcada para depois do almoço. E, se alguém quebrar um vaso e sair de fininho, a notícia chega **à avó**, e não à rua. Outra casa, outras regras.

```animacao
casa-da-avo-fl
```

## O erro que escapa do try

```dart main.dart
void main() {
  try {
    Future.delayed(const Duration(milliseconds: 10), () {
      throw StateError('perdi o livro');
    });
  } catch (e) {
    print('peguei: $e');
  }
}
```

```text
Unhandled exception:
Bad state: perdi o livro
#0      main.<anonymous closure> (main.dart:4:7)
...
```

O `catch` não pegou. Quando o erro aconteceu, o `try` já tinha terminado havia dez milissegundos. O certo seria usar `await`. Mas em um aplicativo grande sempre sobra algum, e é para ele que existe a avó:

```dart main.dart
import 'dart:async';

void main() {
  runZonedGuarded(
    () {
      Future.delayed(const Duration(milliseconds: 10), () {
        throw StateError('perdi o livro');
      });
      print('segue o jogo');
    },
    (erro, pilha) => print('Recolhido: $erro'),
  );
}
```

```text
segue o jogo
Recolhido: Bad state: perdi o livro
```

O erro nasceu **depois**, solto, e mesmo assim chegou à função de recolhimento. O programa não caiu.

## Um dado que acompanha

Cada atendimento tem um código, e você quer vê-lo em todos os registros. Passar esse código por vinte funções cansa. A zone o carrega:

```dart main.dart
import 'dart:async';

void registrar(String texto) => print('[${Zone.current[#atendimento]}] $texto');

Future<void> emprestar(String titulo) async {
  registrar('procurando $titulo');
  await Future.delayed(const Duration(milliseconds: 20));
  registrar('emprestado $titulo');
}

Future<void> main() async {
  await Future.wait([
    runZoned(() => emprestar('Iracema'), zoneValues: {#atendimento: 'A1'}),
    runZoned(() => emprestar('Helena'), zoneValues: {#atendimento: 'B2'}),
  ]);
}
```

```text
[A1] procurando Iracema
[B2] procurando Helena
[A1] emprestado Iracema
[B2] emprestado Helena
```

Os dois atendimentos se misturaram no tempo, e cada registro saiu com o código **certo**, inclusive depois do `await`. O `#atendimento` é um símbolo, usado aqui como etiqueta.

É útil em servidores. Em um aplicativo de celular, raramente.

## Trocar o print

```dart main.dart
import 'dart:async';

void main() {
  final linhas = <String>[];
  runZoned(
    () => print('oi'),
    zoneSpecification: ZoneSpecification(
      print: (self, parent, zone, texto) => linhas.add('capturado: $texto'),
    ),
  );
  print(linhas);
}
```

```text
[capturado: oi]
```

Ferramentas de teste usam isso para guardar o que o seu código escreveu.

## E no Flutter?

Muitos tutoriais mandam pôr o `runApp` dentro de um `runZonedGuarded`. A documentação atual do Flutter mostra **dois ganchos**, sem zone:

```dart main.dart
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  FlutterError.onError = (detalhes) {
    FlutterError.presentError(detalhes);
    registrar(detalhes.exception, detalhes.stack);
  };
  PlatformDispatcher.instance.onError = (erro, pilha) {
    registrar(erro, pilha);
    return true;
  };
  runApp(const MaterialApp(home: Text('Sebinho')));
}

void registrar(Object erro, StackTrace? pilha) => debugPrint('Falha: $erro');
```

- **`FlutterError.onError`** recebe o que falhou ao montar, medir ou pintar.
- **`PlatformDispatcher.instance.onError`** recebe o resto, inclusive o que escapou de um `await`.

| Situação | Use |
| --- | --- |
| Erro que você sabe tratar | `try` com `await` |
| Rede de segurança no Flutter | Os dois ganchos |
| Rede de segurança em programa Dart | `runZonedGuarded` |
| Um código em todos os registros do servidor | `zoneValues` |

> [!sim] Rede de segurança registra e segue
>
> Ela serve para **você** ficar sabendo. Mande o erro para um [serviço de relatório](/conceitos/relatorio-de-falhas-em-producao-no-flutter), e conserte a origem.

> [!nao] Zone no lugar de tratar
>
> Se todo erro cai na rede, nenhuma tela mostra uma mensagem útil. A pessoa toca, e nada acontece.

> [!atencao] Zone mismatch
>
> Se você ainda usa `runZonedGuarded` no Flutter, chame `WidgetsFlutterBinding.ensureInitialized()` e `runApp` **dentro da mesma zone**. Um fora e outro dentro gera o aviso *Zone mismatch*. É mais um motivo para preferir os dois ganchos.
