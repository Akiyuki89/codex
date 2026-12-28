> [!definicao]
>
> Quando uma peça se mexe, dois trabalhos podem se espalhar pela tela: **montar** de novo e **pintar** de novo. Contra o primeiro, a parte parada precisa ser **o mesmo objeto**: `const`, ou um `child` recebido pronto. Contra o segundo, existe o **`RepaintBoundary`**, que dá a uma parte da tela uma folha de desenho própria.

> [!analogia] As transparências sobre o mapa
>
> O professor quer mostrar a viagem de um navio. Se ele desenhar o navio **no papel do mapa**, a cada passo terá de redesenhar o mapa. Então ele põe uma **folha transparente** por cima e desenha o navio nela. Para mover o navio, troca só a folha de cima. O mapa ficou pronto na segunda-feira e dura o mês. Mas ele não usa uma folha para cada cidade: cem folhas empilhadas ficam pesadas, e a luz mal atravessa.

```animacao
folhas-sobre-o-mapa-fl
```

## O caso

A tela de retirada do Sebinho mostra uma estante desenhada, com centenas de lombadas, e uma setinha que gira enquanto o livro é separado. A estante é um [`CustomPainter`](/conceitos/custompainter-no-flutter) parado. Só a setinha anda.

```dart estante.dart
import 'dart:math';

import 'package:flutter/widgets.dart';

int pinturasDaEstante = 0; // só para contar

class PintorDaEstante extends CustomPainter {
  const PintorDaEstante();

  @override
  void paint(Canvas canvas, Size size) {
    pinturasDaEstante++;
    final sorte = Random(8);
    final tinta = Paint();
    for (var y = 0.0; y < size.height; y += 60) {
      for (var x = 0.0; x < size.width; x += 9) {
        tinta.color = Color.fromARGB(255, 90 + sorte.nextInt(120), 60, 40);
        canvas.drawRect(
          Rect.fromLTWH(x, y + sorte.nextInt(14), 8, 50),
          tinta,
        );
      }
    }
  }

  @override
  bool shouldRepaint(PintorDaEstante antigo) => false;
}
```

O `shouldRepaint` responde `false`, sempre. Parece que a estante nunca será repintada. Guarde essa ideia.

## Versão 1: tudo dentro do builder

```dart retirada_1.dart
import 'package:material_ui/material_ui.dart';

import 'estante.dart';

class Retirada1 extends StatelessWidget {
  const Retirada1({super.key, required this.giro});

  final Animation<double> giro;

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: giro,
    builder: (context, _) => Stack(
      alignment: Alignment.center,
      children: [
        CustomPaint(painter: PintorDaEstante(), size: Size.infinite),
        Card(
          child: ListTile(
            title: Text('Separando Iracema'),
            subtitle: Text('Balcão 2, até as 18h'),
            trailing: Transform.rotate(
              angle: giro.value * 6.28,
              child: Icon(Icons.autorenew),
            ),
          ),
        ),
      ],
    ),
  );
}
```

O `builder` roda a **cada quadro** da animação e cria tudo de novo: a pilha, a estante, o cartão, os textos.

## Versão 2: separar o que não se mexe

```dart retirada_2.dart
import 'package:material_ui/material_ui.dart';

import 'estante.dart';

class Retirada2 extends StatelessWidget {
  const Retirada2({super.key, required this.giro});

  final Animation<double> giro;

  @override
  Widget build(BuildContext context) => Stack(
    alignment: Alignment.center,
    children: [
      const CustomPaint(painter: PintorDaEstante(), size: Size.infinite),
      Card(
        child: ListTile(
          title: const Text('Separando Iracema'),
          subtitle: const Text('Balcão 2, até as 18h'),
          trailing: Giratorio(giro: giro, child: const Icon(Icons.autorenew)),
        ),
      ),
    ],
  );
}

class Giratorio extends StatelessWidget {
  const Giratorio({super.key, required this.giro, required this.child});

  final Animation<double> giro;
  final Widget child;

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: giro,
    child: child, // montado uma vez, e devolvido pronto a cada quadro
    builder: (context, pronto) =>
        Transform.rotate(angle: giro.value * 6.28, child: pronto),
  );
}
```

