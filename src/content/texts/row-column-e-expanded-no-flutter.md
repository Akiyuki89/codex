> [!definicao]
>
> **`Row`** (linha) coloca as peças **lado a lado**. **`Column`** (coluna), **uma embaixo da outra**. **`Expanded`** embrulha uma peça da fila e diz: “esta fica com o espaço que **sobrar**”.

> [!analogia] Os amigos no sofá
>
> Três amigos vão sentar em um sofá de tamanho fixo. Dois ocupam só o próprio corpo. O terceiro é o **folgado**: espera os outros se ajeitarem e se espalha em tudo o que restou. Com dois folgados, eles **dividem** o que sobrou. Sem nenhum, fica um vão, e alguém precisa decidir se os três sentam juntos no canto, no meio ou espaçados.

```animacao
amigos-no-sofa-fl
```

## A fila

```dart linha.dart
import 'package:material_ui/material_ui.dart';

class LinhaDoLivro extends StatelessWidget {
  const LinhaDoLivro({super.key});

  @override
  Widget build(BuildContext context) {
    return const Row(
      spacing: 12,
      children: [
        SizedBox(width: 48, height: 72, child: ColoredBox(color: Colors.teal)),
        Expanded(child: Text('Memórias Póstumas de Brás Cubas')),
        Icon(Icons.chevron_right),
      ],
    );
  }
}
```

A capa pede 48, a seta pede 24, e há dois vãos de 12. O título leva o que restou. Em celulares diferentes:

```text
Tela de 320: capa 48 | título 224 | seta 24
Tela de 360: capa 48 | título 264 | seta 24
Tela de 430: capa 48 | título 334 | seta 24
```

Só o título cresce. É isso que se quer: a capa com tamanho certo, e o texto com o espaço que houver.

## Dois eixos

| | Eixo principal | Eixo cruzado |
| --- | --- | --- |
| `Row` | Horizontal | Vertical |
| `Column` | Vertical | Horizontal |
| Quem alinha | `mainAxisAlignment` | `crossAxisAlignment` |

O **principal** é a direção da fila. Trocou `Row` por `Column`, os nomes continuam, e a direção vira.

Onde fica o espaço que sobra, com três peças de 40 em uma linha de 300:

```text Cada caractere vale 10
start         ############..................
end           ..................############
center        .........############.........
spaceBetween  ####.........####.........####
spaceAround   ...####......####......####...
spaceEvenly   .....####....####.....####....
```

No eixo cruzado, os mais usados são `start`, `center` (o padrão) e **`stretch`**, que estica cada peça até ocupar tudo. Um formulário com botões da largura da tela é uma `Column` com `stretch`.

Desde o Dart 3.10, o editor aceita também a forma curta: `mainAxisAlignment: .center`. Você verá as duas.

## Expanded, Flexible e Spacer

| Peça | O que faz com a sobra |
| --- | --- |
| `Expanded` | Ocupa tudo o que lhe cabe |
| `Flexible` | Pode ocupar **até** ali, e usa menos se quiser |
| `Spacer` | Ocupa com espaço em branco |

Quando há vários, o **`flex`** diz a proporção. `flex: 2` ao lado de `flex: 1` são dois terços e um terço:

```dart
import 'package:material_ui/material_ui.dart';

const barra = Row(
  children: [
    Expanded(flex: 2, child: ColoredBox(color: Colors.teal, child: Text('lidos'))),
    Expanded(child: ColoredBox(color: Colors.amber, child: Text('na fila'))),
  ],
);
```

`Expanded` só funciona **direto** dentro de `Row`, `Column` ou `Flex`. Com um `Padding` no meio do caminho, o erro é `Incorrect use of ParentDataWidget`: o recado “quero a sobra” não chegou a quem distribui.

## O quanto a fila ocupa

`Row` e `Column` tomam **todo** o eixo principal, mesmo com pouca coisa dentro. Por isso uma coluna em um diálogo o deixa enorme. Com `mainAxisSize: MainAxisSize.min`, ela abraça o conteúdo.

E uma pista para um susto comum: `mainAxisAlignment: center` “não funciona” quando a fila já está do tamanho do conteúdo, ou quando há um `Expanded`. Não sobrou espaço para distribuir.

> [!sim] Pergunte quem é o folgado
>
> Em toda linha de lista, alguém deve ceder e crescer. Quase sempre é o texto. Marque-o com `Expanded` já na primeira versão.

> [!nao] Alinhar com espaços fixos
>
> `SizedBox(width: 137)` para empurrar o ícone até a borda acerta em um celular. `Spacer()` acerta em todos.

> [!atencao] Texto com alturas de letra diferentes
>
> Título grande ao lado de texto miúdo parece torto com `center`. Use `crossAxisAlignment: CrossAxisAlignment.baseline` com `textBaseline: TextBaseline.alphabetic`. As letras passam a se apoiar na mesma linha, como em um caderno.
