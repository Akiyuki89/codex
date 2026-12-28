> [!definicao]
>
> Um **gesto** é um movimento do dedo com significado: tocar, segurar, arrastar, abrir a pinça. O **`GestureDetector`** envolve uma peça, observa os dedos sobre ela e chama a função do gesto que **reconheceu**.

> [!analogia] A campainha do programa de perguntas
>
> O apresentador começa a pergunta, e três participantes estão com a mão na campainha. Ninguém sabe ainda a resposta. À medida que a frase avança, um desiste, outro também, e o primeiro que tem **certeza** bate. Os outros recolhem a mão. Com o dedo é igual. Encostou: pode ser toque, toque longo ou arraste. O movimento é a pergunta, e cada reconhecedor é um participante.

```animacao
campainha-do-programa-fl
```

## Os gestos

```dart
import 'package:material_ui/material_ui.dart';

final capa = GestureDetector(
  onTap: () => print('abrir o livro'),
  onLongPress: () => print('mostrar opções'),
  child: const SizedBox(width: 80, height: 120, child: ColoredBox(color: Colors.teal)),
);
```

| Função | Quando chama |
| --- | --- |
| `onTap` | Encostou e soltou |
| `onDoubleTap` | Dois toques rápidos |
| `onLongPress` | Ficou meio segundo |
| `onHorizontalDragUpdate` | Arrasta para os lados; `detalhes.delta.dx` diz quanto |
| `onPanUpdate` | Arrasta para qualquer direção |
| `onScaleUpdate` | Dois dedos: `detalhes.scale` é o zoom |

Os que duram têm três momentos: `...Start`, `...Update` a cada movimento e `...End`, que traz a **velocidade** do dedo ao soltar.

Precisa de efeito visual no toque? Use [`InkWell`](/conceitos/botoes-e-toques-no-flutter). É um botão? Use um botão. O `GestureDetector` é para o resto.

## Arrastar uma peça

```dart marcador.dart
import 'package:material_ui/material_ui.dart';

class Marcador extends StatefulWidget {
  const Marcador({super.key});

  @override
  State<Marcador> createState() => _MarcadorState();
}

class _MarcadorState extends State<Marcador> {
  double _posicao = 0;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onHorizontalDragUpdate: (d) => setState(() => _posicao += d.delta.dx),
      onHorizontalDragEnd: (d) {
        final rapido = (d.primaryVelocity ?? 0).abs() > 700;
        print('parou em ${_posicao.round()}, ${rapido ? 'jogado' : 'pousado'}');
      },
      child: Transform.translate(
        offset: Offset(_posicao, 0),
        child: const Icon(Icons.bookmark, size: 48),
      ),
    );
  }
}
```

O dedo manda **diferenças** (`delta`), e você soma. A velocidade no fim separa quem pousou a peça de quem a **jogou**, e é ela que alimenta as [animações com física](/conceitos/fisica-e-molas-no-flutter).

## Quem ganha

O nome técnico da disputa é **arena de gestos**. Alguns resultados que surpreendem, todos medidos em teste:

```text
Um dentro do outro, os dois com onTap: ganhou o coração
Sem onDoubleTap, o onTap levou 0 ms para ser chamado
Com onDoubleTap, o onTap levou 300 ms para ser chamado
Toque ao lado do texto, sem behavior: nada
Toque ao lado do texto, com behavior opaque: funcionou
```

1. **Peças aninhadas**: ganha a de dentro. O coração sobre o cartão pode ter a ação dele, sem abrir o livro.
2. **Toque duplo custa tempo**: para saber se virá o segundo toque, é preciso esperar. A demora aparece em **todo** toque simples. Só use os dois juntos se valer a pena.
3. **Vazio não escuta**: por padrão, só conta o que está pintado. **`HitTestBehavior.opaque`** faz a área inteira valer.

A lista que rola também participa da disputa. Um arraste **para os lados** dentro de uma lista **vertical** funciona, porque a direção logo revela quem é o dono. Dois arrastes na mesma direção brigam, e em geral a peça de dentro leva.

## Quando a peça não responde

**Onde procurar**

```fluxo
Há algo por cima, em um Stack, recebendo o toque no lugar dela?
A área tocada é transparente? Use behavior opaque
Ela tem tamanho? Toque em uma peça de 0 por 0 não existe
Está dentro de um IgnorePointer ou AbsorbPointer?
Outra peça de dentro ganhou a disputa?
```

**`IgnorePointer`** torna o conteúdo invisível ao dedo, e o toque passa para quem está atrás. **`AbsorbPointer`** também bloqueia o conteúdo, mas engole o toque: ele não passa para ninguém.

> [!sim] Todo gesto escondido precisa de um caminho à vista
>
> Segurar, arrastar e pinçar não têm placa na tela. Quem não descobriu, ou não consegue fazer o movimento, precisa achar a mesma ação em um botão ou menu.

> [!nao] onPan e onScale na mesma peça
>
> A pinça já inclui o arraste. Os dois juntos dão erro ao montar. Use só `onScaleUpdate` e leia `focalPointDelta` para o movimento.

> [!atencao] Quando nem os gestos servem
>
> O **`Listener`** entrega os eventos crus do dedo, sem disputa: encostou, moveu, soltou. É o que se usa em um quadro de desenho à mão livre. Ele não reconhece nada, e a interpretação fica toda por sua conta.
