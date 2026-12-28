> [!definicao]
>
> O sistema do celular deixa a pessoa escolher o **tamanho da letra**, e o Flutter multiplica cada texto por essa escolha. **Contraste** é a diferença de brilho entre a letra e o fundo. Vai de 1 para 1, invisível, a 21 para 1, preto no branco. Os dois decidem se a tela pode ser lida por quem tem visão cansada, baixa visão, ou está debaixo do sol.

> [!analogia] O cardápio à luz de velas
>
> Restaurante chique, meia-luz, cardápio com letra **miúda e cinza** em papel bege. Uma mesa inteira de pessoas com boa visão ergue o celular para iluminar. O dono manda fazer uma versão com letra grande. Só que mantém as **caixinhas** do mesmo tamanho, e os nomes dos pratos aparecem cortados: "Filé ao molho de". A letra cresceu, e a página não cresceu com ela.

```animacao
cardapio-a-luz-de-velas-fl
```

## O que acontece quando a letra cresce

Um cartão desenhado em um celular com a letra normal, com altura fixa:

```dart cartoes.dart
import 'package:material_ui/material_ui.dart';

class CartaoRigido extends StatelessWidget {
  const CartaoRigido({super.key});

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 72, // cabe hoje
    child: Row(
      children: [
        const Column(
          children: [
            Text('Vidas Secas', style: TextStyle(fontSize: 18)),
            Text('Devolver até sexta', style: TextStyle(fontSize: 14)),
          ],
        ),
        const Spacer(),
        FilledButton(onPressed: () {}, child: const Text('Renovar')),
      ],
    ),
  );
}

class CartaoQueCresce extends StatelessWidget {
  const CartaoQueCresce({super.key});

  @override
  Widget build(BuildContext context) => ConstrainedBox(
    constraints: const BoxConstraints(minHeight: 72),
    child: Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: 12,
      runSpacing: 8,
      children: [
        const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Vidas Secas', style: TextStyle(fontSize: 18)),
            Text('Devolver até sexta', style: TextStyle(fontSize: 14)),
          ],
        ),
        FilledButton(onPressed: () {}, child: const Text('Renovar')),
      ],
    ),
  );
}
```

Duas trocas: a **altura mínima** no lugar da fixa, e o **`Wrap`** no lugar da `Row`. O `Wrap` põe o botão na linha de baixo quando falta largura.

Montamos os dois em uma tela de 320 de largura, a de um celular pequeno, com três tamanhos de letra:

```text
rígido, letra x1.0: altura 72, inteiro
rígido, letra x1.5: altura 72, inteiro
rígido, letra x2.0: altura 72, estourou 2 vezes
que cresce, letra x1.0: altura 72, inteiro
que cresce, letra x1.5: altura 72, inteiro
que cresce, letra x2.0: altura 147, inteiro
```

A medida foi feita com a Roboto, a fonte do Android. O rígido corta, e o outro cresce.

No celular da loja, a faixa amarela de estouro **não aparece**. O texto some, e ninguém reclama com você. Só desinstala.

## Trocas que resolvem quase tudo

| No lugar de | Use |
| --- | --- |
| `SizedBox(height: 72)` com texto dentro | `ConstrainedBox` com `minHeight`, ou só `padding` |
| `Row` com texto e botão | `Wrap`, ou `Expanded` em volta do texto |
| Tela sem rolagem "porque cabe" | `SingleChildScrollView` |
| `maxLines: 1` no título | Duas ou três linhas |
| `itemExtent: 72` na lista | `prototypeItem`, que mede um item de verdade |

E ícones ao lado de texto? O `Icon` não cresce com a letra. Para acompanhar:

```dart
import 'package:material_ui/material_ui.dart';

Widget iconeQueAcompanha(BuildContext context) => Icon(
  Icons.event,
  size: MediaQuery.textScalerOf(context).scale(20),
);
```

## A escala não é uma multiplicação

O Android aumenta mais as letras pequenas e menos as grandes: um título já enorme não precisa dobrar. Por isso, `textScaleFactor`, um número só, foi trocado pelo **`TextScaler`**, que recebe um tamanho e devolve outro. Não calcule `fontSize * fator`: chame `scale(fontSize)`.

