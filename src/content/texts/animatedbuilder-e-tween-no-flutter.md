> [!definicao]
>
> O **`Tween`** (de _between_, “entre”) é um par: **de** um valor **até** outro. Ele recebe o andamento, de 0 a 1, e responde o valor daquele ponto: uma cor, um tamanho, uma posição. O **`AnimatedBuilder`** escuta a animação e refaz **só** o pedaço da tela que depende dela.

> [!analogia] A torneira do frio ao quente
>
> A torneira do chuveiro gira de um lado ao outro. O giro é só **uma posição**: um quarto, metade, tudo. O que sai do cano depende de onde ela está ligada. No meio do giro, a água está morna. Ligada a um regulador de luz, a mesma posição daria meia-luz. O giro é o controlador. O `Tween` é o cano que diz: “de 15 a 40 graus”.

```animacao
torneira-morna-fl
```

## Um andamento, vários valores

Um cartão de reserva fica pronto: ele muda de cor, cresce um pouco e o carimbo gira. É **um** movimento, com três valores:

```dart cartao_pronto.dart
import 'package:material_ui/material_ui.dart';

class CartaoPronto extends StatelessWidget {
  CartaoPronto({super.key, required Animation<double> andamento, required this.child})
    : _andamento = andamento,
      _cor = ColorTween(
        begin: const Color(0xFFFFFFFF),
        end: const Color(0xFFDFF5E1),
      ).animate(andamento),
      _escala = Tween(begin: 1.0, end: 1.05)
          .chain(CurveTween(curve: Curves.easeOut))
          .animate(andamento),
      _giro = Tween(begin: 0.0, end: -0.02)
          .chain(CurveTween(curve: Curves.easeOutBack))
          .animate(andamento);

  final Animation<double> _andamento;
  final Animation<Color?> _cor;
  final Animation<double> _escala;
  final Animation<double> _giro;
  final Widget child;

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _andamento,
    builder: (context, conteudo) => Transform.scale(
      scale: _escala.value,
      child: ColoredBox(
        color: _cor.value!,
        child: Transform.rotate(angle: _giro.value * 6.28, child: conteudo),
      ),
    ),
    child: child,
  );
}
```

- **`animate(andamento)`** liga o `Tween` ao controlador e devolve uma animação pronta para ler com `.value`.
- **`chain(CurveTween(...))`** põe uma curva no meio. Assim, cada valor tem o próprio ritmo.
- O widget recebe a animação de fora e **não a cria**. Quem tem o [`AnimationController`](/conceitos/animationcontroller-no-flutter) é o `State` da tela, que cuida do `dispose`.

```dart
import 'package:flutter/animation.dart';
import 'package:flutter/painting.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('o mesmo andamento, três significados', () {
    final cor = ColorTween(begin: const Color(0xFFFFFFFF), end: const Color(0xFF000000));
    final altura = Tween<double>(begin: 80, end: 200);
    final paginas = IntTween(begin: 0, end: 256);
    for (final t in [0.0, .25, .5, 1.0]) {
      final cinza = (cor.transform(t)!.r * 255).round();
      print('$t: cinza $cinza, altura ${altura.transform(t)}, página ${paginas.transform(t)}');
    }
  });
}
```

```text
0.0: cinza 255, altura 80.0, página 0
0.25: cinza 191, altura 110.0, página 64
0.5: cinza 128, altura 140.0, página 128
1.0: cinza 0, altura 200.0, página 256
```

Escolha a classe pelo tipo: `ColorTween` para cor, `IntTween` para número inteiro, `BorderRadiusTween`, `TextStyleTween`. Um `Tween<int>` comum daria erro ao calcular o meio, porque a conta produz número quebrado.

## O filho que não muda

O `builder` roda **a cada quadro**. Tudo que estiver escrito dentro dele é montado de novo. Compare as duas formas, com um conteúdo que conta quantas vezes foi montado:

