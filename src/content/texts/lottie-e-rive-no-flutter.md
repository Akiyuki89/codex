> [!definicao]
>
> **Lottie** e **Rive** tocam animações feitas por quem desenha, em um programa próprio, sem que ninguém as reescreva em Dart. Um arquivo **Lottie** é um **filme**: vai do começo ao fim. Um arquivo **Rive** é um **boneco articulado**: ele tem estados e reage ao que o aplicativo manda.

> [!analogia] O filme e a marionete
>
> No **filme**, tudo já foi decidido: você aperta o play, pausa, volta e muda a velocidade. O ator nunca vai olhar para o lado porque você chegou. A **marionete** está ali agora. Puxe um fio, e ela acena. Puxe outro, e ela se senta. Quem a construiu decidiu **que movimentos existem**, e quem segura os fios decide **quando**. Lottie é o filme, e Rive é a marionete.

```animacao
filme-e-marionete-fl
```

## Qual escolher

| | Lottie | Rive |
| --- | --- | --- |
| Nasce em | After Effects e outros editores | Editor próprio do Rive |
| Arquivo | `.json` ou `.lottie` | `.riv` |
| Reage ao aplicativo | Pouco: você controla o tempo | Sim: estados e valores |
| Bom para | Confirmação, tela sem resultado, espera | Mascote, botão vivo, medidor |
| No Flutter | Pacote `lottie`, da comunidade, todo em Dart | Pacote `rive`, oficial, com parte nativa |

Se a animação só precisa **tocar**, Lottie resolve com menos peças. Se ela precisa **responder**, Rive. E, se for um ícone que gira ou um cartão que desliza, nenhum dos dois: o próprio Flutter faz.

## Lottie

```bash
flutter pub add lottie
```

Ponha o arquivo em uma pasta e a declare no `pubspec.yaml`:

```yaml pubspec.yaml
flutter:
  assets:
    - animacoes/
```

Tocar sem parar, na tela de busca sem resultado:

```dart nada_encontrado.dart
import 'package:lottie/lottie.dart';
import 'package:material_ui/material_ui.dart';

class NadaEncontrado extends StatelessWidget {
  const NadaEncontrado({super.key});

  @override
  Widget build(BuildContext context) => Column(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      Lottie.asset(
        'animacoes/estante_deserta.json',
        height: 160,
        animate: !MediaQuery.reduceMotionOf(context),
        errorBuilder: (_, _, _) => const Icon(Icons.search_off, size: 96),
      ),
      const Text('Nenhum livro com esse nome.'),
    ],
  );
}
```

O **`errorBuilder`** é o plano B: se o arquivo faltar ou vier estragado, aparece um ícone, e não um quadrado vermelho.

### Com o controle na mão

Na confirmação da reserva, a animação toca **uma vez**, e só depois a tela segue. Passe o seu [`AnimationController`](/conceitos/animationcontroller-no-flutter). O arquivo diz quanto dura:

```dart confirmacao.dart
import 'package:lottie/lottie.dart';
import 'package:material_ui/material_ui.dart';

class Confirmacao extends StatefulWidget {
  const Confirmacao({super.key, required this.filme, required this.aoTerminar});

  final LottieProvider filme;
  final VoidCallback aoTerminar;

  @override
  State<Confirmacao> createState() => _ConfirmacaoState();
}

class _ConfirmacaoState extends State<Confirmacao>
    with SingleTickerProviderStateMixin {
  late final _controle = AnimationController(vsync: this)
    ..addStatusListener((estado) {
      if (estado.isCompleted) widget.aoTerminar();
    });

  @override
  void dispose() {
    _controle.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => LottieBuilder(
    lottie: widget.filme,
    controller: _controle,
    onLoaded: (composicao) => _controle
      ..duration = composicao.duration
      ..forward(from: 0),
  );
}
```

O filme entra como `LottieProvider`: `AssetLottie('animacoes/reservado.json')` no aplicativo, e um de memória no teste. Escrevemos à mão um arquivo mínimo, com um quadrado que gira por um segundo, e o entregamos a essa tela em um teste:

