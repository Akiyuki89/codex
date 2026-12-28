> [!definicao]
>
> O **`CustomPaint`** é um widget que oferece uma área para desenhar. O **`CustomPainter`** é a sua classe, que recebe a tela (**`Canvas`**) e o tamanho disponível, e dá as ordens: um arco aqui, uma linha ali. É o caminho para medidores, gráficos, assinaturas e formas que nenhum widget pronto oferece.

> [!analogia] O giz na calçada
>
> Você tem um pedaço de calçada e uma caixa de **giz**. Cada giz tem cor e grossura. Quem risca uma casa e depois um sol **em cima** dela cobre um pedaço da casa: na calçada, manda quem veio por último. E não dá para “mover o sol”. Se ele saiu do lugar, joga-se água e **desenha-se tudo de novo**. Parece trabalhoso, e o Flutter faz isso sessenta vezes por segundo.

```animacao
giz-na-calcada-fl
```

## Um medidor de leitura

A pessoa pôs uma meta: 24 livros no ano. Queremos um **anel** que se completa conforme ela lê.

```dart medidor.dart
import 'dart:math';

import 'package:flutter/widgets.dart';

class AnelDeLeitura extends CustomPainter {
  const AnelDeLeitura({
    required this.parte,
    required this.cor,
    required this.fundo,
    this.espessura = 12,
  });

  /// De 0 a 1.
  final double parte;
  final Color cor;
  final Color fundo;
  final double espessura;

  @override
  void paint(Canvas canvas, Size size) {
    final centro = size.center(Offset.zero);
    final raio = (size.shortestSide - espessura) / 2;
    final giz = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = espessura
      ..strokeCap = StrokeCap.round;

    canvas.drawCircle(centro, raio, giz..color = fundo);
    canvas.drawArc(
      Rect.fromCircle(center: centro, radius: raio),
      -pi / 2, // começa no alto
      2 * pi * parte.clamp(0, 1),
      false,
      giz..color = cor,
    );
  }

  @override
  bool shouldRepaint(AnelDeLeitura antigo) =>
      antigo.parte != parte ||
      antigo.cor != cor ||
      antigo.fundo != fundo ||
      antigo.espessura != espessura;
}
```

- **`Paint`** é o giz. `stroke` risca só o contorno, e `fill` preenche. A cor, a grossura e a ponta arredondada são dele.
- **A ordem importa.** O círculo cinza vem primeiro, e o arco colorido o cobre.
- **O raio desconta a grossura.** O traço fica metade para dentro e metade para fora da linha. Sem o desconto, ele passaria da borda.
- **Os ângulos** são em radianos, a partir das **três horas** do relógio, no sentido dos ponteiros. A volta inteira é `2 * pi`. Por isso o arco começa em `-pi / 2`: um quarto de volta para trás, no alto.

Pintamos o anel com 30% e com 75% e convertemos a imagem em letras, para você ver sem sair daqui. O `#` é a cor, e o ponto é o fundo:


```text
         ...+#######                       ...+#######
     +.......##########                +.......##########
   .....            #####            .....            #####
  ....                ####          ....                ####
 ...                   ####        ...                   ####
...+                    ####      ...+                    ####
...                     ####      ###                     ####
...                     ####      ###                      ###
...+                    ####      ####                    ####
 ...                    +##        ###                    ###
  ....                ....          ####                ####
   .....            .....            #####            #####
     +................+                ##################
        +..........+                      ############
```

## Pôr na tela

```dart cartao_da_meta.dart
import 'package:material_ui/material_ui.dart';

import 'medidor.dart';

class CartaoDaMeta extends StatelessWidget {
  const CartaoDaMeta({super.key, required this.lidos, required this.meta});

  final int lidos;
  final int meta;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return Semantics(
      label: 'Meta de leitura',
      value: '$lidos de $meta livros',
      child: ExcludeSemantics(
        child: CustomPaint(
          size: const Size.square(120),
          painter: AnelDeLeitura(
            parte: lidos / meta,
            cor: cores.primary,
            fundo: cores.surfaceContainerHighest,
          ),
          child: SizedBox.square(
            dimension: 120,
            child: Center(child: Text('$lidos')),
          ),
        ),
      ),
    );
  }
}
```

- As cores vêm do **tema** e entram pelo construtor. O pintor não tem `context`, e é bom assim: ele só conhece números e cores.
- O **`child`** fica por cima do desenho. O número do meio é um `Text` comum, que respeita a fonte da pessoa.
- Para o leitor de tela, um desenho é invisível. O **`Semantics`** diz em palavras o que o anel mostra.

O `CustomPaint` sem filho usa o `size`. Sem filho e sem `size`, ele tem **tamanho zero**, e nada aparece. É a primeira coisa a conferir quando o desenho some.

## Formas livres com Path

