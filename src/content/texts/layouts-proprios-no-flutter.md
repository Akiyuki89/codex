> [!definicao]
>
> Um **layout próprio** é uma peça em que **você escreve a regra**: que limite dar a cada filha e em que ponto colocá-la. O Flutter oferece duas versões curtas, o **`CustomSingleChildLayout`**, para uma filha, e o **`CustomMultiChildLayout`**, para várias.

> [!analogia] O cerimonialista do casamento
>
> Mesa redonda, cada convidado escolhe o lugar: funciona quase sempre. No casamento, há regras: a avó perto da porta, os primos longe do bar, o orador **ao lado da noiva, onde quer que ela sente**. Nenhuma mesa pronta sabe disso. O **cerimonialista** vê o tamanho de cada grupo e marca as cadeiras com uma prancheta. Só contrate um se a mesa redonda não der conta.

```animacao
cerimonialista-fl
```

## A escada

**Suba só se precisar**

```fluxo
Row, Column, Wrap, Stack: resolvem a grande maioria
LayoutBuilder: escolher entre dois arranjos conforme o espaço
CustomSingleChildLayout: uma peça, com regra de posição
CustomMultiChildLayout: várias, em que uma depende do tamanho de outra
RenderObject: o tamanho do conjunto depende das filhas
```

## Uma peça: o balão que não sai da tela

Ao tocar em um livro, aparece um balão centralizado acima do dedo. Perto da borda, metade sumiria. A regra: “centralize no ponto, **mas** nunca passe da margem”:

```dart balao.dart
import 'package:flutter/widgets.dart';

class BalaoPertoDe extends SingleChildLayoutDelegate {
  const BalaoPertoDe(this.ponto);

  final Offset ponto;
  static const _margem = 8.0;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    return constraints.loosen().deflate(const EdgeInsets.all(_margem));
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final x = ponto.dx - childSize.width / 2;
    final acima = ponto.dy - childSize.height - _margem;
    return Offset(
      x.clamp(_margem, size.width - childSize.width - _margem),
      acima < _margem ? ponto.dy + _margem : acima,
    );
  }

  @override
  bool shouldRelayout(BalaoPertoDe antigo) => antigo.ponto != ponto;
}
```

A classe é um **delegate**, alguém a quem a peça delega as decisões. São três perguntas, na ordem da [conversa das restrições](/conceitos/como-as-restricoes-funcionam-no-flutter):

1. **Que limites dou à filha?** Os que recebi, sem mínimo, menos a margem.
2. **Ela respondeu o tamanho, `childSize`. Onde fica?** No meio do ponto, com `clamp` prendendo entre as margens. Sem espaço acima, vai para baixo.
3. **Preciso refazer?** Só se o ponto mudou.

Para usar: `CustomSingleChildLayout(delegate: BalaoPertoDe(ponto), child: ...)`. Um balão de 120 por 40, em uma tela de 360:

```text
Toque no meio da tela    (180, 300): balão de 120 a 240, topo em 252
Toque na borda direita   (350, 300): balão de 232 a 352, topo em 252
Toque no canto do alto   (10, 20): balão de 8 a 128, topo em 28
```

## Várias peças: uma depende da outra

O título e o prazo. Se o título for curto, o prazo fica **na mesma linha**, logo depois. Se for comprido, desce. Aqui, para colocar o segundo é preciso conhecer o tamanho do primeiro:

```dart linha.dart
import 'package:flutter/widgets.dart';

enum Parte { titulo, prazo }

class TituloEPrazo extends MultiChildLayoutDelegate {
  @override
  void performLayout(Size area) {
    final livre = BoxConstraints.loose(area);
    final titulo = layoutChild(Parte.titulo, livre);
    final prazo = layoutChild(Parte.prazo, livre);

    positionChild(Parte.titulo, Offset.zero);
    final cabe = titulo.width + 8 + prazo.width <= area.width;
    positionChild(
      Parte.prazo,
      cabe ? Offset(titulo.width + 8, 0) : Offset(0, titulo.height + 4),
    );
  }

  @override
  Size getSize(BoxConstraints constraints) => Size(constraints.maxWidth, 48);

  @override
  bool shouldRelayout(TituloEPrazo antigo) => false;
}
```

Cada filha entra embrulhada em um **`LayoutId`**, que lhe dá o nome usado no delegate:

```dart uso.dart
import 'package:flutter/widgets.dart';

import 'linha.dart';

final cabecalho = CustomMultiChildLayout(
  delegate: TituloEPrazo(),
  children: [
    LayoutId(id: Parte.titulo, child: const Text('Iracema')),
    LayoutId(id: Parte.prazo, child: const Text('até sexta')),
  ],
);
```

As regras: **toda** filha precisa ser medida, com `layoutChild`, **uma** vez só. Esqueceu uma, ou mediu duas vezes, o Flutter para com erro.

## O limite dos dois

Repare no `getSize`: ele recebe só os limites, e devolvemos 48 de altura **fixa**. Os delegates não deixam o tamanho do conjunto depender das filhas. Se a altura precisa abraçar o conteúdo, há dois caminhos:

- voltar um degrau: este exemplo, por sinal, sai pronto com um [`Wrap`](/conceitos/wrap-e-fluxo-no-flutter);
- subir um: escrever o próprio [`RenderObject`](/conceitos/renderobject-proprio-no-flutter), em que você controla tudo.

Está aí a utilidade de conhecer a escada: ela mostra quando você está complicando.

> [!sim] Escreva a regra em português antes
>
> “Fica acima do ponto, sem passar da margem.” Se a frase cabe em uma linha, o delegate também cabe. Se ela tem cinco exceções, repense o desenho.

> [!nao] Layout próprio para alinhar duas colunas
>
> Tabela, `Row` com `Expanded` ou `GridView` já fazem isso. Quem vier depois lê `Row` em um segundo, e um delegate, em dez minutos.

> [!atencao] Quem usa isso por dentro
>
> O [`Scaffold`](/conceitos/scaffold-e-appbar-no-flutter) é um `CustomMultiChildLayout`: ele mede a barra, o corpo, o aviso e só então decide a altura do botão flutuante. E a dica que aparece ao segurar um ícone, o `Tooltip`, é o balão deste artigo. Vale abrir o código dos dois: Ctrl e clique no nome.
