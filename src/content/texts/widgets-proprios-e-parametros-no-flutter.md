> [!definicao]
>
> Um **widget próprio** é uma classe sua que junta outras peças e ganha um nome. Os **parâmetros** do construtor dizem o que pode variar de um uso para outro. Bem escolhidos, eles permitem usar a peça sem ler o que há dentro.

> [!analogia] O cortador de biscoito
>
> O **cortador** define a forma: toda estrela sai igual. A **cobertura** é escolhida a cada fornada: chocolate, açúcar, nada. Se o cortador também fixasse a cobertura, você precisaria de um para cada sabor. Se ele não fixasse nem a forma, seria só uma faca. Criar uma peça é decidir o que é cortador e o que é cobertura.

```animacao
cortador-de-biscoito-fl
```

## A anatomia

```dart selo.dart
import 'package:material_ui/material_ui.dart';

enum Situacao { livre, emprestado, atrasado }

/// Mostra, em uma palavra e uma cor, a situação de um livro.
class SeloDaSituacao extends StatelessWidget {
  const SeloDaSituacao({
    super.key,
    required this.situacao,
    this.compacto = false,
    this.aoTocar,
  });

  final Situacao situacao;

  /// Mostra só o símbolo, sem a palavra.
  final bool compacto;

  final VoidCallback? aoTocar;

  @override
  Widget build(BuildContext context) {
    final (icone, texto) = switch (situacao) {
      Situacao.livre => (Icons.check, 'Na estante'),
      Situacao.emprestado => (Icons.schedule, 'Emprestado'),
      Situacao.atrasado => (Icons.warning, 'Atrasado'),
    };
    final simbolo = compacto ? null : Icon(icone);
    final rotulo = compacto ? Icon(icone, semanticLabel: texto) : Text(texto);
    if (aoTocar == null) return Chip(avatar: simbolo, label: rotulo);
    return ActionChip(avatar: simbolo, label: rotulo, onPressed: aoTocar);
  }
}
```

| Parte | Decisão |
| --- | --- |
| `required this.situacao` | Sem isso, a peça não faz sentido |
| `this.compacto = false` | O caso comum não precisa dizer nada |
| `VoidCallback? aoTocar` | Pode faltar. O selo fica só de leitura |
| `super.key` | Deixa quem usa dar uma [key](/conceitos/keys-no-flutter) |
| `const` | Permite [pular a conferência](/conceitos/const-e-widgets-que-nao-mudam-no-flutter) |
| `///` | O editor mostra essa frase quando alguém para o mouse na peça |

E o uso, que se lê sem conhecer o arquivo:

```dart
import 'package:material_ui/material_ui.dart';

import 'selo.dart';

final linha = Row(
  children: [
    const SeloDaSituacao(situacao: Situacao.livre),
    SeloDaSituacao(
      situacao: Situacao.atrasado,
      aoTocar: () => print('ver a multa'),
    ),
  ],
);
```

## Valores descem, avisos sobem

A peça **mostra** o que recebeu e **avisa** quando algo acontece. Quem decide é a mãe:

```dart quantidade.dart
import 'package:material_ui/material_ui.dart';

class SemanasDeEmprestimo extends StatelessWidget {
  const SemanasDeEmprestimo({super.key, required this.valor, required this.aoMudar});

  final int valor;
  final ValueChanged<int> aoMudar;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        IconButton(
          onPressed: valor > 1 ? () => aoMudar(valor - 1) : null,
          icon: const Icon(Icons.remove),
          tooltip: 'Menos uma semana',
        ),
        Text('$valor'),
        IconButton(
          onPressed: valor < 4 ? () => aoMudar(valor + 1) : null,
          icon: const Icon(Icons.add),
          tooltip: 'Mais uma semana',
        ),
      ],
    );
  }
}
```

Ela não guarda o número. Se guardasse uma cópia, haveria **dois** números: o dela e o da tela. Um dia eles discordam, e a reserva sai com o errado. Com um dono só, isso não acontece.

É o mesmo desenho do `Checkbox` e do `Slider` do Flutter, que recebem `value` e `onChanged`.

## Um enum no lugar de três bool

```dart
Aviso(erro: true, sucesso: true)        // e agora?
Aviso(tipo: TipoDeAviso.erro)           // só há uma resposta
```

Três `bool` permitem oito combinações, e a maioria não quer dizer nada. O [`enum`](/conceitos/enums-em-dart) só deixa escolher o que existe, e o `switch` avisa quando nascer um tipo novo.

## A forma curta

Desde o Dart 3.13, o construtor pode ficar na linha da classe, e os campos são criados ali mesmo:

```dart selo_curto.dart
import 'package:material_ui/material_ui.dart';

class const Etiqueta({
  super.key,
  required final String texto,
  final Color cor = Colors.teal,
}) extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return ColoredBox(color: cor, child: Text(texto));
  }
}
```

É a mesma coisa, sem repetir cada nome. Projetos novos podem usá-la. Nesta trilha seguimos com a forma longa nos widgets, a que o `flutter create` escreve e a que você encontrará na maior parte do código por aí. A novidade está em [classes e construtores](/conceitos/classes-e-construtores-em-dart).

## Quantos parâmetros?

**Antes de acrescentar mais um**

```fluxo
Alguém já precisa disso hoje? Se não, espere
É uma aparência que o tema resolve? Leia do tema
É um pedaço inteiro que varia? Receba um Widget, com o nome do lugar
São dois usos bem diferentes? Talvez sejam duas peças
```

> [!sim] Nome que diz o que é, e não como parece
>
> `SeloDaSituacao` sobrevive a uma mudança de visual. `ChipVerdeArredondado` vira mentira no primeiro ajuste.

> [!nao] Receber o mapa de JSON inteiro
>
> `CartaoDoLivro(dados: json)` amarra a tela ao servidor. Receba o que ela mostra: `titulo`, `autor`, `situacao`.

> [!atencao] Peça que busca os próprios dados é difícil de usar
>
> Se o cartão chama o servidor por conta própria, vinte cartões fazem vinte pedidos, e testar um exige internet de mentira. Deixe a busca com a tela, e o cartão só com a aparência. O limite entre os dois é assunto de [telas sem regra de negócio](/conceitos/telas-sem-regra-de-negocio-no-flutter).
