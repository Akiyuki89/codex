> [!definicao]
>
> O **`provider`** é um pacote que põe um objeto no alto da árvore e o entrega a qualquer widget abaixo. Por dentro, ele é um [InheritedWidget](/conceitos/inheritedwidget-no-flutter). O que ele acrescenta é o trabalho chato: **criar** o objeto na primeira vez que alguém pede, **descartar** quando sai da tela e deixar você **ouvir só um pedaço**.

> [!analogia] O bebedouro do corredor
>
> Ninguém carrega um galão até cada sala. Há um **bebedouro** no corredor: quem tem sede vai ao mais próximo e se serve. Quem instalou cuida dele, troca o filtro e o retira quando o andar fecha. Dá para beber agora e ir embora, ou pedir que avisem quando a água gelar. E se o seu andar não tem bebedouro, você volta com o copo seco.

```animacao
bebedouro-do-corredor-fl
```

## Instalar e oferecer

```bash
flutter pub add provider
```

```dart cesta.dart
import 'package:flutter/foundation.dart';

class Cesta extends ChangeNotifier {
  final _titulos = <String>[];
  String dono = 'Ana';

  int get quantos => _titulos.length;

  void incluir(String titulo) {
    _titulos.add(titulo);
    notifyListeners();
  }
}
```

```dart main.dart
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'cesta.dart';
import 'tela.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => Cesta(),
      child: const MaterialApp(home: TelaDoLivro()),
    ),
  );
}
```

Posto **acima do `MaterialApp`**, ele alcança todas as telas, inclusive os diálogos.

## Ler: três jeitos

```dart tela.dart
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'cesta.dart';

class TelaDoLivro extends StatelessWidget {
  const TelaDoLivro({super.key});

  @override
  Widget build(BuildContext context) => const Scaffold(
    body: Column(children: [NomeDoDono(), Quantidade(), BotaoReservar()]),
  );
}

class NomeDoDono extends StatelessWidget {
  const NomeDoDono({super.key});

  @override
  Widget build(BuildContext context) {
    final dono = context.select((Cesta cesta) => cesta.dono);
    return Text('Cesta de $dono');
  }
}

class Quantidade extends StatelessWidget {
  const Quantidade({super.key});

  @override
  Widget build(BuildContext context) {
    final cesta = context.watch<Cesta>();
    return Text('${cesta.quantos} livros');
  }
}

class BotaoReservar extends StatelessWidget {
  const BotaoReservar({super.key});

  @override
  Widget build(BuildContext context) => FilledButton(
    onPressed: () => context.read<Cesta>().incluir('Iracema'),
    child: const Text('Reservar'),
  );
}
```

| Método | Lê | Refaz o widget quando | Onde usar |
| --- | --- | --- | --- |
| `watch` | Sim | Qualquer aviso | `build` |
| `select` | Um pedaço | O pedaço mudar | `build` |
| `read` | Sim | Nunca | Toques e outras funções |

Três toques no botão, e as montagens de cada um depois disso:

```text
watch: 3  select: 0  read: 0
Cestas criadas antes de alguém pedir: 0. Depois: 1
Fora da tela: A Cesta was used after being disposed.
```

O nome do dono não mudou, então o `select` ficou quieto. A cesta só nasceu quando alguém a pediu: a criação é **preguiçosa**, e `lazy: false` antecipa. No fim, tiramos tudo da tela, e o `provider` já tinha descartado a cesta.

Se preferir widgets a métodos, `Consumer` faz o papel do `watch`, e `Selector`, o do `select`.

## create ou .value

- **`create`**: o objeto **nasce** ali. Quem cria, descarta.
- **`.value`**: o objeto **já existe**, de alguém que cuida dele. O provider só o oferece.

Trocar um pelo outro dá dois defeitos conhecidos. `ChangeNotifierProvider.value(value: Cesta())` dentro de um `build` cria uma cesta nova a cada montagem. E `create: (_) => cestaQueJaExiste` descarta um objeto que outra tela ainda usa.

## Vários, e um que depende do outro

```dart varios.dart
import 'package:flutter/widgets.dart';
import 'package:provider/provider.dart';

import 'cesta.dart';

class Servidor {
  const Servidor(this.endereco);

  final String endereco;
}

class RepositorioDeLivros {
  const RepositorioDeLivros(this.servidor);

  final Servidor servidor;
}

Widget comDependencias(Widget aplicativo) => MultiProvider(
  providers: [
    Provider(create: (_) => const Servidor('https://sebinho.example')),
    Provider(create: (context) => RepositorioDeLivros(context.read())),
    ChangeNotifierProvider(create: (_) => Cesta()),
  ],
  child: aplicativo,
);
```

O `MultiProvider` só evita o aninhamento. A **ordem importa**: o repositório lê o servidor, que precisa estar antes. Se o objeto de cima **muda** durante o uso, como a pessoa logada, troque o `Provider` pelo `ProxyProvider`, que refaz o de baixo.

## O erro mais famoso

```text
Error: Could not find the correct Provider<Cesta> above this Builder Widget
```

A mensagem diz que não achou a cesta **acima** (*above*) daquele widget, e a pista está aí. O `provider` procura **para cima**, e o `context` usado era o do widget que **criou** o provider, não o de um filho. Três causas:

1. O `context` é o do próprio `build` que contém o provider. Separe o filho em outro widget, ou use um `Builder`.
2. O provider está dentro de uma tela, e quem lê está em **outra rota** ou em um diálogo. Suba-o acima do `MaterialApp`, ou repasse com `.value`.
3. O tipo não bate. Quem ofereceu `Cesta` não atende quem pede `CestaBase`: a busca é pelo **tipo exato**. Declare `ChangeNotifierProvider<CestaBase>`.

> [!sim] Read no build é pegadinha
>
> `context.read` dentro do `build` parece funcionar: o primeiro valor aparece. Depois, a tela congela nele. Dentro do `build`, `watch` ou `select`.

> [!nao] Provider e Riverpod
>
> São do mesmo autor. O Provider depende da árvore de widgets e do tipo do objeto. O [Riverpod](/conceitos/riverpod) nasceu para não depender de nenhum dos dois. O Provider continua recebendo versões: a 6.1.6 é de dezembro de 2026.
