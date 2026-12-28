> [!definicao]
>
> O **`RenderObject`** é a peça que trabalha de verdade no Flutter: ela **mede**, **pinta** e responde aos toques. Os widgets são só a descrição. Todo `Text`, `Padding` e `Row` tem um por trás. Criar o seu é descer ao último degrau, com controle total e com todas as responsabilidades.

> [!analogia] O móvel sob medida
>
> A loja vende estantes prontas, e com quatro módulos se resolve quase qualquer parede. Mas há aquele canto **embaixo da escada**. Nenhuma combinação de módulos encaixa. Aí se chama o **marceneiro**: ele mede o vão, corta a madeira naquela medida e prega. Fica perfeito. Em troca, é ele quem responde por tudo: se a porta não abrir, não há loja para reclamar.

```animacao
movel-sob-medida-fl
```

## A escada, de novo

**Pare no primeiro degrau que servir**

```fluxo
Combinar Row, Column, Stack e Align
CustomPaint, se é só desenho
CustomSingleChildLayout ou CustomMultiChildLayout, se é só posição
RenderObject, se o tamanho da peça depende do conteúdo dela
```

Os degraus do meio têm artigos próprios: [desenho](/conceitos/custompainter-no-flutter) e [layouts](/conceitos/layouts-proprios-no-flutter).

## Um caso em que nada mais serve

Nos comentários do Sebinho, a data fica **no fim da última linha**, como nos aplicativos de mensagem. Se a última linha tiver espaço, a data entra nela. Se não tiver, desce para uma linha nova.

`Row` não faz: ele não conhece as linhas do texto. `Wrap` também não: para ele, o parágrafo é um bloco só. A decisão exige saber **quanto mede a última linha**, e isso só existe depois de medir o texto. É trabalho para um `RenderObject`.

**O que ele precisa decidir**

```fluxo
Medir o texto na largura disponível
Medir a data
Sobrou espaço na última linha? A data entra ali
Não sobrou? A altura cresce uma linha
```

## A peça

São duas classes. O **widget** guarda os valores e cria o objeto. O **render object** dura, e recebe os valores novos:

```dart comentario.dart
import 'dart:math';

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

class ComentarioComData extends LeafRenderObjectWidget {
  const ComentarioComData({
    super.key,
    required this.texto,
    required this.data,
    required this.estilo,
    required this.estiloDaData,
  });

  final String texto;
  final String data;
  final TextStyle estilo;
  final TextStyle estiloDaData;

  @override
  RenderComentario createRenderObject(BuildContext context) => RenderComentario(
    texto: TextSpan(text: texto, style: estilo),
    data: TextSpan(text: data, style: estiloDaData),
    direcao: Directionality.of(context),
    escala: MediaQuery.textScalerOf(context),
  );

  @override
  void updateRenderObject(BuildContext context, RenderComentario renderObject) => renderObject
    ..texto = TextSpan(text: texto, style: estilo)
    ..data = TextSpan(text: data, style: estiloDaData)
    ..direcao = Directionality.of(context)
    ..escala = MediaQuery.textScalerOf(context);
}

class RenderComentario extends RenderBox {
  RenderComentario({
    required TextSpan texto,
    required TextSpan data,
    required TextDirection direcao,
    required TextScaler escala,
  }) : _texto = TextPainter(text: texto, textDirection: direcao, textScaler: escala),
       _data = TextPainter(text: data, textDirection: direcao, textScaler: escala);

  static const _folga = 8.0;

  final TextPainter _texto;
  final TextPainter _data;
  Offset _ondeVaiAData = Offset.zero;

  set texto(TextSpan novo) => _trocar(_texto, novo);
  set data(TextSpan novo) => _trocar(_data, novo);

  void _trocar(TextPainter pintor, TextSpan novo) {
    switch (novo.compareTo(pintor.text!)) {
      case RenderComparison.identical || RenderComparison.metadata:
        return;
      case RenderComparison.paint: // só a cor mudou
        pintor.text = novo;
        markNeedsPaint();
      case RenderComparison.layout: // mudou o texto, ou o tamanho da letra
        pintor.text = novo;
        markNeedsLayout();
        markNeedsSemanticsUpdate();
    }
  }

  set direcao(TextDirection nova) {
    if (_texto.textDirection == nova) return;
    _texto.textDirection = _data.textDirection = nova;
    markNeedsLayout();
  }

  set escala(TextScaler nova) {
    if (_texto.textScaler == nova) return;
    _texto.textScaler = _data.textScaler = nova;
    markNeedsLayout();
  }

  /// A conta toda, sem efeitos no objeto: serve ao layout e ao ensaio.
  ({Size tamanho, Offset data}) _medir(BoxConstraints limites) {
    final largura = limites.maxWidth;
    _data.layout(maxWidth: largura);
    _texto.layout(maxWidth: largura);

    final ultima = _texto.computeLineMetrics().last;
    final naMesmaLinha = ultima.width + _folga + _data.width;
    final cabe = naMesmaLinha <= largura;

    final l = max(_texto.width, cabe ? naMesmaLinha : _data.width);
    final a = cabe ? _texto.height : _texto.height + _data.height;
    final tamanho = limites.constrain(Size(l, a));
    return (
      tamanho: tamanho,
      data: Offset(tamanho.width - _data.width, a - _data.height),
    );
  }

  @override
  void performLayout() {
    final (:tamanho, :data) = _medir(constraints);
    size = tamanho;
    _ondeVaiAData = data;
  }

  @override
  Size computeDryLayout(BoxConstraints constraints) => _medir(constraints).tamanho;

  @override
  double computeMinIntrinsicWidth(double height) {
    _texto.layout();
    _data.layout();
    return max(_texto.minIntrinsicWidth, _data.width);
  }

  @override
  double computeMaxIntrinsicWidth(double height) {
    _texto.layout();
    _data.layout();
    return _texto.width + _folga + _data.width;
  }

  @override
  double computeMinIntrinsicHeight(double width) =>
      _medir(BoxConstraints(maxWidth: width)).tamanho.height;

  @override
  double computeMaxIntrinsicHeight(double width) =>
      computeMinIntrinsicHeight(width);

  @override
  void paint(PaintingContext context, Offset offset) {
    // O ensaio pode ter usado outra largura: garante a medida certa.
    _texto.layout(maxWidth: constraints.maxWidth);
    _data.layout(maxWidth: constraints.maxWidth);
    _texto.paint(context.canvas, offset);
    _data.paint(context.canvas, offset + _ondeVaiAData);
  }

  @override
  bool hitTestSelf(Offset position) => true;

  @override
  void describeSemanticsConfiguration(SemanticsConfiguration config) {
    super.describeSemanticsConfiguration(config);
    config
      ..label = '${_texto.text!.toPlainText()}, ${_data.text!.toPlainText()}'
      ..textDirection = _texto.textDirection;
  }

  @override
  void dispose() {
    _texto.dispose();
    _data.dispose();
    super.dispose();
  }
}
```

Demos a ele uma caixa de 200 de largura e dois comentários. No desenho, `#` é o texto e `+` é a data. A letra usada nos testes é um bloco cheio, e por isso as palavras viram barras:

```text
Cabe na última linha: 200 x 51
  ######   ###   #########   #########
  ############   #########   #########
  ###############   #########
  ###############   #########
  ###############
  ###############                  ++++++++++
Não cabe: 200 x 43
  ######   ###   #########   #########
  ############   #########   #########
  ##################   ##################
  ##################   ##################
                                   ++++++++++
Leitor de tela: Capa boa mas faltam folhas, 28/12
```

## Peça por peça

**`performLayout`** é o contrato. Chegam os **limites** (`constraints`), e a peça **tem de** definir `size` dentro deles. A regra é a mesma do Flutter inteiro: os limites descem, os tamanhos sobem.

