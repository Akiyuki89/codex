> [!definicao]
>
> Alguns efeitos não se aplicam direto na tela. O celular precisa desenhar o grupo em uma **folha à parte**, aplicar o efeito nela e colar o resultado. O nome dessa operação é **`saveLayer`**. Ela gasta memória e obriga a **GPU** a parar o que fazia, mudar de folha e voltar. O tempo aparece na thread de **raster**, e não na do Dart.

> [!analogia] A colagem
>
> A turma está fazendo um painel. Quem escreve com caneta escreve **direto no painel**, e é rápido. Mas um aluno quer um recorte meio transparente. Ele pega **outra folha**, desenha, espera secar, recorta, leva até o painel e cola. Um recorte dá charme. Se cada uma das cem bandeirinhas do painel exigir folha, tesoura e cola, a turma perde o recreio.

```animacao
colagem-em-outra-folha-fl
```

## Um cartão com quatro folhas

O Sebinho mostra os livros fora de estoque **apagados**, com a capa de cantos redondos, uma faixa de vidro fosco e o título que some na ponta. Cada pedido do desenho virou o widget de mesmo nome:

```dart cartao_antes.dart
import 'dart:ui';

import 'package:material_ui/material_ui.dart';

class CartaoAntes extends StatelessWidget {
  const CartaoAntes({super.key, required this.titulo, required this.capa});

  final String titulo;
  final ImageProvider capa;

  @override
  Widget build(BuildContext context) => Opacity(
    opacity: 0.5, // 1: o cartão inteiro
    child: Row(
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(8),
          clipBehavior: Clip.antiAliasWithSaveLayer, // 2: o recorte
          child: Stack(
            alignment: Alignment.bottomCenter,
            children: [
              Image(image: capa, width: 60, height: 90, fit: BoxFit.cover),
              ClipRect(
                child: BackdropFilter( // 3: o vidro
                  filter: ImageFilter.blur(sigmaX: 6, sigmaY: 6),
                  child: const SizedBox(width: 60, height: 20),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: ShaderMask( // 4: o título que some
            shaderCallback: (area) => const LinearGradient(
              colors: [Colors.black, Colors.transparent],
              stops: [0.8, 1],
            ).createShader(area),
            child: Text(titulo, maxLines: 1, softWrap: false),
          ),
        ),
      ],
    ),
  );
}
```

## O mesmo cartão, direto no painel

```dart cartao_depois.dart
import 'package:material_ui/material_ui.dart';

class CartaoDepois extends StatelessWidget {
  const CartaoDepois({super.key, required this.titulo, required this.capa});

  final String titulo;
  final ImageProvider capa;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return Row(
      children: [
        DecoratedBox(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(8),
            image: DecorationImage(
              image: capa,
              fit: BoxFit.cover,
              opacity: 0.5, // a figura já é pintada clara
            ),
          ),
          child: const SizedBox(width: 60, height: 90),
        ),
        Expanded(
          child: Text(
            titulo,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(color: cores.onSurface.withValues(alpha: 0.5)),
          ),
        ),
      ],
    );
  }
}
```

| Efeito | Antes | Depois |
| --- | --- | --- |
| Apagar o cartão | `Opacity` no grupo | Transparência na figura e na cor do texto |
| Cantos redondos | Recorte com folha própria | A borda da própria `BoxDecoration` |
| Vidro fosco | `BackdropFilter` em cada item | Saiu: em 20 pontos de altura, ninguém notava |
| Título que some | `ShaderMask` | Reticências |

Contamos as folhas de uma tela com seis cartões:

```text
antes: opacidade 6, recorte 6, vidro 6, máscara 6, total 24
depois: opacidade 0, recorte 0, vidro 0, máscara 0, total 0
```

Vinte e quatro folhas por quadro, a cada passo da rolagem, contra nenhuma. O segundo cartão é mais curto, e quem olha as duas telas lado a lado sente falta só do vidro.

