> [!definicao]
>
> Uma **animação em sequência** é um conjunto de movimentos com **hora marcada**: primeiro a capa, depois o título, por último o botão. No Flutter, ela se faz com **um** controlador, que conta o tempo todo, e um **`Interval`** para cada peça, que diz de quando até quando ela anda.

> [!analogia] A queima de fogos programada
>
> No réveillon, ninguém corre pela praia acendendo pavios. Há **um relógio** e uma folha: “aos 0 s, vermelhos; aos 4 s, dourados; aos 6 s, os dois juntos”. Se o relógio para, tudo para. Se é preciso encurtar o espetáculo, basta o relógio andar mais depressa: as proporções continuam. Um pavio por pessoa daria em confusão.

```animacao
queima-de-fogos-fl
```

## O erro que quase todos cometem

A primeira ideia é encadear esperas:

```dart encadeado.dart
import 'package:flutter/animation.dart';

Future<void> entrar(
  AnimationController capa,
  AnimationController titulo,
  AnimationController botao,
) async {
  await capa.forward();
  await Future<void>.delayed(const Duration(milliseconds: 100));
  await titulo.forward();
  await botao.forward();
}
```

São três objetos para criar e descartar. A volta teria de ser escrita de novo, ao contrário. Se a pessoa sair no meio, o código segue rodando sobre controladores já descartados. E as peças entram **uma depois da outra**, com um tranco entre elas.

## Uma folha de horários

Escreva os tempos em **milissegundos**, como em uma partitura, e deixe a conta de 0 a 1 para uma classe pequena:

```dart partitura.dart
import 'package:flutter/animation.dart';

class Partitura {
  const Partitura(this.total);

  final Duration total;

  /// Uma fatia do tempo, em milissegundos.
  Animation<double> trecho(
    Animation<double> relogio, {
    required int de,
    required int ate,
    Curve curva = Curves.easeOut,
  }) {
    final fim = total.inMilliseconds;
    assert(de < ate && ate <= fim, 'trecho $de a $ate não cabe em $fim ms');
    return relogio.drive(
      CurveTween(curve: Interval(de / fim, ate / fim, curve: curva)),
    );
  }
}
```

```dart boas_vindas.dart
import 'package:material_ui/material_ui.dart';

import 'partitura.dart';

class BoasVindas extends StatefulWidget {
  const BoasVindas({super.key, required this.aoEntrar});

  final VoidCallback aoEntrar;

  @override
  State<BoasVindas> createState() => _BoasVindasState();
}

class _BoasVindasState extends State<BoasVindas>
    with SingleTickerProviderStateMixin {
  static const _partitura = Partitura(Duration(milliseconds: 900));

  late final _relogio = AnimationController(
    vsync: this,
    duration: _partitura.total,
  );

  late final _capa = _partitura.trecho(_relogio, de: 0, ate: 400);
  late final _titulo = _partitura.trecho(_relogio, de: 200, ate: 600);
  late final _botao = _partitura.trecho(_relogio, de: 500, ate: 900);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.reduceMotionOf(context)) {
      _relogio.value = 1;
    } else if (_relogio.isDismissed) {
      _relogio.forward();
    }
  }

  @override
  void dispose() {
    _relogio.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    mainAxisAlignment: MainAxisAlignment.center,
    spacing: 16,
    children: [
      _SobeEAparece(_capa, child: const Icon(Icons.menu_book, size: 96)),
      _SobeEAparece(_titulo, child: const Text('Bem-vinda ao Sebinho')),
      _SobeEAparece(
        _botao,
        child: FilledButton(
          onPressed: widget.aoEntrar,
          child: const Text('Ver o acervo'),
        ),
      ),
    ],
  );
}

class _SobeEAparece extends StatelessWidget {
  const _SobeEAparece(this.andamento, {required this.child});

  final Animation<double> andamento;
  final Widget child;

  @override
  Widget build(BuildContext context) => FadeTransition(
    opacity: andamento,
    child: SlideTransition(
      position: andamento.drive(
        Tween(begin: const Offset(0, .3), end: Offset.zero),
      ),
      child: child,
    ),
  );
}
```

A folha se lê sozinha: a capa vai de 0 a 400 ms, o título de 200 a 600, o botão de 500 a 900. Veja a transparência de cada um, em porcentagem:

```text
tempo      capa  título   botão
  0 ms     0       0       0
150 ms    54       0       0
300 ms    91      38       0
450 ms   100      81       0
600 ms   100     100      38
750 ms   100     100      81
900 ms   100     100     100
```

Aos 300 ms, a capa está quase inteira, e o título já começou. Essa **sobreposição** é o que une as peças. Sem ela, parecem três avisos separados.

E, de graça, vieram a volta (`_relogio.reverse()`), a pausa e a versão sem movimento, que é só colocar o relógio no fim.

## Em cascata, na lista

Para uma lista aparecer linha a linha, a fatia sai da posição de cada item:

```dart cascata.dart
import 'dart:math';

import 'package:flutter/animation.dart';

import 'partitura.dart';

class Cascata {
  Cascata({this.passo = 40, this.cada = 250, this.maximo = 8});

  /// Atraso entre um item e o seguinte, em milissegundos.
  final int passo;

  /// Quanto dura a entrada de cada item.
  final int cada;

  /// Do oitavo em diante, todos entram juntos.
  final int maximo;

  late final partitura = Partitura(
    Duration(milliseconds: passo * (maximo - 1) + cada),
  );

  Animation<double> doItem(Animation<double> relogio, int indice) {
    final de = min(indice, maximo - 1) * passo;
    return partitura.trecho(relogio, de: de, ate: de + cada);
  }
}
```

```text
A cascata inteira leva 530 ms, com 8 itens ou com 800.
Aos 200 ms, em %:
[94, 82, 66, 47, 25, 0, 0, 0, 0, 0]
```

O limite não é enfeite. Sem ele, o item de número cem esperaria 100 × 40 = 4.000 ms: **quatro segundos** de tela em branco.

Mais uma regra: a cascata toca **uma vez**, na chegada da lista. Linha que aparece por causa da rolagem já entra pronta. Com `ListView.builder`, a linha é montada de novo sempre que volta à tela. Como todas olham para o mesmo relógio, que já chegou ao fim, nenhuma repete a entrada.

## Esperar o fim

Para agir quando a sequência acabar, use o próprio `forward`:

```dart depois.dart
import 'package:flutter/widgets.dart';

Future<void> tocarEntao(
  AnimationController relogio,
  VoidCallback depois,
) async {
  try {
    await relogio.forward().orCancel;
    depois();
  } on TickerCanceled {
    // A pessoa saiu antes do fim. Não há nada a fazer.
  }
}
```

Sem o `.orCancel`, uma saída no meio deixaria esse `await` esperando para sempre.

> [!sim] Comece pela sobreposição de metade
>
> Cada peça entra quando a anterior está pela metade. Ajuste daí. E mantenha a soma abaixo de um segundo.

> [!nao] Segurar o toque até acabar
>
> A pessoa que já conhece a tela quer tocar logo. Deixe os botões funcionarem desde o primeiro quadro.

> [!atencao] Quando a sequência vira roteiro
>
> Se há personagens, cenas e dezenas de tempos, o código deixa de ser o lugar certo. Aí vale uma animação [feita em um programa de desenho](/conceitos/lottie-e-rive-no-flutter), com o Flutter só apertando o play.