## Posso limitar?

Travar tudo em 1 é a saída mais procurada na internet, e a pior. A pessoa **pediu** letra grande porque sem ela não lê.

Limitar **uma peça** que não tem para onde crescer é aceitável, com um teto generoso:

```dart
import 'package:material_ui/material_ui.dart';

/// A contagem dentro da bolinha vermelha do sino.
Widget contagemDoSino(int avisos) => MediaQuery.withClampedTextScaling(
  maxScaleFactor: 1.5,
  child: Badge(label: Text('$avisos'), child: const Icon(Icons.notifications)),
);
```

A informação que fica pequena deve estar também em outro lugar, em tamanho cheio.

## Contraste em números

A recomendação do W3C, o grupo que cuida dos padrões da web, vale também para aplicativos:

| Texto | Mínimo |
| --- | --- |
| Comum | 4,5 para 1 |
| Grande: 18 pontos, ou 14 em negrito | 3 para 1 |
| Ícones e bordas que informam algo | 3 para 1 |

A conta usa o **brilho** de cada cor, que o Flutter já calcula:

```dart contraste.dart
import 'dart:ui';

double contraste(Color a, Color b) {
  final [claro, escuro] = [a.computeLuminance(), b.computeLuminance()]
    ..sort((x, y) => y.compareTo(x));
  return (claro + 0.05) / (escuro + 0.05);
}
```

```text
cinza claro no branco  #9E9E9E: 2.7 para 1, não serve
cinza médio no branco  #757575: 4.6 para 1, serve
branco no laranja      #FB8C00: 2.4 para 1, não serve
preto no laranja       #FB8C00: 8.9 para 1, serve
```

O cinza claro é o texto "elegante" de quase todo protótipo. O branco sobre laranja é o botão de muita marca. Escureça o fundo ou use letra escura.

As cores do [Material 3](/conceitos/material-3-e-themedata-no-flutter) já vêm em pares com contraste: `primary` com `onPrimary`, `surface` com `onSurface`. O problema aparece quando se escreve `Colors.grey` no meio do código.

> [!sim] Transparência engana
>
> `onSurface` com 50% de opacidade tem outro contraste em cada fundo. O teste automático compara o resultado final, e o olho no protótipo, não.

## O que o sistema também pede

Além do tamanho, a pessoa liga outras opções. O Flutter conta quais:

| Pergunta | O que fazer |
| --- | --- |
| `MediaQuery.boldTextOf(context)` | Nada: o `Text` já engrossa a letra |
| `MediaQuery.highContrastOf(context)` | Bordas visíveis, sem cinza sobre cinza |
| `MediaQuery.reduceMotionOf(context)` | Trocar o voo da figura por uma aparição |
| `MediaQuery.disableAnimationsOf(context)` | Tirar as animações de enfeite |

Para o contraste alto, o `MaterialApp` aceita temas próprios em `highContrastTheme` e `highContrastDarkTheme`.

## Não só pela cor

"Os livros em vermelho estão atrasados." Quem não distingue vermelho de verde lê uma lista toda igual. Junte uma **palavra** ou um **ícone**: a cor chama a atenção, e o texto informa.

## Um teste que segura a tela

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'cartoes.dart';

void main() {
  for (final escala in [1.0, 2.0]) {
    testWidgets('cabe em celular pequeno, letra x$escala', (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1;
      tester.platformDispatcher.textScaleFactorTestValue = escala;
      addTearDown(tester.view.reset);
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

      await tester.pumpWidget(
        const MaterialApp(home: Scaffold(body: CartaoQueCresce())),
      );
      // Um estouro vira exceção, e o teste falha sozinho.
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      print('letra x$escala: inteiro e legível');
    });
  }
}
```

```text
letra x1.0: inteiro e legível
letra x2.0: inteiro e legível
```

Ponha as telas principais nesse laço. É o teste mais barato que existe para acessibilidade.

- [ ] Usei o aplicativo com a **maior** letra do sistema
- [ ] Nenhuma altura fixa tem texto dentro
- [ ] Os cinzas passam de 4,5 para 1
- [ ] Tudo o que a cor informa também está escrito
- [ ] Li a tela na rua, ao meio-dia
