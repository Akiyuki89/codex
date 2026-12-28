> [!definicao]
>
> Um **leitor de tela** fala em voz alta o que está na tela, para quem não enxerga. No Android, chama-se **TalkBack**; no iPhone, **VoiceOver**. Ele não olha a imagem. O Flutter entrega a ele uma segunda árvore, a **árvore semântica**, com o nome, o papel e o estado de cada peça. O widget **`Semantics`** é onde escrevemos nessa árvore.

> [!analogia] A amiga que descreve a exposição
>
> Duas amigas visitam uma exposição, e uma delas não enxerga. A que descreve não diz "um retângulo dourado, dentro outro retângulo". Diz: "é um retrato, a moça está rindo, e embaixo dá para **apertar para ouvir** a história". Fala na ordem que faz sentido, junta o que é uma coisa só e **pula a moldura**. Uma descrição ruim cansa mais do que silêncio.

```animacao
amiga-na-exposicao-fl
```

## Como a pessoa usa

Com o leitor ligado, o toque muda de sentido. Um dedo **passeia** pela tela, e o aparelho fala o que está embaixo. Um movimento para o lado pula para a **próxima** peça. Dois toques em qualquer lugar **acionam** a peça atual.

Para cada peça, o leitor junta três informações: o **nome** ("Vidas Secas"), o **papel** ("botão") e o **estado** ("marcado"). Se faltar o nome, ele diz só "botão". Botão de quê?

## Ouvir sem celular

O teste do Flutter percorre a mesma árvore. Este ajudante escreve o que há em cada parada:

```dart ouvir.dart
import 'dart:ui';

import 'package:flutter/semantics.dart';
import 'package:flutter_test/flutter_test.dart';

/// As paradas do leitor, na ordem: nome, papel e estado.
List<String> ouvir(WidgetTester tester) => [
  for (final no in tester.semantics.simulatedAccessibilityTraversal())
    _frase(no.getSemanticsData()),
];

String _frase(SemanticsData dados) {
  final marcas = dados.flagsCollection;
  return [
    if (dados.label.isNotEmpty) dados.label.replaceAll('\n', ', '),
    if (dados.value.isNotEmpty) dados.value,
    if (dados.tooltip.isNotEmpty) dados.tooltip,
    if (marcas.isButton) '[botão]',
    if (marcas.isHeader) '[título]',
    if (marcas.isImage) '[imagem]',
    if (marcas.isSlider) '[controle deslizante]',
    if (marcas.isToggled == Tristate.isTrue) '[ligado]',
    if (marcas.isToggled == Tristate.isFalse) '[desligado]',
  ].join(' ');
}
```

## O cartão que ninguém entende

Eis um cartão comum de livro. Na tela, está claro:

```dart cartao_antes.dart
import 'package:material_ui/material_ui.dart';

class CartaoAntes extends StatelessWidget {
  const CartaoAntes({super.key, required this.aoFavoritar});

  final VoidCallback aoFavoritar;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      const Icon(Icons.menu_book, semanticLabel: 'ícone de livro'),
      const Column(
        children: [Text('Vidas Secas'), Text('Graciliano Ramos'), Text('★★★★☆')],
      ),
      GestureDetector(
        onTap: aoFavoritar,
        child: const Icon(Icons.favorite_border),
      ),
    ],
  );
}
```

E é isto que o leitor recebe:

```text
1. Vidas Secas
2. Graciliano Ramos
3. ★★★★☆
4. ícone de livro
5. (nada)
```

Cinco paradas para um livro. O enfeite é anunciado, as estrelas viram símbolos soletrados e o coração, a única coisa que dá para tocar, é uma parada **vazia**. Em uma lista de cinquenta livros, são 250 paradas.

## O mesmo cartão, descrito

```dart cartao_depois.dart
import 'package:material_ui/material_ui.dart';

class CartaoDepois extends StatelessWidget {
  const CartaoDepois({
    super.key,
    required this.favorito,
    required this.aoFavoritar,
  });

  final bool favorito;
  final VoidCallback aoFavoritar;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      const Icon(Icons.menu_book), // sem nome: o leitor pula
      MergeSemantics(
        child: Column(
          children: [
            const Text('Vidas Secas'),
            const Text('Graciliano Ramos'),
            Semantics(
              label: 'Nota 4 de 5',
              excludeSemantics: true, // cala as estrelas
              child: const Text('★★★★☆'),
            ),
          ],
        ),
      ),
      IconButton(
        tooltip: 'Favoritar Vidas Secas',
        isSelected: favorito,
        icon: const Icon(Icons.favorite_border),
        selectedIcon: const Icon(Icons.favorite),
        onPressed: aoFavoritar,
      ),
    ],
  );
}
```

```text
1. Vidas Secas, Graciliano Ramos, Nota 4 de 5
2. Favoritar Vidas Secas [botão]
```

Duas paradas: o livro e a ação. O que cada peça fez:

| Peça | Para quê |
| --- | --- |
| **`MergeSemantics`** | Junta os filhos em uma parada só |
| **`Semantics(label: …)`** | Dá um nome a quem não tem, ou troca por um melhor |
| **`excludeSemantics: true`** | Ignora o que os filhos diriam |
| **`ExcludeSemantics`** | Cala uma parte inteira: enfeites, fundos |
| **`tooltip`** no `IconButton` | Dá nome ao botão, e ainda ajuda quem usa o mouse |

