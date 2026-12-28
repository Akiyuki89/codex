> [!definicao]
>
> Um **sliver** (“fatia”) é um **pedaço de uma área que rola**. O **`CustomScrollView`** junta vários: uma barra que encolhe, depois uma grade, depois uma lista, tudo na **mesma** rolagem.

> [!analogia] A sanfona
>
> A sanfona é um corpo só, e cada gomo faz a sua parte: um está **aberto**, outro **meio dobrado**, outro **fechado**. Quem toca move os braços, e todos os gomos respondem ao mesmo movimento. O braço é a rolagem. Cada gomo é um sliver, e sabe quanto deve abrir em cada momento.

```animacao
sanfona-de-gomos-fl
```

## Tudo na mesma rolagem

A tela inicial do Sebinho: uma barra grande que encolhe, um aviso, uma grade de destaques e a lista.

```dart inicio.dart
import 'package:material_ui/material_ui.dart';

class Inicio extends StatelessWidget {
  const Inicio({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
        slivers: [
          const SliverAppBar(
            pinned: true,
            expandedHeight: 200,
            flexibleSpace: FlexibleSpaceBar(title: Text('Sebinho')),
          ),
          const SliverToBoxAdapter(
            child: ListTile(title: Text('Fechado no feriado')),
          ),
          SliverGrid.count(
            crossAxisCount: 3,
            children: [for (var i = 1; i <= 6; i++) Card(child: Text('Destaque $i'))],
          ),
          SliverList.builder(
            itemCount: 500,
            itemBuilder: (context, i) => ListTile(title: Text('Livro $i')),
          ),
        ],
      ),
    );
  }
}
```

A barra, conforme a pessoa rola:

```text
Rolou 0:     barra com 200 de altura
Rolou 80:    barra com 120 de altura
Rolou 144:   barra com 56 de altura
Rolou 1000:  barra com 56 de altura
```

Ela gastou os primeiros 144 pixels encolhendo e parou em 56, a altura de uma `AppBar` comum. Os 500 livros continuam sendo montados aos poucos, como em uma `ListView.builder`.

Fazer isso com uma `ListView` dentro de uma `Column` daria duas rolagens brigando pelo mesmo dedo.

## As peças

| Sliver | Equivale a |
| --- | --- |
| `SliverList.builder` | `ListView.builder` |
| `SliverGrid.builder` | `GridView.builder` |
| `SliverToBoxAdapter` | Uma peça comum, uma vez |
| `SliverAppBar` | `AppBar` que reage à rolagem |
| `SliverPadding`, `SliverSafeArea` | `Padding`, `SafeArea` |
| `SliverFillRemaining` | Ocupa o que sobrou da tela |
| `PinnedHeaderSliver` | Um [cabeçalho que gruda](/conceitos/separadores-secoes-e-cabecalhos-no-flutter) |

O **`SliverFillRemaining`** é ótimo para a lista vazia: o texto “nenhum livro” fica no centro do espaço que restou, com a barra ainda no alto.

## Como a barra se comporta

| Opção | Efeito |
| --- | --- |
| `pinned: true` | Encolhe e fica, com a altura mínima |
| nenhuma | Some com a rolagem e só volta no topo |
| `floating: true` | Some, e reaparece assim que a pessoa rola para cima |
| `floating` e `snap` | Reaparece inteira, sem parar pela metade |

`SliverAppBar.medium` e `SliverAppBar.large` já trazem o título grande que encolhe, no desenho do Material 3.

## O erro de quem mistura

Uma peça comum direto na lista de slivers:

```text
A RenderViewport expected a child of type RenderSliver but received a child of type RenderParagraph.
```

Traduzindo: “esperava um sliver, e recebi uma caixa comum”. Envolva em `SliverToBoxAdapter`. O erro contrário, um sliver dentro de uma `Column`, tem a mesma causa: as duas famílias medem de jeito diferente.

## Por que são outra família

Uma peça comum recebe limites de largura e altura, como em [como as restrições funcionam](/conceitos/como-as-restricoes-funcionam-no-flutter). Um sliver recebe outras perguntas: **quanto já rolou? quanto de tela ainda sobra?** E responde: quanto espaço ele ocupa na rolagem e quanto pinta agora.

É por isso que ele sabe parar de montar o que não se vê. E que um cabeçalho consegue ocupar zero na rolagem e, mesmo assim, aparecer no alto.

> [!sim] Comece com ListView
>
> Uma lista e mais nada? `ListView.builder`. Os slivers entram quando há **duas coisas diferentes** na mesma rolagem, ou uma barra que reage.

> [!nao] SliverToBoxAdapter com uma Column de 200 itens
>
> Ele é uma peça só: os 200 são montados de uma vez. Lista é com `SliverList.builder`.

> [!atencao] Duas rolagens que precisam conversar
>
> Uma barra que encolhe por cima de **abas**, cada uma com a própria lista, pede o `NestedScrollView`. Ele coordena a de fora com a de dentro. É mais difícil de acertar, em especial a posição de cada aba. Antes, veja se dá para trocar as abas por filtros sobre uma lista só.
