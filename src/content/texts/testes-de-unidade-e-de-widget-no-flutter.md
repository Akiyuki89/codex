> [!definicao]
>
> Um **teste de unidade** exercita uma função ou classe, sem tela. Um **teste de widget** monta um pedaço da tela **na memória**, toca nele e confere o que mudou. Os dois rodam no seu computador, com o comando `flutter test`, e não precisam de celular.

> [!analogia] A lâmpada na bancada e no lustre
>
> O eletricista testa a lâmpada **na bancada**: dois fios, acendeu, está boa. Depois a rosqueia **no lustre** e aperta o interruptor. São perguntas diferentes. A bancada diz se a lâmpada funciona. O lustre diz se ela funciona **ali**, com aquele soquete e aquele botão. E nenhum dos dois testes precisou da casa inteira ligada.

```animacao
bancada-e-lustre-fl
```

## Um teste por dentro

Os arquivos ficam na pasta `test/` e terminam em `_test.dart`. Sem esse final, o comando não os vê.

```dart multa.dart
/// 50 centavos por dia, com teto de 10 reais. Devolve centavos.
int multa(int diasDeAtraso) {
  if (diasDeAtraso < 0) throw ArgumentError.value(diasDeAtraso, 'diasDeAtraso');
  return (diasDeAtraso * 50).clamp(0, 1000);
}
```

```dart test/multa_test.dart
import 'package:flutter_test/flutter_test.dart';

import 'multa.dart';

void main() {
  group('multa', () {
    test('cobra 50 centavos por dia', () {
      const dias = 3; // prepare
      final valor = multa(dias); // aja
      expect(valor, 150); // confira
    });

    test('para no teto de 10 reais', () => expect(multa(400), 1000));

    test('recusa número negativo', () {
      expect(() => multa(-1), throwsArgumentError);
    });
  });
}
```

- **`test`** é uma pergunta com nome. Escreva o nome como uma frase sobre o comportamento.
- **`group`** junta perguntas sobre a mesma coisa.
- **`expect`** recebe o que veio e o que se esperava, nessa ordem.
- Para conferir um **erro**, passe a função sem chamá-la: `() => multa(-1)`. Chamada direto, ela estoura antes de o `expect` começar.

Quando falha, a mensagem mostra os dois lados. Um exemplo com o teto errado de propósito:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'multa.dart';

void main() {
  test('como é uma falha', () {
    try {
      expect(multa(400), 2000, reason: 'o teto mudou?');
    } on TestFailure catch (falha) {
      print(falha.message);
    }
  });
}
```

```text
Expected: <2000>
  Actual: <1000>
o teto mudou?
```

### Os comparadores que mais servem

| Escreva | Confere |
| --- | --- |
| `expect(x, 3)` | igualdade |
| `closeTo(0.3, 0.001)` | número com casas decimais, com folga |
| `contains('ira')` | texto ou lista que contém |
| `isEmpty`, `isNull`, `isTrue` | o que o nome diz |
| `isA<Achou>()` | o tipo |
| `isA<Livro>().having((l) => l.ano, 'ano', 1865)` | o tipo e um campo dele |
| `throwsA(isA<SemRede>())` | que lança |
| `unorderedEquals([1, 2])` | a mesma lista, em qualquer ordem |

Comparar dois objetos seus exige que eles tenham [igualdade](/conceitos/igualdade-e-hashcode-em-dart). Sem ela, dois livros idênticos são diferentes para o `expect`.

## O lustre: um teste de widget

```dart campo_de_busca.dart
import 'dart:async';

import 'package:material_ui/material_ui.dart';

class CampoDeBusca extends StatefulWidget {
  const CampoDeBusca({super.key, required this.procurar});

  final Future<List<String>> Function(String texto) procurar;

  @override
  State<CampoDeBusca> createState() => _CampoDeBuscaState();
}

class _CampoDeBuscaState extends State<CampoDeBusca> {
  Timer? _espera;
  List<String>? _achados;
  bool _buscando = false;

  @override
  void dispose() {
    _espera?.cancel();
    super.dispose();
  }

  void _digitou(String texto) {
    _espera?.cancel();
    _espera = Timer(const Duration(milliseconds: 300), () async {
      setState(() => _buscando = true);
      final achados = await widget.procurar(texto);
      if (!mounted) return;
      setState(() {
        _buscando = false;
        _achados = achados;
      });
    });
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      TextField(
        decoration: const InputDecoration(labelText: 'Título ou autor'),
        onChanged: _digitou,
      ),
      if (_buscando) const CircularProgressIndicator(),
      if (_achados case final achados? when achados.isEmpty)
        const Text('Nada encontrado'),
      for (final titulo in _achados ?? const <String>[])
        ListTile(title: Text(titulo)),
    ],
  );
}
```

```dart test/campo_de_busca_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'campo_de_busca.dart';

