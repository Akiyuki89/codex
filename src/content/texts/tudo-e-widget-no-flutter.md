> [!definicao]
>
> **Widget** é a **descrição** de um pedaço da tela: “um texto escrito Iracema”, “um espaço de 16 em volta”, “isto fica no centro”. Uma tela do Flutter é um widget com outros dentro, até o último detalhe.

> [!analogia] Blocos de encaixar
>
> Na caixa de blocos há peças de toda forma: a parede, a janela, a dobradiça que gira. E a **base verde**, onde tudo se apoia? É um bloco também, com os mesmos pinos. Por isso qualquer peça encaixa em qualquer outra. No Flutter, a base, o espaço vazio e a dobradiça são do mesmo tipo que o texto.

```animacao
blocos-de-encaixar-fl
```

## Uma peça dentro da outra

Um cartão do **Sebinho**, a biblioteca do bairro que nos acompanha nesta trilha:

```dart cartao_do_livro.dart
import 'package:material_ui/material_ui.dart';

class CartaoDoLivro extends StatelessWidget {
  const CartaoDoLivro({super.key});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            const Text('Iracema'),
            const Text('José de Alencar'),
            FilledButton(onPressed: () {}, child: const Text('Reservar')),
          ],
        ),
      ),
    );
  }
}
```

Leia de fora para dentro: um **cartão**, com um **espaço** em volta, com uma **coluna**, com dois textos e um botão. O botão ainda tem um texto dentro.

Pedimos ao Flutter para listar as peças que escrevemos:

```text
CartaoDoLivro
  Card
    Padding
      Column
        Text('Iracema')
        Text('José de Alencar')
        FilledButton
          Text('Reservar')

Peças de verdade, contando as de dentro: 60
```

É a **árvore de widgets**: cada peça tem uma mãe e pode ter filhas. Escrevemos oito linhas de peças, e o número do fim é bem maior. O `Card` e o botão também são feitos de peças menores, que você não precisou escrever.

## Nem toda peça aparece

| O que a peça faz | Exemplos |
| --- | --- |
| Mostra algo | `Text`, `Image`, `Icon` |
| Arruma as filhas | `Row`, `Column`, `Stack`, `Center` |
| Dá espaço ou limite | `Padding`, `SizedBox` |
| Escuta a pessoa | `GestureDetector`, `Dismissible` |
| Entrega algo às de dentro | `Theme`, `MediaQuery` |
| É feita por você | `CartaoDoLivro` |

Quem vem da web procura uma propriedade de margem no texto. Não há. No Flutter, você **envolve** o texto em um `Padding`. A pergunta muda de “qual propriedade faz isso?” para “**qual peça** faz isso?”.

No editor, ponha o cursor na peça e abra a lâmpada de sugestões: há a opção de envolvê-la em outra, e ele fecha os parênteses por você.

## O que não é widget

A frase “tudo é widget” é um exagero útil. Ficam de fora:

- **Valores**: `EdgeInsets.all(16)`, `Colors.teal`, `TextStyle(...)`. Eles **vão dentro** de um widget, como a cor de um bloco.
- **Quem guarda e manda**: o [`State`](/conceitos/statelesswidget-e-statefulwidget-no-flutter), os controladores de texto e de rolagem.
- **Os seus dados e regras**: o livro, a multa, a fila de reservas. São Dart comum, e é bom que continuem assim.

Trocar um pelo outro dá um dos primeiros erros de quem começa:

```dart main.dart
import 'package:material_ui/material_ui.dart';

final tela = Column(
  children: [
    const Text('Iracema'),
    const EdgeInsets.all(16),
  ],
);
```

```text
error - main.dart:6:5 - The element type 'EdgeInsets' can't be assigned to the list type 'Widget'. - list_element_type_not_assignable
```

`children` só aceita widgets, e `EdgeInsets` é uma medida. A peça que faltou é `Padding` ou `SizedBox`.

## Descrição, e não a coisa

Um widget é leve e **não muda**: depois de criado, os valores dele estão fechados. Para trocar o título, você não altera o `Text` antigo. Cria outro, com o título novo, e o Flutter compara os dois e corrige a tela.

Parece desperdício jogar peças fora a toda hora. Não é, porque a peça é só o papel com a descrição. O que custa caro fica guardado em outro lugar, explicado em [as três árvores](/conceitos/as-tres-arvores-do-flutter).

> [!sim] Dê nome às peças que se repetem
>
> O cartão do livro aparece na busca, na estante e nos favoritos? Ele vira uma classe sua, usada nas três. Veja [composição](/conceitos/composicao-de-widgets-no-flutter).

> [!nao] Guardar um widget para mexer depois
>
> `meuTexto.data = 'novo'` nem compila. Guarde o **dado** em uma variável, e deixe a peça nascer dele.

> [!atencao] child ou children?
>
> Peça com **uma** filha usa `child`. Com várias, `children`, uma lista. Quando o editor reclamar que `child` não existe, quase sempre é essa troca. Algumas têm lugares com nome próprio, como `title` e `actions` na barra do alto, e todos recebem widgets.
