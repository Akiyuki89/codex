> [!definicao]
>
> O **carregamento adiado** separa o aplicativo em uma parte que chega primeiro e outras que são baixadas **quando alguém precisa delas**. Serve para telas pesadas que pouca gente abre. Em Dart, tudo começa com duas palavras no `import`: `deferred as`.

> [!analogia] A enciclopédia em fascículos
>
> Antigamente, a banca vendia enciclopédias **em fascículos**. Você levava o primeiro volume por poucos reais, sem carregar os trinta para casa. Quem se interessava por plantas buscava o fascículo das plantas. Só havia um cuidado: na hora do trabalho da escola, o fascículo podia **não estar em casa**. Era preciso ir até a banca, e ela podia estar fechada.

```animacao
fasciculo-na-banca-fl
```

## Quem deve ficar de fora

No Sebinho, a bibliotecária abre uma tela de relatório, com gráficos. Os leitores nunca a veem. Mesmo assim, o código dela e do pacote de gráficos vai para todos. É a candidata perfeita:

- é **pesada**;
- é usada por **poucos**;
- dá para **esperar** um segundo quando se entra nela.

Uma tela que todo mundo abre logo depois não serve: seriam dois downloads no lugar de um.

## O import adiado

A tela mora em um arquivo próprio, sem nada de especial:

```dart relatorio.dart
import 'package:flutter/widgets.dart';

class TelaDeRelatorio extends StatelessWidget {
  const TelaDeRelatorio({super.key});

  @override
  Widget build(BuildContext context) => const Text('412 empréstimos no mês');
}
```

Quem usa é que muda. O `loadLibrary` é uma função que o Dart cria sozinho para todo import adiado. Ela devolve um `Future`, porque pode haver um download no caminho:

```dart porta_do_relatorio.dart
import 'package:material_ui/material_ui.dart';

import 'relatorio.dart' deferred as relatorio;

Future<void> baixarRelatorio() => relatorio.loadLibrary();

class PortaDoRelatorio extends StatefulWidget {
  const PortaDoRelatorio({super.key, this.buscar = baixarRelatorio});

  final Future<void> Function() buscar;

  @override
  State<PortaDoRelatorio> createState() => _PortaDoRelatorioState();
}

class _PortaDoRelatorioState extends State<PortaDoRelatorio> {
  late Future<void> _busca = widget.buscar();

  void _tentarDeNovo() {
    setState(() {
      _busca = widget.buscar();
    });
  }

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _busca,
    builder: (context, foto) {
      if (foto.connectionState != ConnectionState.done) {
        return const Center(child: CircularProgressIndicator());
      }
      if (foto.hasError) {
        return Column(
          children: [
            const Text('Não deu para baixar esta parte.'),
            TextButton(
              onPressed: _tentarDeNovo,
              child: const Text('Tentar de novo'),
            ),
          ],
        );
      }
      return relatorio.TelaDeRelatorio(); // sem const
    },
  );
}
```

Quatro detalhes desse código:

- A busca fica guardada em um **campo**. Criada dentro do `build`, ela recomeçaria a cada reconstrução.
- O **erro** tem tela própria. É aqui que a banca está fechada: sem internet, a parte não chega.
- O `setState` está com chaves de propósito. Com a seta, `setState(() => _busca = widget.buscar())` devolveria o `Future`, e o Flutter acusa erro: ele não espera por futuros ali dentro.
- Nada de `const` antes de `relatorio.TelaDeRelatorio()`. Uma constante precisa existir na hora de compilar, e essa classe ainda não chegou.

O teste troca a busca por uma que falha na primeira vez:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'porta_do_relatorio.dart';