O `AnimatedBuilder` desceu até **em volta da setinha**. O que não depende da animação ficou fora do `builder`, ou entrou pelo `child`.

## Versão 3: uma folha só para quem gira

```dart retirada_3.dart
import 'package:material_ui/material_ui.dart';

import 'estante.dart';
import 'retirada_2.dart';

class Retirada3 extends StatelessWidget {
  const Retirada3({super.key, required this.giro});

  final Animation<double> giro;

  @override
  Widget build(BuildContext context) => Stack(
    alignment: Alignment.center,
    children: [
      const CustomPaint(painter: PintorDaEstante(), size: Size.infinite),
      Card(
        child: ListTile(
          title: const Text('Separando Iracema'),
          subtitle: const Text('Balcão 2, até as 18h'),
          trailing: RepaintBoundary(
            child: Giratorio(giro: giro, child: const Icon(Icons.autorenew)),
          ),
        ),
      ),
    ],
  );
}
```

## O placar

Sessenta quadros de animação em cada versão. As montagens foram contadas com a `debugOnRebuildDirtyWidget`, e as pinturas, com a **`debugOnProfilePaint`**, que avisa cada peça pintada:

```text
                          montagens  pinturas  da estante
1. tudo no builder             2160      1500          60
2. const e child                 60      1500          60
3. mais RepaintBoundary          60       360           0
```

- Da **1 para a 2**, sumiram as montagens inúteis. Sobrou uma por quadro: a do próprio `AnimatedBuilder`.
- Repare na última coluna. Mesmo com a versão 2, a estante foi **pintada 60 vezes**, com o `shouldRepaint` jurando `false`.
- Da **2 para a 3**, a estante parou de ser pintada.

Por que ela era pintada? O Flutter não apaga um pedacinho da tela. Ele refaz a **folha** inteira em que algo mudou, e a setinha e a estante estavam na mesma. O `shouldRepaint` só responde se o desenho mudou **por causa de um widget novo**. Ele não protege do vizinho.

Sem o contador, dá para ver a mesma coisa no [DevTools](/conceitos/flutter-devtools), com **Highlight repaints**. Na versão 2, a borda da tela inteira muda de cor sem parar. Na 3, só a da setinha.

## Quando pôr um RepaintBoundary

| Situação | Vale? |
| --- | --- |
| Algo pequeno anima sobre um fundo caro e parado | Sim, em volta do **que se mexe** |
| Desenho pesado que quase nunca muda, com vizinhos agitados | Sim, em volta **dele** |
| Itens de `ListView` e `GridView` | Já vem: cada item tem o seu |
| Páginas do `Navigator` | Já vem |
| Tela em que tudo muda junto | Não. Seria uma folha a mais, sempre refeita |
| “Por garantia”, em volta de cada botão | Não |

Cada folha ocupa memória e precisa ser juntada às outras no fim. Ponha uma, conte de novo e tire se o número não caiu. O próprio objeto dá um palpite: no Inspector, um `RenderRepaintBoundary` informa se está ajudando ou se quase sempre é repintado junto com o de fora.

## Função ou classe?

Quebrar um `build` grande em métodos, como `Widget _cabecalho()`, melhora a **leitura** e não muda o trabalho: o método roda toda vez que o `build` roda. Uma **classe** com construtor `const` pode ser pulada, lê só o estado que mostra e aparece com nome no DevTools.

A regra prática: virou um pedaço com nome próprio? Faça uma classe. O método fica para duas ou três linhas repetidas dentro da mesma peça.

> [!sim] Separe pelo ritmo
>
> Agrupe o que muda junto. O que gira a cada quadro, o que muda a cada segundo e o que nunca muda ficam em três peças. A divisão boa segue o relógio, e não o tamanho do arquivo.

> [!nao] Esperar que const conserte a pintura
>
> O `const` da estante evitou a montagem e não evitou nenhuma das 60 pinturas. São dois problemas, e cada um tem o seu remédio.

> [!atencao] Uma folha também vira foto
>
> O `RepaintBoundary` com uma `GlobalKey` pode ser salvo como imagem, com `toImage`. É assim que se compartilha o “cartão de leituras do ano” do Sebinho. Peça a imagem depois que o quadro terminou, e use um `pixelRatio` de 3 para ela não sair borrada.
