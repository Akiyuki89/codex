> [!definicao]
>
> Uma **animação ligada à rolagem** não tem relógio. Quem a move é **a posição da lista**. A pessoa rola cem pontos, e o cabeçalho encolhe um pouco. Ela para, e tudo para. Ela volta, e o cabeçalho cresce de novo. O **`ScrollController`** é quem conta onde a lista está.

> [!analogia] A persiana e a cordinha
>
> Na persiana de cordinha, a lâmina não tem vontade própria. Você puxa um palmo, ela sobe um palmo. Você segura, ela fica. Você solta devagar, ela desce devagar. Não existe “duração da persiana”: existe **a sua mão**. Compare com um portão elétrico, que se aperta e se espera. As outras animações são o portão, e esta é a cordinha.

```animacao
persiana-de-cordinha-fl
```

## Primeiro, o que já vem pronto

O efeito mais pedido é o cabeçalho alto que encolhe até virar uma barra. Não escreva nada:

```dart detalhe.dart
import 'package:material_ui/material_ui.dart';

class DetalheDoLivro extends StatelessWidget {
  const DetalheDoLivro({super.key, required this.titulo, required this.capa, required this.texto});

  final String titulo;
  final ImageProvider capa;
  final String texto;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: CustomScrollView(
      slivers: [
        SliverAppBar(
          pinned: true,
          stretch: true,
          expandedHeight: 280,
          flexibleSpace: FlexibleSpaceBar(
            title: Text(titulo),
            background: Image(image: capa, fit: BoxFit.cover),
            stretchModes: const [StretchMode.zoomBackground],
          ),
        ),
        SliverPadding(
          padding: const EdgeInsets.all(16),
          sliver: SliverToBoxAdapter(child: Text(texto)),
        ),
      ],
    ),
  );
}
```

O título desce e diminui, a capa some aos poucos e anda mais devagar do que o texto. Tudo sai da posição da lista. O artigo de [slivers](/conceitos/slivers-no-flutter) mostra as demais opções.

## Uma barra de leitura

O Sebinho mostra contos inteiros. Queremos uma barra fina no alto, dizendo quanto falta. A primeira versão costuma ser esta:

```dart antes.dart
import 'package:material_ui/material_ui.dart';

int montagensAntes = 0;

class ContoAntes extends StatefulWidget {
  const ContoAntes({super.key, required this.paragrafos});

  final List<String> paragrafos;

  @override
  State<ContoAntes> createState() => _ContoAntesState();
}

class _ContoAntesState extends State<ContoAntes> {
  final _rolagem = ScrollController();
  double _lido = 0;

  @override
  void initState() {
    super.initState();
    _rolagem.addListener(() {
      final p = _rolagem.position;
      setState(() => _lido = p.pixels / p.maxScrollExtent);
    });
  }

  @override
  void dispose() {
    _rolagem.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    montagensAntes++;
    return Column(
      children: [
        LinearProgressIndicator(value: _lido),
        Expanded(
          child: ListView(
            controller: _rolagem,
            children: [for (final p in widget.paragrafos) Text(p)],
          ),
        ),
      ],
    );
  }
}
```

Funciona, e refaz **a tela inteira** a cada movimento do dedo, para mudar uma barra de quatro pontos de altura. E há um defeito escondido: em um conto curto, que cabe na tela, `maxScrollExtent` é zero, e a divisão dá um número inválido.

### A rolagem como animação

Há uma saída melhor: ensinar a rolagem a se comportar como um [`Animation<double>`](/conceitos/animatedbuilder-e-tween-no-flutter). Aí, todo `FadeTransition` e todo `Tween` passam a obedecer ao dedo.

```dart andamento_da_rolagem.dart
import 'package:flutter/widgets.dart';

/// De 0 a 1, conforme a lista anda de [de] até [ate], em pontos.
/// Sem [ate], vai até o fim da lista.
class AndamentoDaRolagem extends Animation<double>
    with
        AnimationLazyListenerMixin,
        AnimationLocalListenersMixin,
        AnimationLocalStatusListenersMixin {
  AndamentoDaRolagem(this._rolagem, {this.de = 0, this.ate});

  final ScrollController _rolagem;
  final double de;
  final double? ate;

  @override
  double get value {
    if (!_rolagem.hasClients) return 0;
    final posicao = _rolagem.position;
    if (!posicao.hasContentDimensions) return 0;
    final fim = ate ?? posicao.maxScrollExtent;
    if (fim <= de) return 0;
    return ((posicao.pixels - de) / (fim - de)).clamp(0, 1);
  }

  @override
  AnimationStatus get status => switch (value) {
    0 => AnimationStatus.dismissed,
    1 => AnimationStatus.completed,
    _ => AnimationStatus.forward,
  };

  @override
  void didStartListening() => _rolagem.addListener(notifyListeners);

  @override
  void didStopListening() => _rolagem.removeListener(notifyListeners);
}
```

- **`hasClients`** responde se a lista já existe na tela. Ler a posição antes disso dá erro.
- **`clamp(0, 1)`** cuida do iPhone, em que a lista passa do fim e volta como elástico. Sem ele, o andamento seria negativo.
- Os três `mixin` vêm do Flutter. Eles guardam quem escuta e só ligam a escuta quando há alguém interessado.

