> [!definicao]
>
> Uma **simulação física** é uma animação sem tempo marcado. Em vez de “chegue lá em 300 ms”, você descreve uma **força**: uma mola com certa rigidez, um atrito. A posição sai da conta, a partir de **onde a peça está** e **com que velocidade** ela vem. É o que se usa quando um dedo larga algo na tela.

> [!analogia] O estilingue
>
> Puxe a borracha do estilingue e solte. Ela volta depressa, passa um pouco do ponto, volta de novo e sossega. Ninguém disse quanto tempo aquilo deveria levar: dependeu de **quanto você puxou** e da **dureza da borracha**. Se você der um empurrão na hora de soltar, ela vai mais longe. Uma borracha mole balança muito, e uma dura mal passa do ponto.

```animacao
estilingue-fl
```

## Por que a curva não serve aqui

Imagine o cartão de um livro que a pessoa arrasta para o lado e solta. O dedo vinha a 800 pontos por segundo. Uma animação com `easeOut` começa sempre com a velocidade **dela**. No instante em que o dedo solta, a velocidade muda de repente, e a mão sente um tranco. A mola recebe os 800 e **continua**.

## Descrever a mola

Os livros de física pedem massa, rigidez e amortecimento. O Flutter aceita duas medidas que dá para imaginar: **duração** aproximada e **quique** (`bounce`).

```dart
import 'package:flutter/physics.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('três molas, da mesma partida', () {
    for (final quique in [0.0, 0.3, 0.6]) {
      final mola = SpringDescription.withDurationAndBounce(
        duration: const Duration(milliseconds: 400),
        bounce: quique,
      );
      // De 100 até 0, partindo parada.
      final simulacao = SpringSimulation(mola, 100, 0, 0);
      final pontos = [
        for (var ms = 0; ms <= 600; ms += 100)
          simulacao.x(ms / 1000).round().toString().padLeft(4),
      ];
      print('quique $quique: ${pontos.join(' ')}');
    }
  });
}
```

```text
quique 0.0:  100   53   18    5    1    0    0
quique 0.3:  100   44    2   -4   -1    0    0
quique 0.6:  100   30  -24  -12    5    4   -1
```

Cada coluna é um instante, de 100 em 100 ms, e o número é a distância que falta. Com quique **0**, a peça chega e para. Com **0,3**, passa um pouco do ponto: é o número negativo. Com **0,6**, ela balança de um lado a outro.

Repare que a duração não é um limite. Aos 400 ms, a mola ainda termina de se acomodar.

## O cartão que volta, ou vai embora

O cartão acompanha o dedo. Solto perto do centro, volta. Solto longe, ou com um **peteleco**, sai da tela.

Primeiro a decisão, em uma função pura:

```dart decisao.dart
enum Destino { volta, descarta }

/// [deslocado] é a distância do centro; [velocidade], em pontos por segundo.
/// Nos dois, o sinal diz o lado.
Destino destinoDoCartao({
  required double deslocado,
  required double velocidade,
  required double largura,
}) {
  const peteleco = 700.0;
  if (velocidade.abs() > peteleco) {
    // Vale só se o empurrão for para o lado em que o cartão já está.
    return velocidade.sign == deslocado.sign ? Destino.descarta : Destino.volta;
  }
  return deslocado.abs() > largura * 0.4 ? Destino.descarta : Destino.volta;
}
```

Agora, o widget:

