> [!definicao]
>
> A tela se atualiza em batidas regulares: 60 por segundo nos celulares comuns, 90 ou 120 em muitos outros. Cada desenho entregue a ela é um **quadro**. A 60 batidas, sobram **16,7 milissegundos** entre uma e outra, e o quadro precisa ficar pronto nesse intervalo. Quando não fica, a tela repete o anterior, e a pessoa vê um soluço, chamado de **jank**.

> [!analogia] Pular corda
>
> A corda gira sempre no mesmo ritmo. Ela não espera ninguém. Se você está com os dois pés no ar na hora certa, passa. Se atrasou **um tiquinho**, a corda bate no tornozelo, e não existe “quase passou”: é preciso esperar a **próxima volta**. E quando alguém acelera a corda, quem pulava com folga começa a tropeçar, sem ter mudado nada.

```animacao
corda-no-compasso-fl
```

## Quanto tempo há

| Tela | Batidas por segundo | Prazo de cada quadro |
| --- | --- | --- |
| Comum | 60 | 16,7 ms |
| Intermediária | 90 | 11,1 ms |
| De alta taxa | 120 | 8,3 ms |

O atraso não é cobrado em milissegundos, e sim em **voltas da corda**. Um quadro de 17 ms não aparece 0,3 ms depois. Ele perde a batida e espera a seguinte. Vamos contar as batidas perdidas em uma rolagem da lista de livros:

```dart quadros.dart
/// Quantas batidas da tela passam sem quadro novo.
int perdidas(double ms, int porSegundo) =>
    ((ms * porSegundo / 1000).ceil() - 1).clamp(0, 999);

void main() {
  const rolagem = [6.0, 7.1, 17.0, 7.8, 41.0, 6.5]; // ms de cada quadro

  for (final porSegundo in [60, 90, 120]) {
    var total = 0;
    for (final ms in rolagem) {
      total += perdidas(ms, porSegundo);
    }
    final prazo = (1000 / porSegundo).toStringAsFixed(1);
    print('$porSegundo por segundo, prazo de $prazo ms: $total perdidas');
  }

  final media = rolagem.reduce((a, b) => a + b) / rolagem.length;
  print('média: ${media.toStringAsFixed(1)} ms');
}
```

```text
60 por segundo, prazo de 16.7 ms: 3 perdidas
90 por segundo, prazo de 11.1 ms: 4 perdidas
120 por segundo, prazo de 8.3 ms: 6 perdidas
média: 14.2 ms
```

Os tempos são inventados, e as contas, reais. Duas lições saem daí:

- A **média** cabe no prazo de 60 e esconde o quadro de 41 ms, que é o que a pessoa sentiu.
- O **mesmo código** perde mais batidas na tela mais rápida. O celular novo não perdoa mais. Ele cobra mais.

## Duas threads, um quadro

Uma **thread** é uma fila de trabalho que anda ao mesmo tempo que as outras. O Flutter divide o quadro entre duas:

| Thread | O que faz | O que costuma pesar |
| --- | --- | --- |
| **UI** | Roda o seu Dart: `build`, layout e a lista de ordens de pintura | Conta longa, reconstrução grande, lista inteira montada |
| **Raster** | Recebe as ordens e fala com a **GPU**, o chip que pinta | Desfoque, transparência em grupo, recorte, imagem enorme |

Elas trabalham em **revezamento**: enquanto a de raster pinta o quadro 7, a de UI já monta o 8. Por isso cada uma tem o seu próprio prazo de 16 ms. A pressa vale para as duas, porque um quadro que gasta 15 ms em cada só chega aos olhos 30 ms depois do toque. Quando a resposta ao dedo importa, a documentação do Flutter sugere mirar em 8 ms para cada uma.

Existem outras duas. A **thread de plataforma** é a principal do Android ou do iPhone, onde rodam os plugins. A de **entrada e saída** cuida de leituras demoradas.

A distinção vale ouro na hora de consertar. Se a de UI estourou, o culpado está no Dart, e se resolve com [menos reconstrução](/conceitos/reconstrucoes-desnecessarias-no-flutter) ou com um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter). Se foi a de raster, procure [camadas caras](/conceitos/opacidade-recortes-e-camadas-caras-no-flutter). Trocar um remédio pelo outro não faz efeito.

## O que cabe no prazo

Tudo o que o seu código faz **sem `await`** gasta do prazo da thread de UI. Este toque trava a tela, embora pareça inocente:

```dart
import 'package:material_ui/material_ui.dart';

typedef Livro = ({String titulo, int ano, int emprestimos});

Widget botaoDeOrdenar(List<Livro> acervo, void Function(List<Livro>) mostrar) {
  return TextButton(
    onPressed: () {
      // Com 40 mil livros, a tela fica parada até isto acabar.
      final copia = [...acervo]
        ..sort((a, b) => b.emprestimos.compareTo(a.emprestimos));
      mostrar(copia);
    },
    child: const Text('Mais emprestados'),
  );
}
```