void main() {
  testWidgets('espera parar de digitar e mostra os achados', (tester) async {
    final pedidos = <String>[];
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CampoDeBusca(
            procurar: (texto) async {
              pedidos.add(texto);
              await Future<void>.delayed(const Duration(milliseconds: 500));
              return ['Iracema'];
            },
          ),
        ),
      ),
    );
    void foto(String quando) => print(
      '${quando.padRight(22)} pedidos $pedidos, '
      'rodinha ${find.byType(CircularProgressIndicator).evaluate().length}, '
      'linhas ${find.byType(ListTile).evaluate().length}',
    );

    await tester.enterText(find.byType(TextField), 'ira');
    foto('digitou');
    await tester.pump(const Duration(milliseconds: 300));
    foto('300 ms depois');
    await tester.pump(const Duration(milliseconds: 500));
    foto('mais 500 ms');

    expect(find.text('Iracema'), findsOneWidget);
  });
}
```

```text
digitou                pedidos [], rodinha 0, linhas 0
300 ms depois          pedidos [ira], rodinha 1, linhas 0
mais 500 ms            pedidos [ira], rodinha 0, linhas 1
```

O teste passou por oitocentos milissegundos e terminou num instante. O tempo ali é **de mentira**: só anda quando você chama `pump`. É o que permite ver a tela **no meio** da espera.

## pump, pumpAndSettle e companhia

| Chamada | O que faz | Quando |
| --- | --- | --- |
| `pumpWidget(w)` | monta a tela | uma vez, no começo |
| `pump()` | desenha um quadro | depois de um toque ou `setState` |
| `pump(300 ms)` | avança o relógio e desenha | esperas, animações pela metade |
| `pumpAndSettle()` | desenha até nada mais se mexer | troca de tela, diálogo abrindo |

O engano mais comum de quem começa: tocar no botão, conferir logo em seguida e achar que o botão não funciona. Falta o `pump`. Sem ele, a tela continua a de antes.

O segundo engano é usar `pumpAndSettle` em tudo. Uma rodinha de espera **nunca** para de girar:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('a rodinha não acaba', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(home: Center(child: CircularProgressIndicator())),
    );
    try {
      await tester.pumpAndSettle();
    } catch (erro) {
      print(erro);
    }
  });
}
```

```text
pumpAndSettle timed out
```

A saída é `pump` com um tempo. Você diz quanto esperar, em vez de esperar que tudo acabe.

## Achar as coisas

Um **finder** descreve o que procurar. Prefira o que a pessoa perceberia:

| Ordem | Finder | Por quê |
| --- | --- | --- |
| 1 | `find.text('Renovar')` | é o que se lê |
| 2 | `find.byTooltip('Favoritar')` | botões só com ícone |
| 3 | `find.bySemanticsLabel('Capa de Iracema')` | é o que o [leitor de tela](/conceitos/semantics-e-leitores-de-tela-no-flutter) diz |
| 4 | `find.widgetWithText(ListTile, 'Iracema')` | quando o texto se repete |
| 5 | `find.byType(TextField)` | quando só há um |
| 6 | `find.byKey(const Key('x'))` | quando nada acima serve |

Se o item está mais embaixo na lista, ele **não existe** ainda, porque a lista só monta o que aparece. Role até ele: `tester.scrollUntilVisible(find.text('Item 80'), 200)`.

E as quantidades: `findsOneWidget`, `findsNothing`, `findsNWidgets(3)`, `findsAtLeast(1)`.

## Uma moldura para todos

Quase toda peça precisa de `MaterialApp`, tema e tradução em volta. Escreva isso uma vez:

```dart test/apoio.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

extension Montar on WidgetTester {
  Future<void> montar(Widget peca, {Size tela = const Size(400, 800)}) async {
    view.devicePixelRatio = 1;
    view.physicalSize = tela;
    addTearDown(view.reset); // desfaz, mesmo se o teste falhar
    await pumpWidget(MaterialApp(home: Scaffold(body: peca)));
  }
}
```

O tamanho de fábrica dos testes é **800 por 600**, deitado. Não é nenhum celular. Defeitos de tela estreita só aparecem se você pedir a tela estreita. Há mais sobre isso em [vários aparelhos](/conceitos/testes-em-varios-aparelhos-no-flutter).

O **`addTearDown`** é o melhor lugar para desfazer. Ele fica ao lado do que foi feito e roda sempre. O `setUp` e o `tearDown` servem para o que **todos** os testes do arquivo repetem.

## Rodar

```bash
flutter test                              # tudo
flutter test test/multa_test.dart         # um arquivo
flutter test --plain-name "teto"          # os que têm isso no nome
flutter test --fail-fast                  # para no primeiro defeito
```

## Erros que todo mundo comete

- **Um teste depende do outro.** Rode com `--test-randomize-ordering-seed=random`. Se algum falhar, há estado sobrando entre eles.
- **Texto quebrado em letras largas.** Os testes usam uma fonte em que toda letra é um quadrado. Um texto pode estourar no teste e caber no celular.
- **A rede não responde.** Em teste de widget, todo pedido de rede devolve **400**. É de propósito. Entregue um [cliente de mentira](/conceitos/fakes-ou-mocks-no-flutter).
- **Esperar um Future de verdade.** Arquivo e rede reais travam, porque o relógio é falso. Coloque-os dentro de `tester.runAsync`.
- **Conferir demais.** Um teste com quinze `expect` para no primeiro e esconde os outros. Faça mais testes, com nomes.

> [!sim] Quando usar
>
> Unidade para toda regra e todo cálculo. Widget para telas com estados diferentes, formulários e peças reutilizadas.

> [!nao] Quando não usar
>
> Para conferir cor e alinhamento, use golden. Para câmera, permissão e troca de aplicativo, só no aparelho.

> [!atencao] Resumindo
>
> Na bancada, a lâmpada sozinha. No lustre, a lâmpada com o interruptor. Nos dois, prepare, aja e confira, e lembre que a tela só anda quando você manda.