void main() {
  testWidgets('falha, tenta de novo e mostra', (tester) async {
    var tentativas = 0;
    Future<void> buscar() async {
      tentativas++;
      if (tentativas == 1) throw Exception('sem internet');
      await baixarRelatorio();
    }

    await tester.pumpWidget(
      MaterialApp(home: Material(child: PortaDoRelatorio(buscar: buscar))),
    );
    await tester.pumpAndSettle();
    expect(find.text('Não deu para baixar esta parte.'), findsOneWidget);

    await tester.tap(find.text('Tentar de novo'));
    await tester.pumpAndSettle();
    expect(find.text('412 empréstimos no mês'), findsOneWidget);
    print('mostrou na tentativa $tentativas');
  });
}
```

```text
mostrou na tentativa 2
```

Cada arquivo com `deferred as` precisa chamar o **seu** `loadLibrary`, mesmo que outro já tenha baixado a parte. Nesse caso, a resposta vem na hora. Usar a parte sem chamá-lo é um erro, que só aparece com o programa rodando:

```text
Deferred library relatorio was not loaded.
```

## Na web: funciona sem configurar nada

Compilamos uma versão pequena do Sebinho para a web, com a tela de relatório usando o pacote `fl_chart`. O `flutter build web --release` separou a parte sozinho:

| Arquivo | Tamanho | Quando é baixado |
| --- | --- | --- |
| `main.dart.js` | 2.176 KB | Ao abrir a página |
| `main.dart.js_1.part.js` | 62 KB | Quando alguém entra no relatório |

O segundo arquivo parece pequeno, e é um retrato honesto. O grosso do primeiro é o próprio Flutter, que as duas partes usam. **Só sai da frente o que é exclusivo da tela adiada**. Uma parte usada também por outra tela volta para o arquivo principal.

Por isso, meça antes de espalhar `deferred` pelo projeto. O ganho grande vem de poucas telas com pacotes pesados que são só delas.

> [!sim] Página aberta durante a publicação
>
> Quem estava com a página antiga aberta pede um arquivo que a versão nova pode ter apagado. O `loadLibrary` falha. A tela de erro com "Tentar de novo" ajuda pouco nesse caso: ofereça também recarregar a página.

## No Android: módulos do Google Play

No Android, o mesmo `deferred as` pode virar um **módulo de recurso**: um pedaço do aplicativo que a loja entrega depois. O caminho é bem mais longo:

1. Publicar como **AAB**, o formato em que o Google Play monta o pacote de cada aparelho.
2. Acrescentar a biblioteca de entrega de módulos do Google Play ao projeto Android.
3. Usar a `FlutterPlayStoreSplitApplication` como classe do aplicativo, no `AndroidManifest.xml`.
4. Declarar os componentes no `pubspec.yaml`:

```yaml pubspec.yaml
flutter:
  deferred-components:
    - name: relatorio
      libraries:
        - package:sebinho/relatorio.dart
      assets:
        - assets/relatorio/mapa.png
```

5. Rodar `flutter build appbundle` e seguir o que ele pedir. Um validador confere os módulos e gera os arquivos que faltam.

Além de código, a parte pode levar **figuras e sons**, o que costuma pesar mais que Dart. Para baixar só os recursos, existe a classe `DeferredComponent`.

Antes de entrar nessa, conheça os limites:

- O aplicativo inteiro é enviado à loja a cada versão. Não dá para trocar só um módulo.
- Em debug, tudo é um import comum. A divisão só existe em profile e release.
- Sem o Google Play, a entrega não vem pronta: é preciso escrever a sua.

> [!nao] Confira a biblioteca do Google
>
> A página do Flutter ainda manda usar o pacote `com.google.android.play:core:1.8.0`. O Google dividiu essa biblioteca em várias e pede a troca pelas novas. A dos módulos chama-se `feature-delivery`. Antes de publicar, veja qual versão o seu projeto aceita.

## No iPhone

Não há entrega de código por partes: o `deferred as` compila e funciona, mas o código **já está no pacote**. O download não diminui. Para arquivos grandes, como vídeos e áudios, baixe do seu servidor quando a pessoa pedir.

> [!atencao] Qual é o ganho no seu caso
>
> Na web, quase sempre vale para telas pesadas e raras. No Android, comece pelo mais barato, o [tamanho do aplicativo](/conceitos/tamanho-do-aplicativo-no-flutter). Os módulos ficam para quando ainda sobrar uma parte grande que poucos usam.