**`computeDryLayout`** é um ensaio: “se eu lhe desse estes limites, que tamanho você teria?”. Widgets como `Wrap` e `AlertDialog` perguntam isso. Ele responde **sem mudar nada**, e daí a conta ficar em uma função que só devolve valores.

**`computeMinIntrinsicWidth`** e as irmãs respondem a `IntrinsicWidth` e `IntrinsicHeight`. Sem elas, a peça diz zero, e some quando alguém a envolve em um desses.

**`paint`** recebe um **`offset`**: a posição da peça na tela. Some-o a tudo. Esquecê-lo é o erro clássico: na primeira tela funciona, porque ele é zero. Dentro de uma lista, tudo se desenha no canto de cima.

**`describeSemanticsConfiguration`** diz ao leitor de tela o que está ali. O `Text` fazia isso por você. Agora é com você.

## Avisar o mínimo

A diferença entre uma peça boa e uma lenta está nos `set`. Há dois avisos:

| Chamada | Refaz | Quando |
| --- | --- | --- |
| `markNeedsPaint()` | Só a pintura | Mudou a cor |
| `markNeedsLayout()` | Medida e pintura, e às vezes o pai | Mudou o texto, a fonte, o espaço |

E o terceiro caso: se o valor é **igual**, nenhum dos dois. O pai é refeito a toda hora, e na maior parte das vezes nada mudou. Contamos as três situações:

```text
nada mudou     medidas: 0, pinturas: 0
mudou a cor    medidas: 0, pinturas: 1
mudou o texto  medidas: 1, pinturas: 1
```

O `compareTo` do `TextSpan` fez a pergunta por nós: ele responde se a diferença afeta a medida, só a pintura ou nada.

## Quando a peça tem filho

Nem toda peça sob medida parte do nada. Se ela só acrescenta algo a um filho, herde de **`RenderProxyBox`**, que repassa tudo a ele, e mude uma coisa. Um pedido frequente é “me avise o tamanho que o filho ficou”:

```dart ao_medir.dart
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

class AoMedir extends SingleChildRenderObjectWidget {
  const AoMedir({super.key, required this.avisar, super.child});

  final ValueChanged<Size> avisar;

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderAoMedir(avisar);

  @override
  void updateRenderObject(BuildContext context, _RenderAoMedir renderObject) =>
      renderObject.avisar = avisar;
}

class _RenderAoMedir extends RenderProxyBox {
  _RenderAoMedir(this.avisar);

  ValueChanged<Size> avisar;
  Size? _anterior;

  @override
  void performLayout() {
    super.performLayout();
    if (size == _anterior) return;
    _anterior = size;
    final medida = size;
    WidgetsBinding.instance.addPostFrameCallback((_) => avisar(medida));
  }
}
```

O aviso sai **depois do quadro**. No meio da medição, quem ouvisse não poderia chamar `setState`: o Flutter proíbe mudar a tela enquanto ela é medida.

Com vários filhos de papéis fixos, como “capa, título e selo”, o caminho curto é o `SlottedMultiChildRenderObjectWidget`, que dá um nome a cada vaga.

## Conferir

- Ligue `debugPaintSizeEnabled = true`: as caixas aparecem na tela, e a sua também.
- Teste com a **fonte grande** do sistema. Foi por isso que o `textScaler` entrou no código.
- Teste com limites **apertados**, dentro de um `Row`, em uma lista e em um `IntrinsicHeight`.

> [!sim] Mostre as contas em testes
>
> A peça é pura geometria. Dê limites, confira `size` e pronto. São os testes mais rápidos do aplicativo.

> [!nao] Descer por desempenho sem medir
>
> Um `RenderObject` não é mais rápido por mágica. Se `Row` e `Padding` resolvem, eles já foram afinados por anos.

> [!atencao] Dois avisos sobre o TextPainter
>
> Ele guarda memória fora do Dart, e por isso o `dispose` existe. E, da direita para a esquerda, como no árabe, a data ficaria do outro lado: o nosso código a põe sempre à direita, o que serve ao português.