O **`Path`** é um traçado: vá até aqui, faça uma linha até ali, curve, feche. Esta é a fita que marca o livro separado:

```dart fita.dart
import 'package:flutter/widgets.dart';

class Fita extends CustomPainter {
  const Fita(this.cor);

  final Color cor;

  @override
  void paint(Canvas canvas, Size size) {
    final Size(width: l, height: a) = size;
    final forma = Path()
      ..lineTo(l, 0)
      ..lineTo(l, a)
      ..lineTo(l / 2, a * 0.8) // o recorte em V
      ..lineTo(0, a)
      ..close();
    canvas.drawPath(forma, Paint()..color = cor);
  }

  @override
  bool shouldRepaint(Fita antiga) => antiga.cor != cor;
}
```

```text
################
################
################
################
################
################
################
################
################
################
#####      #####
##            ##
```

Escreva sempre em **frações do tamanho** (`l / 2`, `a * 0.8`), e nunca em pontos fixos. Assim, a mesma fita serve em 20 ou em 200.

## Girar, mover e voltar

Para desenhar doze risquinhos em volta de um relógio, não calcule doze posições com seno e cosseno. **Gire a folha** e faça sempre o mesmo risco:

```dart
import 'dart:math';

import 'package:flutter/widgets.dart';

void marcas(Canvas canvas, Size size, Paint giz) {
  canvas.save();
  canvas.translate(size.width / 2, size.height / 2);
  final borda = size.shortestSide / 2;
  for (var hora = 0; hora < 12; hora++) {
    canvas.drawLine(Offset(0, -borda), Offset(0, -borda + 8), giz);
    canvas.rotate(2 * pi / 12);
  }
  canvas.restore();
}
```

O **`save`** guarda a posição da folha, e o **`restore`** volta a ela. Todo `save` pede um `restore`. Um esquecido entorta tudo que vier depois.

## Animar sem remontar

O anel deve crescer até o valor novo. O caminho óbvio é um `AnimatedBuilder` em volta, que cria um pintor por quadro. Há um melhor. O `CustomPainter` aceita um **`repaint`**, que é qualquer objeto que avisa mudanças:

```dart anel_animado.dart
import 'dart:math';

import 'package:flutter/widgets.dart';

class AnelAnimado extends CustomPainter {
  const AnelAnimado(this.parte, {required this.cor}) : super(repaint: parte);

  final Animation<double> parte;
  final Color cor;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawArc(
      (Offset.zero & size).deflate(6),
      -pi / 2,
      2 * pi * parte.value,
      false,
      Paint()
        ..color = cor
        ..style = PaintingStyle.stroke
        ..strokeWidth = 12,
    );
  }

  @override
  bool shouldRepaint(AnelAnimado antigo) =>
      antigo.parte != parte || antigo.cor != cor;
}
```

O valor é lido **dentro** do `paint`. A cada quadro, o Flutter pula a montagem e a medição, e só repinta. Contamos em uma animação de 30 quadros:

```text
montagens: 0
pinturas: 31
```

São os 30 quadros e a pintura do início. O `build` não foi chamado nenhuma vez.

## O que shouldRepaint decide

Quando o widget é refeito, o Flutter chega com um pintor novo e pergunta: “o desenho mudou?”. Compare **todos** os campos que o `paint` usa.

- Responder sempre `true` funciona, e repinta à toa.
- Esquecer um campo é pior: a cor do tema muda, e o anel continua na antiga.

O `shouldRepaint` não impede toda repintura. Um vizinho que muda, na mesma camada, pode levar o seu desenho junto. Se ele for pesado, isole-o com um [`RepaintBoundary`](/conceitos/const-divisao-de-widgets-e-repaintboundary-no-flutter).

## Toques no desenho

O `CustomPaint` sem filho recebe toques na área toda, inclusive nos cantos fora do anel. O `hitTest` afina isso, com a mesma geometria do desenho:

```dart
import 'package:flutter/widgets.dart';

abstract class SoNoAnel extends CustomPainter {
  Size get medida;
  double get espessura;

  @override
  bool hitTest(Offset ponto) {
    final longe = (ponto - medida.center(Offset.zero)).distance;
    final fora = medida.shortestSide / 2;
    return longe <= fora && longe >= fora - espessura;
  }
}
```

> [!sim] Conta fora, desenho dentro
>
> Calcule os pontos em funções puras, que se testam com números. Deixe no `paint` só as ordens de desenhar.

> [!nao] Criar objetos pesados no paint
>
> Decodificar imagem ou montar um `Path` de mil pontos a cada quadro trava. Prepare antes e guarde.

> [!atencao] Texto dentro do desenho
>
> Use o `TextPainter`: dê o texto e a direção, chame `layout()` e depois `paint(canvas, posicao)`. E prefira um `Text` por cima sempre que der. Ele cresce com a fonte da pessoa sem você fazer nada.
