> [!definicao]
>
> Um **`ChangeNotifier`** é uma classe comum, sua, que ganha um **sino**: o método `notifyListeners()`. Ela guarda dados e regras, e toca o sino quando algo muda. O **`ListenableBuilder`** é o widget que fica de ouvido e refaz o seu pedaço da tela a cada toque. Os dois vêm com o Flutter.

> [!analogia] O sino da escola
>
> O inspetor toca o **sino**, e as turmas que estão ouvindo se mexem. O sino não diz o que aconteceu: pode ser recreio ou saída. Cada turma olha o **quadro de horários** e decide o que fazer. Turma nova só precisa **pedir para ouvir**. E turma que foi embora precisa **avisar**, ou a campainha segue tocando em uma sala sem ninguém.

```animacao
sino-da-escola-fl
```

## A classe

```dart cesta.dart
import 'dart:collection';

import 'package:flutter/foundation.dart';

class CestaDeReservas extends ChangeNotifier {
  static const limite = 3;

  final _titulos = <String>[];

  UnmodifiableListView<String> get titulos => UnmodifiableListView(_titulos);

  bool get cheia => _titulos.length >= limite;

  void incluir(String titulo) {
    if (cheia || _titulos.contains(titulo)) return;
    _titulos.add(titulo);
    notifyListeners();
  }

  void retirar(String titulo) {
    if (_titulos.remove(titulo)) notifyListeners();
  }
}
```

- A lista de verdade é **privada**. O que sai é uma versão **só para leitura**: ninguém inclui um livro sem passar pela regra do limite.
- O sino toca **depois** da mudança, e só se algo mudou.
- Não há `BuildContext` nem widget. Dá para testar a classe sem tela.

## O widget que ouve

```dart tela.dart
import 'package:material_ui/material_ui.dart';

import 'cesta.dart';

class ResumoDaCesta extends StatelessWidget {
  const ResumoDaCesta({super.key, required this.cesta});

  final CestaDeReservas cesta;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: cesta,
      child: const Icon(Icons.shopping_basket),
      builder: (context, icone) => Row(
        children: [
          icone!,
          Text(cesta.cheia ? 'Cesta cheia' : '${cesta.titulos.length} na cesta'),
        ],
      ),
    );
  }
}
```

O `child` é a parte que **não depende** da cesta. Ele é montado uma vez e reaproveitado a cada toque.

Cinco pedidos em seguida, um deles repetido:

```text
Iracema        sinos: 1  tela: 1 na cesta
Iracema        sinos: 1  tela: 1 na cesta
Dom Casmurro   sinos: 2  tela: 2 na cesta
Quincas Borba  sinos: 3  tela: Cesta cheia
O Cortiço      sinos: 3  tela: Cesta cheia
Por fora:      Unsupported operation: Cannot add to an unmodifiable list
```

O repetido e o quarto livro não tocaram o sino. E a tentativa de mexer na lista por fora falhou.

## Quem cria, descarta

O objeto nasce em um lugar que vive tanto quanto ele: o `State` da tela, ou a raiz do aplicativo se várias telas o usam.

```dart dona.dart
import 'package:material_ui/material_ui.dart';

import 'cesta.dart';
import 'tela.dart';

class TelaDeReservas extends StatefulWidget {
  const TelaDeReservas({super.key});

  @override
  State<TelaDeReservas> createState() => _TelaDeReservasState();
}

class _TelaDeReservasState extends State<TelaDeReservas> {
  final cesta = CestaDeReservas();

  @override
  void dispose() {
    cesta.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ResumoDaCesta(cesta: cesta);
}
```

Dois enganos comuns:

- **Criar no `build`.** A cada montagem nasce uma cesta nova, sem nenhum livro.
- **Usar depois do descarte.** Uma resposta da rede chega tarde e chama `notifyListeners`. O erro é `A CestaDeReservas was used after being disposed`. Guarde um campo `_descartada`, marcado no `dispose`, e confira depois de cada `await`.

Se você se inscrever à mão, com `addListener`, cancele com `removeListener` e **a mesma função**. Uma função anônima escrita duas vezes são duas funções. É um dos [vazamentos](/conceitos/memoria-e-vazamentos-no-flutter) mais comuns.

## O sino toca para todos

O `ChangeNotifier` não diz **o que** mudou. Dois widgets, um que mostra o nome e outro que mostra a quantidade, ouvindo o mesmo objeto:

```text
Cinco mudanças na quantidade:
um ChangeNotifier     nome: 5  quantidade: 5
dois ValueNotifier    nome: 0  quantidade: 5
```

O texto do nome se refez cinco vezes para mostrar o mesmo nome. Em uma tela pequena, tanto faz. Se pesar, há três saídas: dividir o objeto em dois, usar um `ValueNotifier` por campo, ou uma biblioteca que deixe **escolher o pedaço**, como o [Provider](/conceitos/provider-no-flutter) com o `select`.

O contrário também existe. `Listenable.merge([cesta, usuario])` junta vários sinos em um `ListenableBuilder` só.

## Onde ele se encaixa

A documentação do Flutter usa essa dupla nos seus guias de arquitetura: a tela fala com uma classe que guarda o estado e as ações dela, o **ViewModel**. O caminho inteiro está em [MVVM no Flutter](/conceitos/mvvm-no-flutter).

Falta uma peça: como a cesta chega a uma tela lá no fundo sem passar de mão em mão? É o assunto do [InheritedWidget](/conceitos/inheritedwidget-no-flutter).

> [!nao] ListenableBuilder e AnimatedBuilder
>
> São a mesma ideia: o `AnimatedBuilder` é uma versão do `ListenableBuilder` com nome próprio para animações. Para dados, prefira o segundo nome, que diz o que faz.

> [!atencao] Um sino por operação
>
> Em um laço que inclui dez livros, toque o sino uma vez, no fim. Dez toques no mesmo quadro geram uma montagem só, mas chamam cada inscrito dez vezes.
