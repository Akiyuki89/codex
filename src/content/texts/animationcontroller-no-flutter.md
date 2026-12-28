> [!definicao]
>
> O **`AnimationController`** é o motor das animações explícitas, aquelas em que **você** decide quando tocar, parar, voltar e repetir. Ele guarda um número que vai de **0 a 1** no tempo escolhido e avisa quem escuta a cada quadro. Transformar esse número em cor, posição ou giro é tarefa de outra peça.

> [!analogia] A manivela da caixinha de música
>
> A caixinha tem um cilindro com pinos e uma **manivela**. Girando para a frente, a música toca. Girando para trás, ela volta. Se a mão para, o som para naquela nota. A manivela não sabe que música é: só diz **em que ponto do giro** estamos. O controlador é a manivela, e a melodia é o que você liga a ele.

```animacao
caixinha-de-musica-fl
```

## O campo que treme

A senha está errada, e o campo treme. A animação implícita não serve: nenhum valor mudou, foi um **acontecimento**. Precisamos mandar tocar.

```dart tremor.dart
import 'dart:math';

import 'package:material_ui/material_ui.dart';

class Tremor extends StatefulWidget {
  const Tremor({super.key, required this.child});

  final Widget child;

  @override
  State<Tremor> createState() => TremorState();
}

class TremorState extends State<Tremor> with SingleTickerProviderStateMixin {
  late final AnimationController _controle = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 400),
  );

  /// Quem mostra o erro chama isto.
  Future<void> tremer() => _controle.forward(from: 0);

  @override
  void dispose() {
    _controle.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _controle,
    builder: (context, filho) {
      final t = _controle.value;
      final deslocamento = sin(t * pi * 6) * 10 * (1 - t);
      return Transform.translate(offset: Offset(deslocamento, 0), child: filho);
    },
    child: widget.child,
  );
}
```

Quatro peças aparecem em toda animação explícita:

- **`with SingleTickerProviderStateMixin`** dá ao `State` um **ticker**, um despertador que toca a cada quadro da tela.
- **`vsync: this`** entrega esse despertador ao controlador. O nome vem de _vertical sync_, a sincronia com a tela.
- **`dispose`** desliga o despertador quando a tela sai.
- **`AnimatedBuilder`** redesenha só aquele pedaço, a cada passo. Ele tem [artigo próprio](/conceitos/animatedbuilder-e-tween-no-flutter).

O `sin` faz o vaivém: três idas e voltas. O `(1 - t)` diminui a força até parar. Veja o deslocamento a cada 50 ms:

```text
0.0  6.2  -7.5  4.4  0.0  -2.7  2.5  -0.9  0.0
```

Para chamar de fora, a tela de login guarda uma `GlobalKey<TremorState>` e usa `chave.currentState?.tremer()`.

## Os comandos

| Comando | O que faz |
| --- | --- |
| `forward()` | Anda de onde está até 1 |
| `forward(from: 0)` | Recomeça do zero |
| `reverse()` | Volta até 0 |
| `repeat(reverse: true)` | Vai e volta sem parar |
| `stop()` | Para onde está |
| `animateTo(0.5)` | Vai até um ponto |
| `value = 0.3` | Pula direto para um ponto |

Todos os que andam devolvem um `TickerFuture`: dá para esperar com `await`. Há uma armadilha: se a animação for **interrompida**, esse `await` **não termina nunca**. Quando houver chance de interrupção, use `.orCancel`, que lança um `TickerCanceled`.

## Saber em que pé está

```dart
import 'package:flutter/animation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('os quatro estados', (tester) async {
    final controle = AnimationController(
      vsync: tester,
      duration: const Duration(milliseconds: 200),
    )..addStatusListener((estado) => print(estado.name));

    controle.forward();
    await tester.pumpAndSettle();
    controle.reverse();
    await tester.pumpAndSettle();
    controle.dispose();
  });
}
```

```text
forward
completed
reverse
dismissed
```

`forward` e `reverse` são “andando”. **`completed`** é parado no fim, e **`dismissed`**, parado no começo. Para perguntar sem comparar, há `controle.isAnimating` e `controle.isForwardOrCompleted`. Este último é ótimo para um botão de abrir e fechar.

## Por que existe o vsync

A tela se renova 60 vezes por segundo, e 120 em muitos aparelhos. O ticker avisa **uma vez por quadro**, nem mais nem menos. E ele faz outra coisa: quando a tela está coberta por outra, o Flutter **silencia** os tickers dela. A animação que ninguém vê não gasta bateria.

A chave desse silêncio é o **`TickerMode`**. Dá para usar a mesma chave de propósito, por exemplo para calar uma animação em uma aba escondida: `TickerMode(enabled: false, child: ...)`.

Se o `State` tiver **mais de um** controlador, troque o mixin por `TickerProviderStateMixin`, sem o `Single`.

## O dispose esquecido

Sem o `dispose`, o despertador continua ligado depois que a tela some. O Flutter percebe e reclama. Este é o erro que aparece:


```text
_EsquecidoState#2e603(ticker active) was disposed with an active Ticker.
_EsquecidoState created a Ticker via its SingleTickerProviderStateMixin, but at the time dispose() was called on the mixin, that Ticker was still active. The Ticker must be disposed before calling super.dispose().
```

A ordem importa: primeiro `_controle.dispose()`, depois `super.dispose()`. Quem usa [`flutter_hooks`](/conceitos/hooks-no-flutter) escreve `useAnimationController`, e o descarte vem junto.

## Só para repetir

Um coração que pulsa, uma rodinha própria: a animação começa sozinha e não tem comando. Para isso existe o **`RepeatingAnimationBuilder`**, sem `State`, sem mixin e sem `dispose`:

```dart novidade.dart
import 'package:material_ui/material_ui.dart';

class SeloNovidade extends StatelessWidget {
  const SeloNovidade({super.key, this.parado = false});

  final bool parado;

  @override
  Widget build(BuildContext context) => RepeatingAnimationBuilder<double>(
    animatable: Tween(begin: 1, end: 1.1),
    duration: const Duration(milliseconds: 700),
    curve: Curves.easeInOut,
    repeatMode: RepeatMode.reverse,
    paused: parado || MediaQuery.reduceMotionOf(context),
    builder: (context, escala, filho) => Transform.scale(scale: escala, child: filho),
    child: const Chip(label: Text('Chegou hoje')),
  );
}
```

## Qual escolher

**Três perguntas**

```fluxo
Um valor mudou? Use uma animação implícita
Só precisa repetir? RepeatingAnimationBuilder
Precisa mandar tocar, voltar ou parar? AnimationController
```

> [!sim] Dê duração à volta
>
> `reverseDuration` no construtor deixa o fechar mais curto do que o abrir, sem mais nenhum código.

> [!nao] Chamar setState a cada quadro
>
> Um `addListener(() => setState(() {}))` refaz a tela inteira sessenta vezes por segundo. Deixe o `AnimatedBuilder` refazer só o pedaço que se mexe.

> [!atencao] Animação infinita trava o teste
>
> O `pumpAndSettle` espera tudo parar, e um `repeat()` nunca para: o teste falha por tempo esgotado. Nesses casos, avance o relógio com `pump(const Duration(milliseconds: 500))`.
