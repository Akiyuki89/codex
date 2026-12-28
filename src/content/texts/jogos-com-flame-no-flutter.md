> [!definicao]
>
> O **Flame** é um motor de jogos 2D que roda dentro do Flutter. Motor de jogos é um conjunto pronto do que quase todo jogo precisa: o laço que repete, as figuras, o som, o toque e a **colisão**, que é perceber que duas coisas se encostaram.

> [!analogia] O fliperama da lanchonete
>
> A tela do fliperama nunca fica parada. Muitas vezes por segundo, a máquina faz sempre as duas coisas: **anda** todo mundo um pouquinho e **desenha** tudo de novo. Se ninguém tocar no controle, ela continua, e as naves descem do mesmo jeito. Em um aplicativo comum é o contrário: a tela fica quieta até alguém tocar nela.

```animacao
fliperama-ligado-fl
```

## Preciso de um motor?

| O jogo | Caminho |
| --- | --- |
| palavras, cartas, tabuleiro, perguntas | **widgets comuns** e [animações](/conceitos/animacoes-implicitas-no-flutter) bastam |
| coisas se mexendo sozinhas, colisão, câmera | **Flame** |
| 3D, física pesada, time de arte | Unity, Godot ou Unreal |

A documentação do Flutter faz a mesma divisão. Jogos por turnos servem ao Flutter puro, e jogos em **tempo real** pedem um motor como o Flame.

Vamos fazer *Chuva de Livros*: livros caem da estante, e a pessoa arrasta uma cesta para pegá-los. Três no chão, e acabou.

## O laço e o dt

O Flame chama duas funções de cada peça, a cada quadro:

- **`update(dt)`**: anda. O `dt` é o tempo desde o quadro anterior, em segundos.
- **`render(canvas)`**: desenha.

O `dt` é a peça mais importante. Se o livro andasse "3 pontos por quadro", cairia duas vezes mais rápido em um celular de 120 quadros por segundo do que em um de 60. Com **velocidade vezes tempo**, os dois chegam ao chão juntos.

## As peças

```dart pecas.dart
import 'package:flame/collisions.dart';
import 'package:flame/components.dart';
import 'package:flame/events.dart';
import 'package:flutter/painting.dart';

import 'chuva_de_livros.dart';

class Livro extends RectangleComponent
    with HasGameReference<ChuvaDeLivros>, CollisionCallbacks {
  Livro({required Vector2 position, required this.velocidade})
    : super(
        position: position,
        size: Vector2(28, 36),
        anchor: Anchor.center,
        paint: Paint()..color = const Color(0xFF8D5B4C),
        children: [RectangleHitbox()], // a área que encosta
      );

  final double velocidade; // pontos por segundo

  @override
  void update(double dt) {
    super.update(dt);
    y += velocidade * dt;
    if (y > game.size.y) {
      removeFromParent();
      game.perderLivro();
    }
  }

  @override
  void onCollisionStart(Set<Vector2> intersectionPoints, PositionComponent other) {
    super.onCollisionStart(intersectionPoints, other);
    if (other is! Cesta) return;
    removeFromParent();
    game.pontos.value++;
  }
}

class Cesta extends RectangleComponent
    with HasGameReference<ChuvaDeLivros>, DragCallbacks {
  Cesta()
    : super(
        size: Vector2(90, 24),
        anchor: Anchor.center,
        paint: Paint()..color = const Color(0xFFC89B3C),
        children: [RectangleHitbox()],
      );

  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    position = Vector2(size.x / 2, size.y - 40);
  }

  @override
  void onDragUpdate(DragUpdateEvent event) {
    mover(x + event.localDelta.x);
  }

  void mover(double novoX) =>
      x = novoX.clamp(width / 2, game.size.x - width / 2);
}
```

- **`RectangleHitbox`** é a forma usada na conta de colisão. Pode ser menor que o desenho, o que deixa o jogo mais generoso.
- **`anchor: center`** faz a posição valer pelo meio da peça, e não pelo canto.
- **`removeFromParent`** é obrigatório. Livro que cai fora da tela e não é removido continua sendo calculado, e o jogo vai ficando lento.

## O jogo

```dart chuva_de_livros.dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame/game.dart';
import 'package:flutter/foundation.dart';

import 'pecas.dart';

class ChuvaDeLivros extends FlameGame with HasCollisionDetection {
  ChuvaDeLivros({Random? sorteio}) : _sorteio = sorteio ?? Random();

  static const telaDeFim = 'fim';

  final Random _sorteio;
  final pontos = ValueNotifier(0);
  final vidas = ValueNotifier(3);
  final cesta = Cesta();

  @override
  Future<void> onLoad() async {
    await add(cesta);
    await add(
      TimerComponent(period: 1, repeat: true, onTick: soltarLivro),
    );
  }

  void soltarLivro() {
    const borda = 30.0;
    final x = borda + _sorteio.nextDouble() * (size.x - 2 * borda);
    // Cada ponto deixa a queda um pouco mais rápida, até um teto.
    final velocidade = min(120.0 + pontos.value * 6, 360.0);
    add(Livro(position: Vector2(x, 0), velocidade: velocidade));
  }

  void perderLivro() {
    vidas.value--;
    if (vidas.value > 0) return;
    pauseEngine(); // o laço para
    overlays.add(telaDeFim);
  }

  void recomecar() {
    removeAll(children.whereType<Livro>());
    pontos.value = 0;
    vidas.value = 3;
    overlays.remove(telaDeFim);
    resumeEngine();
  }
}
```