O `IconButton` trouxe o papel de botão e a área de toque de brinde. **Prefira sempre o widget pronto** ao `GestureDetector`.

## A peça que você desenhou

Um [`CustomPainter`](/conceitos/custompainter-no-flutter) ou um controle próprio não diz nada sozinho. Precisa de nome, valor e **ações**. Este seletor de nota se comporta, para o leitor, como um controle de volume: a pessoa desliza para cima ou para baixo e ouve o novo valor.

```dart nota.dart
import 'package:material_ui/material_ui.dart';

class SeletorDeNota extends StatelessWidget {
  const SeletorDeNota({super.key, required this.nota, required this.aoMudar});

  final int nota;
  final ValueChanged<int> aoMudar;

  @override
  Widget build(BuildContext context) {
    final maior = nota < 5 ? nota + 1 : null;
    final menor = nota > 1 ? nota - 1 : null;
    return Semantics(
      slider: true,
      label: 'Sua nota',
      value: '$nota de 5',
      increasedValue: maior == null ? null : '$maior de 5',
      decreasedValue: menor == null ? null : '$menor de 5',
      onIncrease: maior == null ? null : () => aoMudar(maior),
      onDecrease: menor == null ? null : () => aoMudar(menor),
      excludeSemantics: true, // os cinco botões viram um controle só
      child: Row(
        children: [
          for (var i = 1; i <= 5; i++)
            IconButton(
              icon: Icon(i <= nota ? Icons.star : Icons.star_border),
              onPressed: () => aoMudar(i),
            ),
        ],
      ),
    );
  }
}
```

O teste usa o controle como o leitor usaria:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'nota.dart';
import 'ouvir.dart';

void main() {
  testWidgets('dá nota sem enxergar as estrelas', (tester) async {
    final leitor = tester.ensureSemantics();
    var nota = 3;
    await tester.pumpWidget(
      MaterialApp(
        home: Material(
          child: StatefulBuilder(
            builder: (context, mudar) => SeletorDeNota(
              nota: nota,
              aoMudar: (n) => mudar(() => nota = n),
            ),
          ),
        ),
      ),
    );
    print(ouvir(tester));
    tester.semantics.increase(find.semantics.byLabel('Sua nota'));
    await tester.pump();
    print(ouvir(tester));
    leitor.dispose();
  });
}
```

```text
[Sua nota 3 de 5 [controle deslizante]]
[Sua nota 4 de 5 [controle deslizante]]
```

## Avisar que algo mudou

"Livro reservado" aparece no rodapé. Quem enxerga nota. Quem ouve está em outro ponto da tela e perde. Uma **região viva** é lida assim que muda:

```dart
import 'package:material_ui/material_ui.dart';

Widget situacaoDaReserva(String texto) =>
    Semantics(liveRegion: true, child: Text(texto));
```

O `SnackBar` já faz isso. Use para poucas mensagens curtas: um contador que muda a cada segundo dentro de uma região viva impede a pessoa de ouvir o resto.

> [!nao] Forçar uma fala
>
> A `SemanticsService.announce` aparece em muito código antigo. Ela está obsoleta, e o próprio Android desaconselha esse tipo de aviso, que corta o que o leitor estava dizendo. Prefira a região viva.

## A ordem e os títulos

A leitura segue a posição: de cima para baixo e, em cada linha, no sentido do texto. Quando um `Stack` embaralha, dê a ordem com `Semantics(sortKey: OrdinalSortKey(1))`. Precisou disso em muitos lugares? O layout é que merece conserto.

Marque os títulos de seção com `Semantics(header: true)`. O leitor permite pular **de título em título**, como quem folheia. O título da `AppBar` já vem marcado.

## Conferir sempre

O Flutter tem regras prontas para o teste automático:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'cartao_depois.dart';

void main() {
  testWidgets('o cartão segue as regras', (tester) async {
    final leitor = tester.ensureSemantics();
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(body: CartaoDepois(favorito: true, aoFavoritar: () {})),
      ),
    );
    await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
    await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
    await expectLater(tester, meetsGuideline(iOSTapTargetGuideline));
    await expectLater(tester, meetsGuideline(textContrastGuideline));
    leitor.dispose();
    print('passou nas quatro');
  });
}
```

```text
passou nas quatro
```

São quatro perguntas: tudo o que se toca tem **nome**? Tem pelo menos 48 por 48 no Android? E 44 por 44 no iPhone? O texto tem **contraste**? O cartão antigo reprovaria na primeira.

O teste pega o que falta. Ele não sabe se a frase **faz sentido**. Para isso:

1. Ligue o TalkBack ou o VoiceOver nas configurações de acessibilidade do aparelho.
2. Escolha uma tarefa inteira: achar um livro e reservar.
3. Faça de **olhos fechados**.
4. Anote onde você se perdeu. É ali que a pessoa desiste.

Na web, a árvore só é criada quando a pessoa aperta um botão invisível, "Enable accessibility". Para ligar sempre, chame `SemanticsBinding.instance.ensureSemantics()` logo depois do `runApp`.

> [!atencao] Escreva como quem fala
>
> "Favoritar Vidas Secas" é melhor que "Botão de coração". Não ponha a palavra "botão" no nome, porque o leitor já diz. E não descreva a cor nem o desenho: diga **o que acontece** ao tocar.