A mudança do vidro foi uma **conversa**, e não um truque. Efeito caro que ninguém percebe é a economia mais fácil de todas. Mostre os dois a quem desenhou a tela.

## Quando peça por peça dá errado

Há um motivo para o `Opacity` de grupo existir. Um selo **branco** sobre uma capa **escura**: se cada um fica meio transparente sozinho, a capa aparece **através** do selo. Pintamos os dois casos e lemos o brilho de um ponto do selo, de 0 (preto) a 255 (branco):

```text
o grupo inteiro  o selo ficou com 255
peça por peça    o selo ficou com 199
```

No segundo caso, o branco ficou cinza. A regra: **sem cruzamento, peça por peça; com cruzamento, o grupo, e a folha extra se justifica**. Uma por tela, sem culpa.

## Cada efeito e o seu substituto

| Você quer | Caro em quantidade | Mais leve |
| --- | --- | --- |
| Texto ou ícone claro | `Opacity` | Cor com `withValues(alpha: ...)` |
| Figura clara | `Opacity` | `opacity:` do próprio `Image` |
| Surgir ou sumir | `Opacity` com `setState` | `AnimatedOpacity`, `FadeTransition` |
| Esconder de vez | `Opacity(opacity: 0)` | Tire da árvore, ou `Visibility` |
| Cantos redondos | `ClipRRect` em volta | `borderRadius` da decoração |
| Recorte irregular parado | `ClipPath` a cada quadro | Figura já recortada |
| Sombra grande em cada item | `BoxShadow` com `blurRadius` enorme | `elevation` pequena, ou uma borda |
| Vidro sobre a lista que rola | `BackdropFilter` por item | **Um** só, na barra |

O recorte comum, sem folha extra, custa menos que a transparência e ainda assim custa. Evite **animar** com ele: em vez de um `ClipPath` que muda a cada quadro, anime a posição de algo já recortado.

## Vários vidros na mesma tela

Quando o desenho pede mais de um desfoque sobre o **mesmo fundo**, o Flutter pode aproveitar o trabalho. Ponha um `BackdropGroup` em volta e troque o construtor:

```dart vidros.dart
import 'dart:ui';

import 'package:flutter/widgets.dart';

class DoisVidros extends StatelessWidget {
  const DoisVidros({super.key, required this.topo, required this.base});

  final Widget topo;
  final Widget base;

  Widget _vidro(Widget filho) => ClipRect(
    child: BackdropFilter.grouped(
      filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
      child: filho,
    ),
  );

  @override
  Widget build(BuildContext context) => BackdropGroup(
    child: Column(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [_vidro(topo), _vidro(base)],
    ),
  );
}
```

O fundo é copiado uma vez para os dois. Só não os sobreponha: um vidro sobre o outro precisa ver o de baixo já desfocado, e o grupo não faz isso.

E o **recorte** em volta é obrigatório. Sem ele, o filtro vale para a tela inteira.

## Confirmar que é isto

1. A barra vermelha está no gráfico **de cima**, o de raster? Se está no de baixo, o caso é [reconstrução](/conceitos/reconstrucoes-desnecessarias-no-flutter).
2. Na aba Performance, em **More debugging options**, desligue uma camada de cada vez: recortes, opacidades, formas com sombra. Repita a ação. Se o tempo de raster despencar, achou a família.
3. Procure o widget dela no código e troque pela tabela acima.

> [!sim] Prefira o que já nasce certo
>
> `Card`, `Material`, `CircleAvatar` e `BoxDecoration` resolvem cantos e sombras sem folha extra. Recorte por fora é para o que eles não fazem.

> [!nao] Proibir Opacity no projeto
>
> Um cartão apagado, um aviso surgindo, uma tela que escurece: tudo bem. O problema é a **multiplicação**. Conte antes de proibir.

> [!atencao] O texto que some também pode custar
>
> `TextOverflow.fade` usa um degradê por cima do texto, do mesmo tipo do `ShaderMask`. Em uma linha de título, tanto faz. Em duzentas, `ellipsis` é mais leve e diz com clareza que há mais texto.