```dart cartao_solto.dart
import 'package:flutter/physics.dart';
import 'package:material_ui/material_ui.dart';

import 'decisao.dart';

class CartaoSolto extends StatefulWidget {
  const CartaoSolto({super.key, required this.aoDescartar, required this.child});

  final VoidCallback aoDescartar;
  final Widget child;

  @override
  State<CartaoSolto> createState() => _CartaoSoltoState();
}

class _CartaoSoltoState extends State<CartaoSolto>
    with SingleTickerProviderStateMixin {
  // Sem limites: o valor é a posição, em pontos, e pode ser negativo.
  late final _x = AnimationController.unbounded(vsync: this, value: 0);

  static final _mola = SpringDescription.withDurationAndBounce(
    duration: const Duration(milliseconds: 400),
    bounce: 0.25,
  );

  Future<void> _soltar(DragEndDetails gesto) async {
    final largura = context.size!.width;
    final velocidade = gesto.velocity.pixelsPerSecond.dx;
    final destino = destinoDoCartao(
      deslocado: _x.value,
      velocidade: velocidade,
      largura: largura,
    );
    if (destino == Destino.volta) {
      _x.animateWith(SpringSimulation(_mola, _x.value, 0, velocidade));
      return;
    }
    final lado = _x.value.sign;
    final impulso = velocidade.abs() < 1000 ? 1000.0 : velocidade.abs();
    final distancia = largura * 1.5 - _x.value.abs();
    await _x.animateTo(
      lado * largura * 1.5,
      duration: Duration(milliseconds: (distancia / impulso * 1000).round()),
    );
    if (mounted) widget.aoDescartar();
  }

  @override
  void dispose() {
    _x.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => GestureDetector(
    onHorizontalDragStart: (_) => _x.stop(),
    onHorizontalDragUpdate: (gesto) => _x.value += gesto.delta.dx,
    onHorizontalDragEnd: _soltar,
    child: AnimatedBuilder(
      animation: _x,
      builder: (_, filho) =>
          Transform.translate(offset: Offset(_x.value, 0), child: filho),
      child: widget.child,
    ),
  );
}
```

- **`AnimationController.unbounded`** não se prende a 0 e 1: o valor dele **é** a posição.
- **`onHorizontalDragStart`** para a mola. A pessoa pode agarrar o cartão no meio do balanço, e ele obedece na hora. É o que faz a peça parecer real.
- **`animateWith`** toca a simulação, com a velocidade do dedo como último número.
- No descarte, o cartão sai com a velocidade que tinha, e no mínimo a 1.000 pontos por segundo.

Soltamos o cartão de três maneiras, em um teste:

```text
solto perto: 100, 59, 16, -1, -3, -1, 0 ... 0. Saiu: não
solto longe, devagar. Saiu: sim
peteleco curto. Saiu: sim
```

No primeiro caso, os números negativos são o cartão passando do centro antes de sossegar. No terceiro, o dedo andou só 60 pontos, e a **velocidade** decidiu.

## Outras simulações

| Simulação | Imita | Serve para |
| --- | --- | --- |
| `SpringSimulation` | Mola | Voltar ao lugar, encaixar |
| `FrictionSimulation` | Atrito | Deslizar e parar aos poucos |
| `GravitySimulation` | Queda | Jogos, confete |

O atrito tem um uso esperto: **prever onde a peça vai parar** antes de ela andar. Em uma prateleira que rola, isso diz qual livro ficará no centro:

```dart
import 'package:flutter/physics.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('onde a prateleira vai parar', () {
    const larguraDoLivro = 120.0;
    final deslize = FrictionSimulation(0.05, 300, 900);
    final fim = deslize.finalX;
    final livro = (fim / larguraDoLivro).round();
    print('pararia em ${fim.round()}; encaixe no livro $livro, em ${livro * larguraDoLivro}');
  });
}
```

```text
pararia em 600; encaixe no livro 5, em 600.0
```

Os números entram nesta ordem: arrasto, posição e velocidade. Com o destino em mãos, uma mola leva a prateleira até o livro certo.

Para lista e páginas, isso já existe pronto: `PageView`, `CarouselView` e a propriedade [`physics`](/conceitos/listview-e-gridview-no-flutter) das listas.

> [!sim] Use mola em tudo que o dedo toca
>
> E curva no que o aplicativo faz sozinho. É uma regra curta que acerta quase sempre.

> [!nao] Quique em coisa séria
>
> Um aviso de multa que chega balançando parece piada. Com `bounce: 0`, a mola continua natural, sem a festa.

> [!atencao] A posição não pertence ao layout
>
> O `Transform` move só o desenho. O cartão descartado ainda ocupa o lugar na lista até você tirá-lo dos dados. Para o espaço se fechar com suavidade, use um `AnimatedSize`, ou o `Dismissible`, que faz o conjunto inteiro.
