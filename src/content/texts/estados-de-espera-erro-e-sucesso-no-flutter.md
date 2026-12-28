> [!definicao]
>
> Uma tela que busca dados nunca tem só “os dados”. Ela pode estar **parada**, **esperando**, com um **resultado** ou com um **erro**. Tratar isso como **um estado só, com quatro formas**, em vez de um punhado de variáveis, evita telas impossíveis: a rodinha girando em cima da mensagem de erro.

> [!analogia] O resultado do exame de sangue
>
> No site do laboratório, o seu exame está em **uma** situação: “não coletado”, “em análise”, “pronto” ou “amostra estragada, volte”. Nunca duas. Se está pronto, há um **laudo** para baixar. Se está em análise, não há botão de baixar, porque **não existe laudo**. E “pronto, nada encontrado” é um resultado, bem diferente de “ainda não saiu”.

```animacao
exame-de-sangue-fl
```

## O problema das variáveis soltas

```dart
bool buscando = false;
String? erro;
List<String>? livros;
```

São três variáveis com duas situações cada: **oito combinações**. Só quatro fazem sentido. As outras aparecem quando alguém esquece de limpar o erro antes de buscar de novo.

## Um estado, quatro formas

```dart estado.dart
sealed class EstadoDaBusca {
  const EstadoDaBusca();
}

class Parada extends EstadoDaBusca {
  const Parada();
}

class Buscando extends EstadoDaBusca {
  const Buscando();
}

class Achou extends EstadoDaBusca {
  const Achou(this.livros);

  final List<String> livros;
}

class Falhou extends EstadoDaBusca {
  const Falhou(this.mensagem);

  final String mensagem;
}
```

**`sealed`** quer dizer que a família é só essa: ninguém cria uma quinta forma em outro arquivo. Repare que os livros só existem em `Achou`. Não há como mostrar uma lista que não veio.

## A tela trata todas

```dart tela.dart
import 'package:material_ui/material_ui.dart';

import 'estado.dart';

class Resultado extends StatelessWidget {
  const Resultado({
    super.key,
    required this.estado,
    required this.tentarDeNovo,
  });

  final EstadoDaBusca estado;
  final VoidCallback tentarDeNovo;

  @override
  Widget build(BuildContext context) => switch (estado) {
    Parada() => const Text('Procure por título ou autor'),
    Buscando() => const CircularProgressIndicator(),
    Achou(livros: []) => const Text('Nenhum livro com esse nome'),
    Achou(:final livros) => ListView(
      children: [for (final livro in livros) ListTile(title: Text(livro))],
    ),
    Falhou(:final mensagem) => Column(
      children: [
        Text(mensagem),
        TextButton(onPressed: tentarDeNovo, child: const Text('Tentar de novo')),
      ],
    ),
  };
}
```

- `Achou(livros: [])` casa só com a **lista sem itens**. Vem antes do caso geral, porque o primeiro que serve ganha.
- O erro traz uma **saída**: o botão. Mensagem sem saída é beco.
- Se alguém criar `SemInternet` amanhã, este `switch` **não compila** até a tela tratar o caso novo:

```dart erro.dart
sealed class Estado {}

class Buscando extends Estado {}

class SemInternet extends Estado {}

String texto(Estado estado) => switch (estado) {
  Buscando() => 'Procurando',
};
```

```text
error - erro.dart:7:32 - The type 'Estado' isn't exhaustively matched by the switch cases since it doesn't match the pattern 'SemInternet()'. Try adding a wildcard pattern or cases that match 'SemInternet()'. - non_exhaustive_switch_expression
```

## Quem troca o estado

```dart busca.dart
import 'package:flutter/foundation.dart';

import 'estado.dart';

class BuscaDeLivros extends ValueNotifier<EstadoDaBusca> {
  BuscaDeLivros(this._procurar) : super(const Parada());

  final Future<List<String>> Function(String termo) _procurar;
  int _pedido = 0;

  Future<void> buscar(String termo) async {
    final este = ++_pedido;
    value = const Buscando();
    EstadoDaBusca resposta;
    try {
      resposta = Achou(await _procurar(termo));
    } on Exception {
      resposta = const Falhou('Não deu para buscar. Confira a internet.');
    }
    if (este == _pedido) value = resposta;
  }

  @override
  void dispose() {
    _pedido++;
    super.dispose();
  }
}
```

O número `_pedido` parece um detalhe. É o que impede o defeito a seguir.

## A resposta atrasada

A pessoa digita “ca” e, em seguida, “casmurro”. São dois pedidos, e a rede **não garante a ordem**. Aqui, o primeiro demora 500 ms e o segundo, 100 ms:

```text
Campo de busca: casmurro
sem conferir o pedido: Capitães da Areia, Dom Casmurro
conferindo o pedido:   Dom Casmurro
```

Sem a conferência, a busca por “casmurro” terminou mostrando o resultado de “ca”. Com ela, só o último pedido pode mudar a tela. No `dispose`, o número avança mais uma vez, e uma resposta que chegue depois do descarte é ignorada.

## Atualizar sem apagar a tela

Ao [puxar para atualizar](/conceitos/puxar-para-atualizar-no-flutter), trocar a lista por uma rodinha é um passo para trás: a pessoa perde o que estava lendo. O estado pode carregar **os dados antigos enquanto espera os novos**:

| Situação | O que mostrar |
| --- | --- |
| Primeira busca | Rodinha, ou a silhueta da lista |
| Atualizando, com dados na tela | Os dados, e um sinal discreto |
| A atualização falhou, com dados na tela | Os dados, e um aviso de que podem estar velhos |
| Falhou sem ter nada | Tela de erro com botão |

Na classe, isso é um campo a mais: `Achou(livros, atualizando: true)`. O `AsyncValue` do [Riverpod](/conceitos/riverpod) já vem com essa distinção pronta.

## Estado ou acontecimento?

“Reserva feita” é um **acontecimento**: aparece uma vez, em um aviso que some. Se você o guardar como estado, ele volta a aparecer quando a tela for remontada. Acontecimentos se tratam em quem chamou a ação, depois do `await`, ou em um ouvinte próprio, como o `BlocListener` do [Bloc](/conceitos/bloc-e-cubit-no-flutter).

> [!sim] Comece pelas telas feias
>
> Desenhe primeiro o erro, a espera e a lista sem itens. São as que ficam esquecidas, e as que a pessoa encontra no primeiro dia, quando ainda não tem nada cadastrado.

> [!atencao] A rodinha que pisca
>
> Uma resposta em 80 ms faz a rodinha aparecer e sumir como um defeito. Mostre-a só se a espera passar de alguns décimos de segundo.
