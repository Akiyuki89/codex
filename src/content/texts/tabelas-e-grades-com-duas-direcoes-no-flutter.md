> [!definicao]
>
> Uma **tabela** cruza **linhas** com **colunas**: o livro na linha, o mês na coluna, o número no cruzamento. Quando ela é maior que a tela nos dois sentidos, precisa rolar **para o lado e para baixo**, com os títulos sempre à vista.

> [!analogia] A batalha naval
>
> No jogo, “C7” só quer dizer algo porque há **letras** de um lado e **números** no alto. Agora imagine um tabuleiro de mil por mil, visto por uma janelinha. Você desliza a janela para qualquer lado, e as letras e os números deslizam **junto com ela**, grudados na moldura. Sem isso, você vê um navio e não sabe onde ele está.

```animacao
batalha-naval-fl
```

## Três peças, três tamanhos

| Peça | Para | Monta |
| --- | --- | --- |
| `Table` | Alinhar poucas células, como uma ficha | Todas |
| `DataTable` | Tabela do Material, com ordenar e marcar | Todas |
| `TableView` | Planilha grande, com duas rolagens | Só as que aparecem |

As duas primeiras vêm com o Flutter e o Material. A terceira, do pacote `two_dimensional_scrollables`, da equipe do Flutter.

## Pequena: Table e DataTable

```dart relatorio.dart
import 'package:material_ui/material_ui.dart';

class Relatorio extends StatelessWidget {
  const Relatorio({super.key});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: DataTable(
        columns: const [
          DataColumn(label: Text('Livro')),
          DataColumn(label: Text('Empréstimos'), numeric: true),
        ],
        rows: const [
          DataRow(cells: [DataCell(Text('Iracema')), DataCell(Text('42'))]),
          DataRow(cells: [DataCell(Text('Helena')), DataCell(Text('17'))]),
        ],
      ),
    );
  }
}
```

**`numeric: true`** alinha à direita, para as unidades ficarem embaixo das unidades. O `SingleChildScrollView` horizontal resolve a largura. Para dezenas de linhas, serve. Para centenas, há o `PaginatedDataTable`, que mostra uma página por vez.

## Grande: TableView

Mil livros, doze meses:

```bash
flutter pub add two_dimensional_scrollables
```

```dart planilha.dart
import 'package:material_ui/material_ui.dart';
import 'package:two_dimensional_scrollables/two_dimensional_scrollables.dart';

class Planilha extends StatelessWidget {
  const Planilha({super.key, required this.celula});

  final Widget Function(int linha, int coluna) celula;

  @override
  Widget build(BuildContext context) {
    return TableView.builder(
      pinnedRowCount: 1,
      pinnedColumnCount: 1,
      rowCount: 1001,
      columnCount: 13,
      rowBuilder: (linha) => const TableSpan(extent: FixedTableSpanExtent(48)),
      columnBuilder: (coluna) =>
          TableSpan(extent: FixedTableSpanExtent(coluna == 0 ? 160 : 80)),
      cellBuilder: (context, lugar) =>
          TableViewCell(child: celula(lugar.row, lugar.column)),
    );
  }
}
```

- **`rowBuilder`** e **`columnBuilder`** dizem o tamanho de cada faixa, e podem dar cor e borda.
- **`cellBuilder`** é a receita da célula. `lugar.row` e `lugar.column` dizem qual.
- **`pinnedRowCount`** e **`pinnedColumnCount`** prendem o cabeçalho e a coluna dos títulos.

```text
Total de células:  13013
Montadas na tela:  133
Rolou até o livro 505, mês 7: cabeçalho à vista? sim. Nome do livro à vista? sim.
```

Por padrão, o dedo rola em um eixo por vez. Para arrastar na diagonal, use `diagonalDragBehavior: DiagonalDragBehavior.free`.

O pacote está na versão 0.5: a API ainda pode mudar. Leia as notas ao atualizar.

## Antes de fazer uma tabela no celular

Seis colunas em 360 de largura dão 60 para cada uma. Quase nada se lê. Alternativas:

- **Cartão por linha**: título grande e dois números embaixo.
- **Duas colunas** e o resto ao tocar.
- **Tabela só na tela larga**, com cartões na estreita, pelo [`LayoutBuilder`](/conceitos/layoutbuilder-e-mediaquery-no-flutter).

A tabela ganha quando a pessoa precisa **comparar** números entre linhas. Se ela lê um livro por vez, o cartão é melhor.

> [!sim] Alinhe números à direita
>
> E use os mesmos algarismos em largura: `TextStyle(fontFeatures: [FontFeature.tabularFigures()])`. Com isso, 1.111 e 8.888 ocupam o mesmo espaço, e a coluna não dança.

> [!nao] GridView para fazer planilha
>
> A grade rola em uma direção só, e as células têm todas o mesmo tamanho. Cabeçalho fixo nos dois lados, ela não faz.

> [!atencao] Leitor de tela em tabela é difícil
>
> Uma célula dita sozinha, “quarenta e dois”, não quer dizer nada. Dê a cada uma um rótulo completo com `Semantics(label: 'Iracema, março, 42 empréstimos')`, e ofereça a mesma informação em uma lista comum.