Agora, a tela:

```dart depois.dart
import 'package:material_ui/material_ui.dart';

import 'andamento_da_rolagem.dart';

int montagensDepois = 0;

class Conto extends StatefulWidget {
  const Conto({super.key, required this.titulo, required this.paragrafos});

  final String titulo;
  final List<String> paragrafos;

  @override
  State<Conto> createState() => _ContoState();
}

class _ContoState extends State<Conto> {
  final _rolagem = ScrollController();
  late final _lido = AndamentoDaRolagem(_rolagem);
  late final _tituloNaBarra = AndamentoDaRolagem(_rolagem, de: 40, ate: 100);

  @override
  void dispose() {
    _rolagem.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    montagensDepois++;
    return Scaffold(
      appBar: AppBar(
        title: FadeTransition(opacity: _tituloNaBarra, child: Text(widget.titulo)),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(4),
          child: AnimatedBuilder(
            animation: _lido,
            builder: (_, _) => LinearProgressIndicator(value: _lido.value),
          ),
        ),
      ),
      body: ListView(
        controller: _rolagem,
        children: [
          Text(widget.titulo, style: Theme.of(context).textTheme.headlineMedium),
          for (final p in widget.paragrafos) Text(p),
        ],
      ),
    );
  }
}
```

O título da barra aparece quando o título grande some por cima, entre 40 e 100 pontos de rolagem. Rolamos as duas versões, em dez movimentos, e contamos:

```text
antes:  tela refeita 10 vezes
depois: tela refeita 0 vezes
barra em 43%, título com 100%
conto curto: barra em 0.0
```

A tela nova não foi refeita nenhuma vez. Só a barra e a transparência do título mudaram. E o conto curto não quebra mais.

## O fundo que anda mais devagar

O efeito **parallax** é o das montanhas vistas do carro: o que está longe parece mais lento. Em uma lista de capas largas, a foto desliza um pouco **dentro** da moldura enquanto a lista passa.

Aqui não basta a posição da lista: cada capa precisa saber **em que altura da tela** está. O `Flow` faz a conta na etapa de pintura, sem refazer nada:

```dart capa_com_fundo.dart
import 'package:flutter/widgets.dart';

class CapaComFundo extends StatelessWidget {
  const CapaComFundo({super.key, required this.foto});

  final Widget foto;

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 160,
    child: Flow(
      delegate: _MaisDevagar(Scrollable.of(context), context),
      children: [foto],
    ),
  );
}

class _MaisDevagar extends FlowDelegate {
  _MaisDevagar(this._lista, this._moldura) : super(repaint: _lista.position);

  static const _sobra = 60.0;

  final ScrollableState _lista;
  final BuildContext _moldura;

  @override
  BoxConstraints getConstraintsForChild(int i, BoxConstraints c) =>
      BoxConstraints.tightFor(width: c.maxWidth, height: c.maxHeight + _sobra);

  @override
  void paintChildren(FlowPaintingContext context) {
    final janela = _lista.context.findRenderObject()! as RenderBox;
    final caixa = _moldura.findRenderObject()! as RenderBox;
    final topo = caixa.localToGlobal(Offset.zero, ancestor: janela).dy;

    // 0 quando a capa entra por baixo; 1 quando sai por cima.
    final passou = 1 - (topo + caixa.size.height) /
        (janela.size.height + caixa.size.height);
    context.paintChild(
      0,
      transform: Matrix4.translationValues(0, -_sobra * passou.clamp(0, 1), 0),
    );
  }

  @override
  bool shouldRepaint(_MaisDevagar antigo) =>
      _lista != antigo._lista || _moldura != antigo._moldura;
}
```

O segredo está em `super(repaint: _lista.position)`: a cada passo da rolagem, só a **pintura** é refeita, sem montar nem medir de novo. A foto é 60 pontos mais alta do que a moldura, e essa sobra é o quanto ela pode deslizar.

```text
moldura a  500 do topo, foto deslocada -8
moldura a  220 do topo, foto deslocada -30
moldura a  -60 do topo, foto deslocada -52
```

O `Flow` não corta o que sobra. Envolva a capa em um `ClipRect` ou em um `ClipRRect` com cantos redondos.

## Encaixar no fim

Um cabeçalho parado pela metade fica feio. Para ele se decidir quando o dedo solta, o `SliverAppBar` tem `floating: true` com `snap: true`. Em uma animação sua, escute o fim da rolagem com `NotificationListener<ScrollEndNotification>` e chame `animateTo` até a ponta mais próxima.

> [!sim] Deixe a leitura em paz
>
> A rolagem é da pessoa. O efeito acompanha, e nunca segura, acelera nem desvia o que ela pediu.

> [!nao] Fazer conta pesada no ouvinte
>
> Ele roda a cada quadro, 60 ou 120 vezes por segundo. Medir texto ou filtrar lista ali faz a rolagem engasgar.

> [!atencao] Menos movimento, também aqui
>
> Parallax é um dos efeitos que mais causam enjoo. Com `MediaQuery.reduceMotionOf(context)` ligado, mostre a foto parada. No exemplo, basta usar `foto` direto, com `BoxFit.cover`.