```dart contagem.dart
import 'package:flutter/widgets.dart';

int montagens = 0;

class FichaDoLivro extends StatelessWidget {
  // Sem const, de propósito: queremos ver a remontagem.
  // ignore: prefer_const_constructors_in_immutables
  FichaDoLivro({super.key});

  @override
  Widget build(BuildContext context) {
    montagens++;
    return const SizedBox(width: 100, height: 100);
  }
}

Widget antes(Animation<double> a) => AnimatedBuilder(
  animation: a,
  builder: (_, _) => Opacity(opacity: a.value, child: FichaDoLivro()),
);

Widget depois(Animation<double> a) => AnimatedBuilder(
  animation: a,
  builder: (_, filho) => Opacity(opacity: a.value, child: filho),
  child: FichaDoLivro(),
);

Widget pronta(Animation<double> a) =>
    FadeTransition(opacity: a, child: FichaDoLivro());
```

```text
dentro do builder ficha montada 32 vezes
no child          ficha montada 1 vez
FadeTransition    ficha montada 1 vez
```

Foi meio segundo de animação: a montagem inicial e uma por quadro. Com uma ficha de verdade, cheia de textos e fotos, aquelas 32 montagens são o que faz o celular simples **engasgar**.

## As transições prontas

Para o que se faz todo dia, há widgets que já recebem a animação:

| Transição | Anima |
| --- | --- |
| `FadeTransition` | Transparência |
| `SlideTransition` | Posição, em frações do próprio tamanho |
| `ScaleTransition` | Tamanho visual |
| `RotationTransition` | Giro, em voltas |
| `SizeTransition` | Espaço ocupado, de zero até o normal |
| `DecoratedBoxTransition` | Fundo, borda e sombra |

`FadeTransition` leva outra vantagem: fala direto com a etapa de pintura, sem nem passar por um `build`. Prefira-a a um `Opacity` dentro do `AnimatedBuilder`.

`ScaleTransition` com `Tween` se escreve assim: `ScaleTransition(scale: andamento.drive(Tween(begin: 0.8, end: 1)), child: ...)`. O `drive` é o `animate` visto pelo outro lado.

## Vários trechos em um valor só

O coração de “favorito” cresce, passa do ponto e volta. São três trechos, e o **`TweenSequence`** os emenda:

```dart
import 'package:flutter/animation.dart';
import 'package:flutter_test/flutter_test.dart';

final pulo = TweenSequence<double>([
  TweenSequenceItem(tween: Tween(begin: 1, end: 1.4), weight: 30),
  TweenSequenceItem(tween: Tween(begin: 1.4, end: 0.9), weight: 40),
  TweenSequenceItem(tween: Tween(begin: 0.9, end: 1), weight: 30),
]);

void main() {
  test('cresce, encolhe demais e se acerta', () {
    print([
      for (final t in [0.0, .15, .3, .5, .7, 1.0])
        pulo.transform(t).toStringAsFixed(2),
    ]);
  });
}
```

```text
[1.00, 1.20, 1.40, 1.15, 0.90, 1.00]
```

O **`weight`** é a fatia do tempo de cada trecho. A soma não precisa dar 100, mas fica mais fácil de ler.

> [!sim] Um widget que recebe a animação
>
> Separe quem **conduz** (o `State` com o controlador) de quem **desenha** (um widget sem estado). O segundo vira testável: basta entregar `AlwaysStoppedAnimation(0.5)` e olhar o meio do caminho.

> [!nao] Criar o Tween dentro do builder
>
> Funciona, e cria objetos novos a cada quadro, para sempre iguais. Monte-os uma vez, no construtor ou no `initState`.

> [!atencao] ListenableBuilder é o mesmo mecanismo
>
> `AnimatedBuilder` e `ListenableBuilder` fazem a mesma coisa: refazem um pedaço quando um objeto avisa. Use o primeiro nome em animação e o segundo com `ValueNotifier` e afins. Quem lê entende a intenção.
