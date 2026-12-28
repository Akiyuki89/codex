> [!definicao]
>
> Um **golden test** compara o desenho de um widget com uma **imagem aprovada**, o *golden file*. Se algo mudou na aparência, mesmo sem ninguém notar, o teste falha e mostra onde.

> [!analogia] O jogo dos sete erros
>
> A revista traz duas figuras quase iguais. De relance, são a mesma. Com calma, falta um botão na camisa e o gato perdeu um bigode. O computador joga esse jogo em um instante e **nunca** deixa passar um bigode. O que ele não sabe é se a mudança foi **erro** ou foi o desenhista que quis o gato assim.

```animacao
sete-erros-fl
```

## Escrever

```dart etiqueta.dart
import 'package:material_ui/material_ui.dart';

class Etiqueta extends StatelessWidget {
  const Etiqueta({super.key, required this.situacao, this.canto = 12});

  final String situacao;
  final double canto;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    final atrasado = situacao == 'Atrasado';
    return DecoratedBox(
      decoration: BoxDecoration(
        color: atrasado ? cores.errorContainer : cores.secondaryContainer,
        borderRadius: BorderRadius.circular(canto),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        child: Text(situacao),
      ),
    );
  }
}
```

```dart test/etiqueta_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'etiqueta.dart';

void main() {
  testWidgets('etiqueta atrasada', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Center(
          // A foto é do RepaintBoundary mais próximo: só a peça.
          child: RepaintBoundary(child: Etiqueta(situacao: 'Atrasado')),
        ),
      ),
    );
    await expectLater(
      find.byType(Etiqueta),
      matchesGoldenFile('goldens/etiqueta_atrasado.png'),
    );
  });
}
```

O **`RepaintBoundary`** recorta a foto. Sem ele, a imagem seria a tela inteira, e qualquer mudança em volta quebraria o teste.

## Tirar a primeira foto

Na primeira vez, o teste falha, porque não há com o que comparar. Peça a foto:

```bash
flutter test --update-goldens test/etiqueta_test.dart
```

Agora **abra a imagem e olhe**. É a única hora em que alguém confere se ela está certa. Depois, ela vai para o Git junto com o código.

## Quando algo muda

Trocamos o canto da etiqueta de 12 para 10. A olho nu, ninguém percebe. O teste, sim:

```text flutter test
Golden "goldens/etiqueta_atrasado.png": Pixel test failed, 0.45%, 110px diff detected.
```

E ele deixa quatro figuras na pasta `failures/`, ao lado do teste:

| Arquivo | O que mostra |
| --- | --- |
| `..._masterImage.png` | a aprovada |
| `..._testImage.png` | a de agora |
| `..._isolatedDiff.png` | só os pontos que mudaram |
| `..._maskedDiff.png` | os pontos marcados por cima do desenho |

Ponha `failures/` no `.gitignore`.

Quanto cada mudança pesa? O programa abaixo fotografa a etiqueta algumas vezes e compara com a original, usando o mesmo comparador do Flutter:

```dart
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'etiqueta.dart';

void main() {
  testWidgets('quanto muda', (tester) async {
    Future<Uint8List> foto(Etiqueta peca) async {
      await tester.pumpWidget(
        MaterialApp(home: Center(child: RepaintBoundary(child: peca))),
      );
      final limite = tester.renderObject<RenderRepaintBoundary>(
        find.ancestor(
          of: find.byType(Etiqueta),
          matching: find.byType(RepaintBoundary),
        ).first,
      );
      final bytes = await tester.runAsync(() async {
        final imagem = await limite.toImage(pixelRatio: 3);
        return imagem.toByteData(format: ui.ImageByteFormat.png);
      });
      return bytes!.buffer.asUint8List();
    }

    final aprovada = await foto(const Etiqueta(situacao: 'Atrasado'));
    for (final (nome, peca) in [
      ('igual', const Etiqueta(situacao: 'Atrasado')),
      ('canto 11', const Etiqueta(situacao: 'Atrasado', canto: 11)),
      ('canto 0', const Etiqueta(situacao: 'Atrasado', canto: 0)),
      ('outra cor', const Etiqueta(situacao: 'Separado')),
      ('mais uma letra', const Etiqueta(situacao: 'Atrasados')),
    ]) {
      final nova = await foto(peca);
      final r = (await tester.runAsync(
        () => GoldenFileComparator.compareLists(nova, aprovada),
      ))!;
      print(
        '${nome.padRight(15)} ${r.passed ? 'passou' : 'falhou'}  '
        '${(r.diffPercent * 100).toStringAsFixed(2)}%',
      );
    }
  });
}
```