Escrever `async` na função não muda nada: o `sort` continua na mesma thread. O `await` só libera a tela enquanto se **espera** algo de fora, como a rede. O motivo está em [o event loop do Dart](/conceitos/o-event-loop-do-dart).

## Vigiar os próprios quadros

O Flutter conta quanto cada quadro levou. O **`addTimingsCallback`** entrega essas medidas em lotes, como objetos **`FrameTiming`**. Com eles, um vigia de poucas linhas:

```dart vigia_de_quadros.dart
import 'package:flutter/scheduler.dart';

/// Conta os quadros lentos e guarda o pior de cada thread.
class VigiaDeQuadros {
  VigiaDeQuadros({required double batidasPorSegundo})
    : prazo = Duration(microseconds: 1000000 ~/ batidasPorSegundo);

  final Duration prazo;
  int total = 0;
  int lentosNaUi = 0;
  int lentosNoRaster = 0;
  Duration piorUi = Duration.zero;
  Duration piorRaster = Duration.zero;

  void ligar() => SchedulerBinding.instance.addTimingsCallback(anotar);
  void desligar() => SchedulerBinding.instance.removeTimingsCallback(anotar);

  void anotar(List<FrameTiming> quadros) {
    for (final q in quadros) {
      total++;
      if (q.buildDuration > prazo) lentosNaUi++;
      if (q.rasterDuration > prazo) lentosNoRaster++;
      if (q.buildDuration > piorUi) piorUi = q.buildDuration;
      if (q.rasterDuration > piorRaster) piorRaster = q.rasterDuration;
    }
  }

  @override
  String toString() =>
      '$total quadros, prazo de ${prazo.inMicroseconds / 1000} ms\n'
      'UI:     $lentosNaUi lentos, pior de ${piorUi.inMilliseconds} ms\n'
      'raster: $lentosNoRaster lentos, pior de ${piorRaster.inMilliseconds} ms';
}
```

Aqui o vigia recebe quatro quadros escritos à mão, para conferir a conta sem celular:

```dart
import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';

import 'vigia_de_quadros.dart';

FrameTiming quadro({required int ui, required int raster}) => FrameTiming(
  vsyncStart: 0,
  buildStart: 0,
  buildFinish: ui * 1000,
  rasterStart: ui * 1000,
  rasterFinish: (ui + raster) * 1000,
  rasterFinishWallTime: 0,
);

void main() {
  test('separa o que atrasou na UI do que atrasou no raster', () {
    final vigia = VigiaDeQuadros(batidasPorSegundo: 60)
      ..anotar([
        quadro(ui: 5, raster: 4),
        quadro(ui: 28, raster: 5),
        quadro(ui: 6, raster: 19),
        quadro(ui: 7, raster: 6),
      ]);
    print(vigia);
  });
}
```

```text
4 quadros, prazo de 16.666 ms
UI:     1 lentos, pior de 28 ms
raster: 1 lentos, pior de 19 ms
```

O número de batidas não se adivinha. Ele vem de `View.of(context).display.refreshRate`. E no modo de desenvolvimento essas medidas não valem nada: ligue o vigia em [modo profile](/conceitos/modo-profile-e-aparelho-fraco-no-flutter). Para guardar medidas de quem já usa o aplicativo, veja [performance nos aparelhos dos usuários](/conceitos/performance-nos-aparelhos-dos-usuarios-no-flutter).

## A tela parada não gasta

O Flutter só desenha quando algo muda: um toque, uma animação, um dado que chegou. Uma tela de leitura parada produz **zero** quadros. Por isso “estamos a 3 quadros por segundo” pode ser ótima notícia. O que se procura não é um número alto de quadros. É que **nenhum** dos necessários se atrase.

> [!sim] Mire abaixo do prazo
>
> O celular do cliente é mais lento que o seu, esquenta e divide o processador com outros aplicativos. Um quadro de 15 ms na sua mesa já é um quadro perdido na rua.

> [!nao] Baixar a régua para 30 quadros
>
> Metade dos quadros parece meia solução, e a rolagem fica borrada e pesada. Vale mais desenhar menos coisas, no ritmo certo.

> [!atencao] O iPhone precisa de uma permissão para passar de 60
>
> Nos iPhones com tela de 120, o aplicativo só usa a taxa cheia se o `Info.plist` tiver `CADisableMinimumFrameDurationOnPhone` como `true`. Os projetos novos do Flutter já vêm com essa linha. Em um projeto antigo, confira.
