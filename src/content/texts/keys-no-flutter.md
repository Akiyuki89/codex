> [!definicao]
>
> Uma **`Key`** (chave) é uma **identidade** que você dá a um widget. Com ela, o Flutter reconhece a mesma peça depois que a lista mudou de ordem. Sem ela, ele só tem duas pistas: o **tipo** da peça e o **lugar** dela.

> [!analogia] O nome no cabide da creche
>
> Na creche, cada criança pendura o casaco em um gancho. Se os ganchos **não têm nome**, a professora entrega por posição: “o primeiro casaco é da primeira criança”. Um dia Ana vai embora mais cedo e esquece o casaco. A fila anda, Bia passa a ser a primeira e recebe o casaco **de Ana**. Com o **nome no cabide**, a ordem deixa de importar.

```animacao
nome-no-cabide-fl
```

## O casaco trocado

Cada linha da lista tem uma caixinha de marcar, e a marca mora no [`State`](/conceitos/statelesswidget-e-statefulwidget-no-flutter) da própria linha:

```dart linha.dart
import 'package:material_ui/material_ui.dart';

class LinhaDoLivro extends StatefulWidget {
  const LinhaDoLivro({super.key, required this.titulo});

  final String titulo;

  @override
  State<LinhaDoLivro> createState() => _LinhaDoLivroState();
}

class _LinhaDoLivroState extends State<LinhaDoLivro> {
  bool _marcado = false;

  @override
  Widget build(BuildContext context) {
    return CheckboxListTile(
      title: Text(widget.titulo),
      value: _marcado,
      onChanged: (valor) => setState(() => _marcado = valor!),
    );
  }
}
```

A tela mostra três livros. A pessoa marca **Iracema**, o primeiro, e depois ele sai da lista:

```text
Sem key:
  [x] Helena
  [ ] Vidas Secas
Com ValueKey:
  [ ] Helena
  [ ] Vidas Secas
```

Ninguém marcou Helena. Sem nome, o Flutter olhou a primeira posição, viu uma `LinhaDoLivro` onde já havia uma `LinhaDoLivro` e concluiu: “é a mesma, só mudou o título”. A memória ficou no lugar e o texto andou.

## A correção

```dart
import 'package:material_ui/material_ui.dart';

import 'linha.dart';

final livros = ['Iracema', 'Helena', 'Vidas Secas'];

final lista = Column(
  children: [
    for (final titulo in livros)
      LinhaDoLivro(key: ValueKey(titulo), titulo: titulo),
  ],
);
```

Agora ele procura a peça **pelo nome**. O `super.key` no construtor das suas classes existe para isto: receber a key e entregá-la ao Flutter.

## Qual tipo usar

| Key | Compara por | Quando |
| --- | --- | --- |
| `ValueKey(livro.codigo)` | Valor | Quase sempre: um código, um texto único |
| `ObjectKey(livro)` | O próprio objeto | Quando não há código que diferencie |
| `UniqueKey()` | Nada é igual a ela | Para **forçar** uma peça nova |
| `PageStorageKey('estante')` | Valor | Para [lembrar a rolagem](/conceitos/manter-a-posicao-da-rolagem-no-flutter) |
| [`GlobalKey()`](/conceitos/globalkey-no-flutter) | Única no aplicativo | Para alcançar a peça de longe |

As quatro primeiras só precisam ser diferentes **entre irmãs**, as filhas da mesma mãe.

## Quando precisa

Precisa quando as três coisas acontecem juntas: são **irmãs do mesmo tipo**, elas (ou algo dentro delas) **têm estado**, e a lista **muda de ordem, perde ou ganha itens** no meio.

Uma lista de textos que só cresce no fim não precisa. Os textos são trocados no lugar, e o resultado é igual.

## Recomeçar do zero

A regra funciona ao contrário também: **key diferente, peça nova**. O formulário de reserva guarda o que foi digitado. Ao trocar de livro, ele deve começar em branco:

```dart
FormularioDeReserva(key: ValueKey(livro.codigo), livro: livro)
```

Mudou o código, mudou a key. O Flutter descarta o formulário antigo com tudo o que havia nele e cria outro. Dispensa escrever código para limpar campo por campo.

## Os dois enganos

**Usar o índice.** `ValueKey(0)`, `ValueKey(1)` é a posição com outro nome. O primeiro da lista continua sendo o 0, seja quem for.

**Pôr a key na peça de dentro.** O Flutter compara as **irmãs**. Se cada linha está dentro de um `Padding`, as irmãs são os `Padding`, e é neles que a key precisa estar.

> [!sim] Tire a key do dado
>
> Código do livro, número da reserva: algo que acompanhe o item aonde ele for. Dois títulos podem ser iguais, e dois códigos não.

> [!nao] UniqueKey() dentro do build
>
> Cada desenho cria uma identidade nova. A peça é jogada fora e refeita toda vez, e a memória dela some junto.

> [!atencao] Duas irmãs com a mesma key derrubam a tela
>
> O erro é `Duplicate keys found`. Costuma aparecer com dado repetido vindo do servidor. Não resolva tirando a key: descubra por que o mesmo livro veio duas vezes.