```text
o arquivo: 1000 ms, 30 quadros por segundo, 499 bytes
aos 500 ms, terminou: não
aos 1.100 ms, terminou: sim
```

Um arquivo de verdade tem de dezenas a centenas de kilobytes. Acima disso, peça a quem desenhou para conferir se há **fotos embutidas**: elas tiram toda a vantagem do vetor.

O Lottie não aceita tudo que o After Effects faz. Antes de aprovar o desenho, confira a lista de recursos do projeto, que é a mesma do Lottie para Android.

## Rive

O pacote traz uma parte nativa, que precisa ser ligada uma vez, no começo:

```bash
flutter pub add rive
```

```dart main.dart
import 'package:flutter/widgets.dart';
import 'package:rive/rive.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final inicio = await RiveNative.init();
  final podeUsarRive = inicio is! RiveNativeInitFailed;
  runApp(Text('Rive: $podeUsarRive', textDirection: TextDirection.ltr));
}
```

O mascote do Sebinho é uma coruja que fica **contente** conforme a pessoa cumpre a meta de leitura. No editor do Rive, quem desenha cria os movimentos e uma lista de **valores** com nome, como `progresso` e `comemorar`. O aplicativo só muda esses valores:

```dart coruja.dart
import 'package:flutter/widgets.dart';
import 'package:rive/rive.dart';

class Coruja extends StatefulWidget {
  const Coruja({super.key, required this.progresso});

  /// De 0 a 100.
  final double progresso;

  @override
  State<Coruja> createState() => _CorujaState();
}

class _CorujaState extends State<Coruja> {
  late final _arquivo = FileLoader.fromAsset(
    'animacoes/coruja.riv',
    riveFactory: Factory.rive,
  );
  ViewModelInstance? _valores;

  void _aplicar() {
    _valores?.number('progresso')?.value = widget.progresso;
    if (widget.progresso >= 100) _valores?.trigger('comemorar')?.trigger();
  }

  @override
  void didUpdateWidget(Coruja antiga) {
    super.didUpdateWidget(antiga);
    if (antiga.progresso != widget.progresso) _aplicar();
  }

  @override
  void dispose() {
    _arquivo.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RiveWidgetBuilder(
    fileLoader: _arquivo,
    onLoaded: (pronto) {
      _valores = pronto.controller.viewModelInstance;
      _aplicar();
    },
    builder: (_, estado) => switch (estado) {
      RiveLoading() || RiveFailed() => const SizedBox(height: 160),
      RiveLoaded() => RiveWidget(controller: estado.controller, fit: Fit.contain),
    },
  );
}
```

O programa não diz “mexa a asa esquerda”. Ele diz “o progresso é 80”, e o arquivo sabe o que isso significa. Quem desenha pode mudar a coruja inteira sem tocar no Dart, desde que os **nomes** continuem iguais. Combine-os por escrito.

Tutoriais antigos mostram `RiveAnimation.asset` e `SMIBool`. Isso é da versão 0.13, e o pacote foi reescrito desde então.

## O custo

Uma animação que toca é uma tela que nunca descansa: o processador gráfico trabalha a cada quadro. Quatro cuidados:

- **Uma por vez.** Dez linhas de lista com dez animações é o caminho para o celular esquentar.
- **Pare a escondida.** Fora da vista, ela não deve tocar.
- **`renderCache`**, no Lottie, guarda os quadros já desenhados: gasta mais memória e menos processador. É bom para uma animação pequena que se repete.
- **`frameRate`**, no Lottie, já vem na taxa do arquivo, em geral 30 quadros. Deixe assim. `FrameRate.max` usa os 120 da tela e quase nunca se nota.

> [!sim] Tenha a versão parada
>
> Uma imagem do quadro final serve para quem pediu menos movimento, para quando o arquivo falha e para o teste de tela.

> [!nao] Prender a pessoa no show
>
> Dois segundos de confete antes de liberar o botão são bonitos na primeira reserva. Na décima, são uma porta trancada.

> [!atencao] Confira a licença do arquivo
>
> Sites de animação misturam licenças gratuitas, pagas e que exigem crédito. Guarde o endereço e a licença junto do arquivo, no repositório.
