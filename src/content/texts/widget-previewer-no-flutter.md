> [!definicao]
>
> O **Widget Previewer** é um painel que desenha as suas peças **isoladas**, fora do aplicativo. Você marca uma função com **`@Preview`**, e ela aparece ali, atualizada a cada vez que o arquivo é salvo.

> [!analogia] O provador da loja
>
> Para saber se a calça serve, você não vai à festa com ela. Entra no **provador**. Há espelho de frente, de lado e de costas ao mesmo tempo. A luz imita o dia e a noite. Se não ficou bom, troca ali mesmo. O previewer é isso: a peça sozinha, vista por vários ângulos, sem percorrer cinco telas até chegar a ela.

```animacao
provador-da-loja-fl
```

## A primeira visita

A função fica no mesmo arquivo da peça, ou em um ao lado:

```dart lib/selo.dart
import 'package:flutter/widget_previews.dart';
import 'package:material_ui/material_ui.dart';

class Selo extends StatelessWidget {
  const Selo({super.key, required this.livres});

  final int livres;

  @override
  Widget build(BuildContext context) {
    return Chip(label: Text(livres > 0 ? '$livres na estante' : 'Emprestado'));
  }
}

@Preview(name: 'Na estante', group: 'Selo')
Widget seloLivre() => const Selo(livres: 3);

@Preview(name: 'Emprestado', group: 'Selo')
Widget seloEmprestado() => const Selo(livres: 0);
```

As duas situações aparecem **lado a lado**. No aplicativo, para ver a segunda, você precisaria achar um livro que alguém levou.

No VS Code e no Android Studio, o painel é a aba **Flutter Widget Preview**. Pelo terminal:

```bash
flutter widget-preview start
```

Ele monta um projeto auxiliar na pasta `.widget_preview/`, que o `.gitignore` do modelo já deixa de fora, e abre o navegador. Sem Chrome na máquina, `--web-server` só levanta o endereço, e você abre onde quiser.

## O que pode ser marcado

- uma função solta que devolve um `Widget`;
- um método `static` de uma classe;
- o próprio construtor público, se não tiver parâmetro obrigatório.

## Os botões do provador

| Parâmetro | Para quê |
| --- | --- |
| `name`, `group` | Achar e juntar as parecidas |
| `size: Size(360, 200)` | O espaço que a peça recebe |
| `textScaleFactor: 2` | Letra grande, como a de quem enxerga mal |
| `brightness: Brightness.dark` | [Tema escuro](/conceitos/tema-claro-e-escuro-no-flutter) |
| `theme`, `localizations` | Funções que entregam o tema e o idioma |
| `wrapper` | Uma função que põe algo em volta, como dados de mentira |

Várias anotações na mesma função dão várias prévias:

```dart lib/previas.dart
import 'package:flutter/widget_previews.dart';
import 'package:material_ui/material_ui.dart';

Widget comFolga(Widget child) => Padding(padding: const EdgeInsets.all(16), child: child);

@Preview(name: 'Claro', brightness: Brightness.light, wrapper: comFolga)
@Preview(name: 'Escuro', brightness: Brightness.dark, wrapper: comFolga)
@Preview(name: 'Letra dobrada', textScaleFactor: 2, wrapper: comFolga)
Widget seloEmTudo() => const Selo(livres: 3);
```

## Uma anotação da casa

Repetir as três linhas em cada peça cansa. Crie a sua, estendendo `MultiPreview`:

```dart lib/previa_sebinho.dart
import 'package:flutter/widget_previews.dart';
import 'package:material_ui/material_ui.dart';

final class PreviaSebinho extends MultiPreview {
  const PreviaSebinho();

  @override
  List<Preview> get previews => const [
    Preview(name: 'Claro', brightness: Brightness.light),
    Preview(name: 'Escuro', brightness: Brightness.dark),
    Preview(name: 'Letra dobrada', textScaleFactor: 2),
  ];
}

@PreviaSebinho()
Widget seloDaCasa() => const Selo(livres: 3);
```

Agora toda peça nova ganha os três espelhos com uma palavra.

## O que não cabe no provador

O previewer é uma página web. Daí os limites:

- **`dart:io` e `dart:ffi`** carregam, e dão erro quando usados. Arquivos, por exemplo.
- **Pacotes com parte nativa**, como câmera, não respondem.
- **Imagens do projeto** podem precisar do caminho com o pacote: `packages/sebinho/assets/logo.png`.
- **Funções passadas à anotação** precisam ser públicas: `_comFolga` não serve.
- **Peça sem tamanho** recebe cerca de metade do painel. Use `size`.

E ele mostra a **aparência**. A fluidez da rolagem e o peso da animação só se veem no aparelho.

| | Previewer | Hot reload | Golden test |
| --- | --- | --- | --- |
| Mostra | Uma peça, várias situações | O aplicativo todo, uma situação | Nada: compara fotos |
| Serve para | Criar | Ajustar dentro da tela | Não deixar estragar depois |

> [!sim] Comece a peça pela prévia
>
> Escreva primeiro as situações: com dado, sem dado, texto enorme, desligada. A peça nasce sabendo lidar com todas.

> [!nao] Prévia que chama o servidor
>
> Ela fica lenta e quebra sem internet. Se a peça não abre com dados de mentira, ela está fazendo coisa demais.

> [!atencao] Prévias também documentam
>
> O arquivo com seis prévias mostra, a quem chega na equipe, tudo o que a peça sabe fazer. O painel tem busca por nome e por grupo. Vale combinar que `group` seja sempre o nome da classe.
