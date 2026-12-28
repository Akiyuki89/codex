> [!definicao]
>
> **`ListView`** mostra itens em fila, com rolagem. **`GridView`** faz o mesmo em **colunas**. As duas têm uma versão **`builder`**, que monta cada item **só quando ele está para aparecer**. É ela que permite uma lista de dez mil livros em um celular simples.

> [!analogia] A esteira do restaurante japonês
>
> A esteira parece não ter fim, e a cozinha não prepara mil pratos de manhã. Prepara os que estão **passando na sua frente** e alguns logo atrás. O que já deu a volta é recolhido. Você vê uma fila enorme. A cozinha só cuida de uns quinze pratos de cada vez.

```animacao
esteira-de-pratos-fl
```

## Itens sob medida

```dart estante.dart
import 'package:material_ui/material_ui.dart';

class Estante extends StatelessWidget {
  const Estante({super.key, required this.titulos});

  final List<String> titulos;

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: titulos.length,
      itemBuilder: (context, indice) {
        final titulo = titulos[indice];
        return ListTile(title: Text(titulo));
      },
    );
  }
}
```

- **`itemCount`**: quantos existem. Sem ele, a lista não tem fim.
- **`itemBuilder`**: a receita. Recebe o número do item, a partir do zero, e devolve a peça.

Demos a mesma lista de mil livros às duas formas e contamos quantas linhas foram montadas em uma tela de 640 de altura:

```text
Column dentro de rolagem: 1000 linhas montadas
ListView.builder:         16 linhas montadas
Cabem na tela:            12
```

As que passam do que cabe são a reserva: a lista prepara 250 pixels além de cada borda, para o item já estar pronto quando o dedo chegar.

## Quando a versão simples basta

```dart
import 'package:material_ui/material_ui.dart';

final ajustes = ListView(
  children: const [
    ListTile(title: Text('Notificações')),
    ListTile(title: Text('Tema')),
    ListTile(title: Text('Sobre')),
  ],
);
```

Com `children`, os widgets de **todos** os itens são criados logo, mesmo os que estão longe da tela. Para uma tela de ajustes, está ótimo. Para dados que vieram de um servidor, use `builder`.

## A grade

```dart grade.dart
import 'package:material_ui/material_ui.dart';

class GradeDeCapas extends StatelessWidget {
  const GradeDeCapas({super.key, required this.titulos});

  final List<String> titulos;

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
        maxCrossAxisExtent: 160,
        mainAxisSpacing: 12,
        crossAxisSpacing: 12,
        childAspectRatio: 2 / 3,
      ),
      itemCount: titulos.length,
      itemBuilder: (context, i) => Card(child: Center(child: Text(titulos[i]))),
    );
  }
}
```

O **`gridDelegate`** é quem decide as colunas:

- **`...WithMaxCrossAxisExtent`**: “cada uma com **até** 160”. O número de colunas sai da conta.
- **`...WithFixedCrossAxisCount`**: “sempre três”, em qualquer tela.

```text
Tela de 360:  2 colunas de 158
Tela de 600:  4 colunas de 133
Tela de 1000: 6 colunas de 151
```

**`childAspectRatio`** é largura dividida por altura. Todos os itens da grade têm o **mesmo** tamanho. Se o texto não couber, a capa estoura: teste com a letra grande.

## Ajudar a lista a calcular

Se toda linha tem a mesma altura, conte isso à lista:

- **`itemExtent: 72`**: altura fixa, em pixels.
- **`prototypeItem: ListTile(title: Text('A'))`**: “meça este e use para todos”. Melhor quando a letra da pessoa pode aumentar.

Sem a dica, pular para o item 5.000 obriga a medir muitos no caminho. Com ela, é uma multiplicação.

## Opções do dia a dia

| Quero | Escreva |
| --- | --- |
| Rolar para os lados | `scrollDirection: Axis.horizontal`, dentro de um `SizedBox` com altura |
| Começar de baixo, como em uma conversa | `reverse: true` |
| Folga em volta | `padding`, e não um `Padding` por fora |
| Fechar o teclado ao rolar | `keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag` |
| Saber ou mudar a posição | Um [`ScrollController`](/conceitos/manter-a-posicao-da-rolagem-no-flutter) |

O `Padding` por fora corta o conteúdo antes da borda da tela. O `padding` da lista rola junto com ela.

## A lista vazia

`itemCount: 0` mostra uma tela em branco, e a pessoa acha que travou. Antes da lista, pergunte: `if (titulos.isEmpty) return const NenhumLivro();`. Está em [estados de espera, erro e sucesso](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter).

> [!sim] Uma peça por item
>
> `itemBuilder` curto, que devolve `LinhaDoLivro(livro: livros[i])`. A linha ganha nome, teste e pode ser usada em outra lista.

> [!nao] shrinkWrap em lista grande
>
> `shrinkWrap: true` manda medir **todos** os itens para saber a altura total. A economia do `builder` acaba. Para juntar cabeçalho e lista na mesma rolagem, use [slivers](/conceitos/slivers-no-flutter).

> [!atencao] O estado de um item que saiu da tela se perde
>
> A linha que rola para longe é **descartada**, com o [`State`](/conceitos/ciclo-de-vida-do-state-no-flutter) dela. Uma caixinha marcada volta desmarcada. Guarde a marca na lista de dados, e não na linha. Quando não der, `AutomaticKeepAliveClientMixin` mantém o item vivo, ao preço da memória.