```text
igual           passou  0.00%
canto 11        falhou  0.19%
canto 0         falhou  0.58%
outra cor       falhou  97.41%
mais uma letra  falhou  100.00%
```

Repare na última linha. Com o tamanho diferente, a comparação nem começa: conta como cem por cento.

## Por que falha na máquina do colega

O texto é desenhado com ajuda do sistema. Um **a** no Mac e um **a** no Linux diferem em alguns pontos nas bordas. A documentação do Flutter avisa: a foto feita em um sistema tende a não bater em outro, e nem entre versões do Flutter.

Três defesas, do mais simples ao mais completo:

1. **Letras em quadrados.** É o que já acontece. O teste usa uma fonte em que toda letra é um bloco. Fica feio e é igual em todo lugar. Serve para cor, tamanho e alinhamento.
2. **Um lugar só tira fotos.** O [CI](/conceitos/cobertura-e-testes-no-ci-no-flutter) roda os goldens, sempre no mesmo sistema e na mesma versão do Flutter. Em casa, cada um roda os outros testes.
3. **Duas famílias de fotos.** O pacote **`alchemist`** gera uma versão legível, para você olhar, e outra em blocos, para o CI comparar.

Marque os goldens com uma etiqueta, e fica simples pular ou escolher:

```dart
@Tags(['golden'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'etiqueta.dart';

void main() {
  for (final claro in [true, false]) {
    final tema = claro ? 'claro' : 'escuro';
    testWidgets('etiqueta no $tema', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: claro ? ThemeData.light() : ThemeData.dark(),
          home: const Center(
            child: RepaintBoundary(child: Etiqueta(situacao: 'Atrasado')),
          ),
        ),
      );
      await expectLater(
        find.byType(Etiqueta),
        matchesGoldenFile('goldens/etiqueta_atrasado_$tema.png'),
      );
    });
  }
}
```

```bash
flutter test --exclude-tags golden   # em casa
flutter test --tags golden           # no CI
```

### Com as letras de verdade

Para uma foto legível, carregue a fonte do aplicativo antes. O arquivo `test/flutter_test_config.dart` é especial: o Flutter o roda em volta de todos os testes da pasta.

```dart test/flutter_test_config.dart
import 'dart:async';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

Future<void> testExecutable(FutureOr<void> Function() testes) async {
  TestWidgetsFlutterBinding.ensureInitialized();
  final fonte = FontLoader('Literata')
    ..addFont(rootBundle.load('assets/fontes/Literata-Regular.ttf'));
  await fonte.load();
  await testes();
}
```

## O que fotografar

| Vale | Não vale |
| --- | --- |
| peças da [biblioteca de componentes](/conceitos/uma-biblioteca-de-componentes-no-flutter) | telas inteiras cheias de dados |
| os estados: vazio, erro, carregando | o que muda todo dia |
| claro e escuro, fonte grande | animação no meio |
| desenho próprio, com `CustomPainter` | figura vinda da internet |

Uma tela inteira mistura vinte peças. Muda o botão, e quarenta fotos falham juntas. Aí alguém roda `--update-goldens` sem olhar, e o teste deixou de valer. **Fotografe peças pequenas.**

A foto congela a hora e os dados. Passe uma data fixa e textos fixos, ou ela quebra amanhã sem ninguém ter mexido.

### Quando a foto muda de propósito

**Trocar uma foto aprovada**

```fluxo
O teste falha, e você abre a figura da diferença.
Foi sem querer? Conserte o código.
Foi de propósito? Gere a foto nova.
Mostre a foto antes e depois na revisão do código.
Outra pessoa aprova, olhando a imagem.
```

Atualizar o Flutter costuma mudar várias fotos de uma vez, por diferenças de borda. Faça em uma mudança só para isso, sem nada mais junto.

> [!sim] Quando usar
>
> Componentes que muitas telas usam, desenhos próprios, tema claro e escuro, e o que já quebrou no visual sem ninguém ver.

> [!nao] Quando não usar
>
> Em telas que ainda mudam toda semana, ou se ninguém vai olhar a imagem na revisão. Sem olho humano, só confirma o que saiu.

> [!atencao] Resumindo
>
> O computador acha os sete erros num instante. Saber se é erro ou escolha é com você, e por isso a foto é pequena, tirada sempre no mesmo lugar e aprovada por alguém.
