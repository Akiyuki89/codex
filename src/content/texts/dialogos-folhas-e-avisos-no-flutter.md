> [!definicao]
>
> São três jeitos de falar com a pessoa sem trocar de tela. O **aviso** (`SnackBar`) é uma tira que aparece embaixo e some. A **folha** (*bottom sheet*) sobe da borda com opções. O **diálogo** (*dialog*) é uma janela no centro que **interrompe** e espera uma decisão.

> [!analogia] Três jeitos de avisar o vizinho
>
> Achou uma carta dele na sua caixa? Deixe um **bilhete na porta**: ele vê quando passar. Vai haver obra e ele pode escolher o horário? Mostre a **folha com as opções**. O encanamento estourou? Aí você **bate na porta** e espera ele abrir. Quem bate na porta para tudo acaba sem ser atendido no dia do cano.

```animacao
tres-avisos-ao-vizinho-fl
```

## O aviso: SnackBar

```dart avisar.dart
import 'package:material_ui/material_ui.dart';

void avisarReserva(BuildContext context, {required VoidCallback desfazer}) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: const Text('Iracema reservado'),
      persist: false,
      action: SnackBarAction(label: 'Desfazer', onPressed: desfazer),
    ),
  );
}
```

O `ScaffoldMessenger` é quem mostra. Ele fica **acima** das telas, então o aviso continua ali mesmo se a pessoa mudar de tela logo depois.

Há uma mudança que pega quem vem de tutoriais antigos: **aviso com botão não some mais sozinho**. Desde o Flutter 3.38, ele fica até a pessoa agir, para dar tempo a quem lê devagar ou usa leitor de tela. Medimos os três casos:

```text Seis segundos depois
Sem botão:                 sumiu
Com botão:                 continua na tela
Com botão, persist: false: sumiu
```

Os avisos fazem **fila**: o segundo espera o primeiro sair. Para trocar na hora, chame antes `ScaffoldMessenger.of(context).hideCurrentSnackBar()`.

## O diálogo: showDialog

```dart confirmar.dart
import 'package:material_ui/material_ui.dart';

Future<bool> confirmarDevolucao(BuildContext context) async {
  final resposta = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Devolver Iracema?'),
      content: const Text('Você perde o lugar na fila de renovação.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: const Text('Ficar com o livro'),
        ),
        FilledButton(
          onPressed: () => Navigator.pop(context, true),
          child: const Text('Devolver'),
        ),
      ],
    ),
  );
  return resposta ?? false;
}
```

- `showDialog<bool>` abre e devolve um [`Future`](/conceitos/future-async-e-await-em-dart): a resposta futura. O código para no `await` até a pessoa decidir.
- **`Navigator.pop(context, true)`** fecha e entrega o valor.
- E se ela tocar **fora**, ou usar o botão de voltar? A resposta é **`null`**. Por isso o `?? false`: sem resposta clara, não faça nada.

```text O que a função devolveu
Tocou em Devolver:          true
Tocou em Ficar com o livro: false
Tocou fora:                 false
```

Quando a resposta é obrigatória, `barrierDismissible: false` impede o fechamento pelo toque fora.

## A folha: showModalBottomSheet

```dart opcoes.dart
import 'package:material_ui/material_ui.dart';

Future<String?> escolherOrdem(BuildContext context) {
  return showModalBottomSheet<String>(
    context: context,
    showDragHandle: true,
    builder: (context) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final ordem in ['Título', 'Autor', 'Mais emprestados'])
            ListTile(
              title: Text(ordem),
              onTap: () => Navigator.pop(context, ordem),
            ),
        ],
      ),
    ),
  );
}
```

- **`MainAxisSize.min`** faz a folha ter a altura do conteúdo. Sem isso, a coluna sobe o quanto puder.
- **`showDragHandle`** desenha o puxador, que mostra que dá para arrastar.
- Uma folha comprida ou com campo de texto pede `isScrollControlled: true`, para poder passar da metade da tela.

## Qual escolher?

| Situação | Use |
| --- | --- |
| “Reservado”, “Copiado”, “Salvo” | `SnackBar` |
| Ação que se pode desfazer | `SnackBar` com “Desfazer” |
| Escolher entre opções, filtrar, compartilhar | Folha |
| Perda sem volta: apagar a conta | Diálogo |
| Erro em um campo | Nenhum: escreva [no próprio campo](/conceitos/formularios-e-validacao-no-flutter) |
| “Sem internet” que continua valendo | `MaterialBanner`, uma faixa fixa no alto |

> [!sim] Desfazer vale mais do que confirmar
>
> Faça na hora e ofereça a volta. A pessoa trabalha sem interrupção, e o engano tem conserto. Guarde a pergunta para o que não tem volta.

> [!nao] Diálogo para dar boa notícia
>
> “Reserva feita. OK.” obriga a um toque que não decide nada. Quem recebe dez desses aprende a apertar OK sem ler, inclusive no que importa.

> [!atencao] Quem fecha é o context de dentro
>
> O `builder` do diálogo entrega um `context` próprio. Use **esse** no `Navigator.pop`. O diálogo é uma [rota empilhada](/conceitos/modais-e-folhas-como-rotas-no-flutter) sobre a tela, e fechar pelo context errado, em aplicativos com abas, pode tirar a tela de baixo e deixar o diálogo aberto.
