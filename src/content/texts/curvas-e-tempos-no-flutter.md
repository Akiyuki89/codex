> [!definicao]
>
> A **duração** diz quanto tempo o movimento leva. A **curva** diz como esse tempo é **distribuído**: começar devagar, frear no fim, passar um pouco do ponto e voltar. No código, uma curva é uma função que recebe um número de 0 a 1 (quanto do tempo passou) e devolve outro (quanto do caminho foi andado).

> [!analogia] O motorista suave e o brusco
>
> Dois ônibus fazem o mesmo trajeto **no mesmo tempo**. O motorista suave arranca aos poucos e freia muito antes do ponto: dá para ler um livro em pé. O brusco vai na mesma velocidade o tempo todo e trava na hora de parar. Quem está dentro sente a diferença na primeira esquina. A curva é o pé do motorista.

```animacao
motorista-suave-fl
```

## Ver os números

```dart
import 'package:flutter/animation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('quanto do caminho já foi andado', () {
    const curvas = {
      'linear   ': Curves.linear,
      'easeIn   ': Curves.easeIn,
      'easeOut  ': Curves.easeOut,
      'easeInOut': Curves.easeInOut,
      'easeOutBack': Curves.easeOutBack,
    };
    print('tempo        0%  25%  50%  75% 100%');
    for (final MapEntry(key: nome, value: curva) in curvas.entries) {
      final passos = [
        for (final t in [0.0, .25, .5, .75, 1.0])
          '${(curva.transform(t) * 100).round()}'.padLeft(4),
      ];
      print('${nome.padRight(11)}${passos.join(' ')}');
    }
  });
}
```

```text
tempo        0%  25%  50%  75% 100%
linear        0   25   50   75  100
easeIn        0    9   32   62  100
easeOut       0   38   68   91  100
easeInOut     0   13   50   87  100
easeOutBack   0   85  107  108  100
```

- **`linear`**: igual do começo ao fim. Nada no mundo se move assim, e o olho percebe. Use para rodinhas e barras de progresso.
- **`easeIn`**: começa devagar. Na metade do tempo, andou menos da metade.
- **`easeOut`**: começa rápido e freia. A pessoa vê a resposta na hora.
- **`easeInOut`**: devagar nas duas pontas. Para o que se move **dentro** da tela.
- **`easeOutBack`**: passa de 100% e volta. É a que dá graça a um selo ou a um coração. Uma vez por tela já basta.

## Qual usar

| O que acontece | Curva |
| --- | --- |
| Algo **entra** na tela | `easeOut`, ou `Easing.emphasizedDecelerate` |
| Algo **sai** da tela | `easeIn`, ou `Easing.emphasizedAccelerate` |
| Algo muda de lugar ou de tamanho | `easeInOut`, ou `Easing.standard` |
| Some ou aparece por transparência | `linear` serve |

O raciocínio do que entra e do que sai é o de um carro: quem chega precisa frear, e quem vai embora já não precisa.

Os nomes **`Easing`** e **`Durations`** são do Material Design e vêm no `material_ui`. Usá-los deixa as suas animações no mesmo ritmo das que os botões e as telas já têm.

## Quanto tempo

| Movimento | Tempo | No Material |
| --- | --- | --- |
| Botão, ícone, caixinha | 100 a 200 ms | `Durations.short2` a `short4` |
| Cartão, menu, faixa | 200 a 300 ms | `Durations.short4` a `medium2` |
| Tela inteira | 300 a 500 ms | `Durations.medium2` a `long2` |

Os números são ponto de partida, e não lei. Três ajustes ajudam:

- **Distância.** O que anda mais leva um pouco mais.
- **Volta mais curta.** Quem fecha já decidiu, e quer seguir.
- **Repetição.** O movimento visto cinquenta vezes por dia deve ser quase imperceptível.

Se ficar em dúvida entre dois tempos, fique com o **menor**. No desenvolvimento a animação parece rápida, porque você olha para ela. Quem usa está esperando que acabe.

## Ida e volta diferentes

Vários widgets do Flutter aceitam um **`AnimationStyle`**, com ida e volta separadas:

```dart abrir_filtros.dart
import 'package:material_ui/material_ui.dart';

Future<void> abrirFiltros(BuildContext context) => showModalBottomSheet<void>(
  context: context,
  sheetAnimationStyle: const AnimationStyle(
    duration: Durations.medium2,
    curve: Easing.emphasizedDecelerate,
    reverseDuration: Durations.short4,
    reverseCurve: Easing.emphasizedAccelerate,
  ),
  builder: (_) => const Text('Filtros do acervo'),
);
```

Para uma lista de opções vista o dia inteiro, `AnimationStyle.noAnimation` desliga o movimento.

## Um pedaço do tempo

**`Interval`** espreme uma curva em uma parte da duração. Com ela, a mesma animação faz uma coisa depois da outra:

```dart
import 'package:flutter/animation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('só a segunda metade anda', () {
    const depois = Interval(0.5, 1, curve: Curves.easeOut);
    for (final t in [0.0, .25, .5, .75, 1.0]) {
      print('$t -> ${depois.transform(t).toStringAsFixed(2)}');
    }
  });
}
```

```text
0.0 -> 0.00
0.25 -> 0.00
0.5 -> 0.00
0.75 -> 0.68
1.0 -> 1.00
```

Na primeira metade não acontece nada. O artigo de [sequências](/conceitos/animacoes-em-sequencia-no-flutter) usa isso para montar uma entrada em etapas.

## A sua própria curva

Herde de `Curve` e responda uma pergunta: dado o tempo, onde estou? Esta anda **em degraus**, como o ponteiro de um relógio de parede:

```dart em_degraus.dart
import 'package:flutter/animation.dart';

class EmDegraus extends Curve {
  const EmDegraus(this.degraus);

  final int degraus;

  @override
  double transformInternal(double t) => (t * degraus).floor() / degraus;
}
```

```text
0.000 -> 0.0
0.125 -> 0.0
0.250 -> 0.25
0.375 -> 0.25
0.500 -> 0.5
0.625 -> 0.5
0.750 -> 0.75
0.875 -> 0.75
1.000 -> 1.0
```

Escreva `transformInternal`, e não `transform`. Quem chama é o `transform`, que garante as pontas: 0 dá 0, e 1 dá 1.

Para uma curva desenhada no Figma, copie os quatro números dela: `Cubic(0.2, 0, 0, 1)`. São os mesmos do `cubic-bezier` do CSS.

## Quem pediu menos movimento

Há pessoas para quem animação grande causa **enjoo**. Os dois sistemas têm um ajuste para isso, e o Flutter os trata de formas diferentes:

| Ajuste do aparelho | No `MediaQuery` | O que o Flutter faz sozinho |
| --- | --- | --- |
| Android: “Remover animações” | `disableAnimations` | Encurta as animações a 5% do tempo |
| iPhone: “Reduzir movimento” | `reduceMotion` | **Nada** |

O iPhone não pede para apagar tudo: pede para trocar deslizamento por transparência. E isso é **com você**. Uma função resolve para o aplicativo todo:

```dart movimento.dart
import 'package:material_ui/material_ui.dart';

bool querMenosMovimento(BuildContext context) =>
    MediaQuery.disableAnimationsOf(context) ||
    MediaQuery.reduceMotionOf(context);

class Entrada extends StatelessWidget {
  const Entrada({super.key, required this.animacao, required this.child});

  final Animation<double> animacao;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final comTransparencia = FadeTransition(opacity: animacao, child: child);
    if (querMenosMovimento(context)) return comTransparencia;
    return SlideTransition(
      position: animacao.drive(
        Tween(begin: const Offset(0, .1), end: Offset.zero),
      ),
      child: comTransparencia,
    );
  }
}
```

```text
reduzir movimento desligado: desliza sim, transparência sim
reduzir movimento ligado: desliza não, transparência sim
```

> [!sim] Guarde os seus tempos em um lugar
>
> Três durações e três curvas, com nome, em um arquivo só. O aplicativo ganha um ritmo, e mudar é trocar uma linha.

> [!nao] Usar bounceOut em tudo
>
> O efeito de bola quicando é divertido uma vez. Em um menu aberto vinte vezes ao dia, ele vira espera.

> [!atencao] Veja em câmera lenta
>
> No DevTools há o botão **Slow Animations**, que deixa tudo cinco vezes mais lento. É a melhor forma de achar o salto no início ou o tranco no fim. No código, o mesmo vem de `timeDilation = 5`.