O sorteio entra pelo construtor. Parece detalhe, e é o que torna o jogo testável: com `Random(1)`, a chuva é sempre a mesma.

## O placar é um widget

O jogo cabe em qualquer lugar da tela, com o **`GameWidget`**. Botões, textos e a tela de fim são widgets normais, com tema, tradução e leitor de tela:

```dart tela_do_jogo.dart
import 'package:flame/game.dart';
import 'package:material_ui/material_ui.dart';

import 'chuva_de_livros.dart';

class TelaDoJogo extends StatefulWidget {
  const TelaDoJogo({super.key});

  @override
  State<TelaDoJogo> createState() => _TelaDoJogoState();
}

class _TelaDoJogoState extends State<TelaDoJogo> {
  final _jogo = ChuvaDeLivros(); // fora do build: um jogo só

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: ValueListenableBuilder(
        valueListenable: _jogo.pontos,
        builder: (_, pontos, _) => Text('$pontos livros salvos'),
      ),
      actions: [
        ValueListenableBuilder(
          valueListenable: _jogo.vidas,
          builder: (_, vidas, _) => Padding(
            padding: const EdgeInsets.all(16),
            child: Text('Vidas: $vidas'),
          ),
        ),
      ],
    ),
    body: GameWidget(
      game: _jogo,
      overlayBuilderMap: {
        ChuvaDeLivros.telaDeFim: (context, ChuvaDeLivros jogo) => Center(
          child: FilledButton(
            onPressed: jogo.recomecar,
            child: const Text('Jogar de novo'),
          ),
        ),
      },
    ),
  );
}
```

O jogo vive em um **campo** do `State`. Criado dentro do `build`, ele recomeçaria do zero a cada reconstrução da tela.

Repare que o placar não redesenha o jogo, nem o jogo o placar. Só o texto que ouve o `ValueNotifier` é [reconstruído](/conceitos/reconstrucoes-desnecessarias-no-flutter).

## Jogar sem tela

Em um teste, quem gira a manivela do laço é você. Cada `update(1 / 60)` é um quadro. Um minuto de jogo passa em um instante:

```dart
import 'dart:math';

import 'package:flame/components.dart';
import 'package:flame_test/flame_test.dart';

import 'chuva_de_livros.dart';
import 'pecas.dart';

void main() {
  testWithGame<ChuvaDeLivros>(
    'uma partida',
    () => ChuvaDeLivros(sorteio: Random(1)),
    (jogo) async {
      Future<void> passar(double segundos, {bool seguindo = false}) async {
        for (var t = 0.0; t < segundos; t += 1 / 60) {
          final livros = jogo.children.whereType<Livro>();
          if (seguindo && livros.isNotEmpty) jogo.cesta.mover(livros.first.x);
          jogo.update(1 / 60);
          await jogo.ready();
        }
      }

      void placar(String quando) => print(
        '${quando.padRight(24)} pontos ${jogo.pontos.value}, '
        'vidas ${jogo.vidas.value}, parado: ${jogo.paused}',
      );

      print('tela de ${jogo.size.x.round()} por ${jogo.size.y.round()}');
      await passar(20, seguindo: true);
      placar('20 s pegando');

      jogo.removeAll(jogo.children.whereType<Livro>());
      jogo.cesta.mover(0); // longe do livro que vem
      jogo.add(Livro(position: Vector2(700, 0), velocidade: 6000));
      await passar(0.2);
      placar('um livro no chão');
    },
  );
}
```

```text
tela de 800 por 600
20 s pegando             pontos 17, vidas 3, parado: false
um livro no chão         pontos 17, vidas 2, parado: false
```

Dá para afirmar regras com isso: quantos pontos em vinte segundos, se a vida cai, se a dificuldade tem teto. O que **não** dá é saber se o jogo é divertido. Para isso, celular na mão de alguém.

## O que costuma pesar

- **Criar objetos a cada quadro.** Um `Paint()` ou um `Vector2` novo dentro do `update` ou do `render`, vezes cem peças, dá trabalho ao coletor de memória. Guarde em campos.
- **Muitas colisões.** Quem só cai não precisa conferir se encostou em outro que só cai. Marque essas áreas com `CollisionType.passive`: as passivas não se comparam entre si.
- **Uma figura por arquivo.** Junte os desenhos em uma imagem só, a **folha de sprites**, e desenhe pedaços dela.
- **Medir no emulador.** Jogo se mede em [profile, no aparelho fraco](/conceitos/modo-profile-e-aparelho-fraco-no-flutter). O orçamento de cada quadro é o [mesmo do resto do aplicativo](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter).

E pare o laço quando o aplicativo sai da frente. O Flame já faz isso de fábrica. Jogo rodando escondido esvazia a bateria.

O que falta para virar produto tem pacote próprio, mantido junto com o motor: `flame_audio` para som, `flame_tiled` para mapas feitos no editor Tiled e `flame_forge2d` para física de verdade.

> [!sim] Quando usar
>
> Jogos 2D com movimento contínuo, minijogos dentro de um aplicativo e brincadeiras que aproveitam o que o time já sabe de Flutter.

> [!nao] Quando não usar
>
> Jogos por turnos, que widgets resolvem com menos código, e jogos 3D, que pedem outro motor.

> [!atencao] Resumindo
>
> O fliperama nunca para: anda tudo, desenha tudo, de novo. Multiplique por dt, tire de cena o que saiu da tela e deixe o placar por conta dos widgets.
