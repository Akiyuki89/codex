> [!definicao]
>
> O **`InheritedWidget`** é um widget que não desenha nada: ele **oferece um dado** a todos os que estão abaixo dele na árvore. Um descendente pede pelo `context` e recebe, sem que os widgets do caminho precisem repassar. Quem pediu fica inscrito, e se refaz quando o dado muda.

> [!analogia] O wi-fi da casa
>
> Sem wi-fi, levar internet ao quarto dos fundos é puxar um cabo pela sala, pela cozinha e pelo corredor, cômodos que não usam nada daquilo. Com o **roteador**, quem está dentro de casa pede e recebe. A sala nem fica sabendo. **Fora de casa** não há sinal. E um segundo roteador no quarto dos fundos atende quem está ali: vale sempre o **mais próximo**.

```animacao
wifi-da-casa-fl
```

## Você já usa

`Theme.of(context)`, `MediaQuery.sizeOf(context)`, `Navigator.of(context)`: todos pegam algo que está mais acima. Os dois primeiros são, por dentro, um `InheritedWidget`. O `Navigator.of` procura um `State`, por outro caminho.

## Um próprio

```dart limites.dart
import 'package:material_ui/material_ui.dart';

class RegrasDaBiblioteca extends InheritedWidget {
  const RegrasDaBiblioteca({
    super.key,
    required this.diasDeEmprestimo,
    required super.child,
  });

  final int diasDeEmprestimo;

  static RegrasDaBiblioteca of(BuildContext context) {
    final regras = context
        .dependOnInheritedWidgetOfExactType<RegrasDaBiblioteca>();
    assert(regras != null, 'Falta RegrasDaBiblioteca acima deste widget');
    return regras!;
  }

  @override
  bool updateShouldNotify(RegrasDaBiblioteca antigo) =>
      diasDeEmprestimo != antigo.diasDeEmprestimo;
}
```

- **`of`** é um costume, não uma exigência: esconde o nome comprido e dá uma mensagem de erro que ajuda.
- **`dependOnInheritedWidgetOfExactType`** faz duas coisas: **acha** o widget mais próximo daquele tipo e **inscreve** quem pediu.
- **`updateShouldNotify`** compara o novo com o antigo. Se devolver `false`, ninguém é avisado.

Ler, lá no fundo da árvore, é uma linha:

```dart prazo.dart
import 'package:material_ui/material_ui.dart';

import 'limites.dart';

class Prazo extends StatelessWidget {
  const Prazo({super.key});

  @override
  Widget build(BuildContext context) =>
      Text('Devolver em ${RegrasDaBiblioteca.of(context).diasDeEmprestimo} dias');
}
```

## Quem se refaz

Pusemos um widget no meio do caminho, que não lê nada, e trocamos o prazo de 14 para 21 dias. Depois, trocamos 21 por 21:

```text
Início   meio: 1  prazo: 1  tela: Devolver em 14 dias
14 > 21  meio: 1  prazo: 2  tela: Devolver em 21 dias
21 > 21  meio: 1  prazo: 2  tela: Devolver em 21 dias
Quem leu sem se inscrever: montado 1 vez, mostra 14 dias
```

Só o `Prazo` se refez, e só quando o número mudou de verdade. O widget do meio foi montado uma vez, porque é `const` e não pediu nada.

A última linha usou **`getInheritedWidgetOfExactType`**, que acha **sem inscrever**. Ele ficou com o valor velho. Serve para ler dentro de um toque de botão, onde não há o que refazer.

## Um dado que muda sozinho

O `InheritedWidget` é imutável: para trocar o valor, alguém acima dele precisa montar outro. Para um objeto que avisa, como um [`ChangeNotifier`](/conceitos/changenotifier-e-listenablebuilder-no-flutter), existe o **`InheritedNotifier`**, que já ouve o sino:

```dart escopo.dart
import 'package:material_ui/material_ui.dart';

class Cesta extends ChangeNotifier {
  int quantos = 0;

  void incluir() {
    quantos++;
    notifyListeners();
  }
}

class CestaEscopo extends InheritedNotifier<Cesta> {
  const CestaEscopo({
    super.key,
    required Cesta cesta,
    required super.child,
  }) : super(notifier: cesta);

  static Cesta of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<CestaEscopo>()!.notifier!;
}
```

Com `CestaEscopo` na raiz, qualquer tela lê `CestaEscopo.of(context).quantos` e se refaz quando a cesta muda. É, em poucas linhas, um gerenciador de estado sem biblioteca. O [Provider](/conceitos/provider-no-flutter) parte da mesma ideia e resolve o que falta: criar o objeto, descartar e escolher um pedaço dele.

## Quando não encontra

- **O `context` está acima.** O `context` do `build` que **cria** o `InheritedWidget` não o enxerga: ele procura para cima, e o widget está abaixo. Use um `Builder` ou separe em outro widget.
- **Outra rota.** Um diálogo ou uma tela nova é filha do `Navigator`, não da tela que a abriu. O que foi posto dentro da primeira tela não chega à segunda. Para valer em todas, ponha acima do `MaterialApp`, ou no seu `builder`.
- **No `initState`.** Ainda não é possível se inscrever ali, e o Flutter acusa erro. O lugar é o **`didChangeDependencies`**, que roda logo depois e de novo a cada mudança.

## Por que é rápido

Achar não é subir a árvore degrau por degrau. Cada elemento guarda uma tabela com o `InheritedWidget` mais próximo de cada tipo, e a busca é uma consulta a essa tabela. O custo que importa é o outro: **quantos se inscreveram** e vão se refazer.

Quando o dado tem várias partes, o **`InheritedModel`** permite inscrever-se em uma delas. É o que faz `MediaQuery.sizeOf(context)`: o widget se refaz se o tamanho mudar, e não quando o teclado abre.

> [!atencao] Aprenda, mesmo sem escrever
>
> Em um projeto comum você vai usar uma biblioteca. Mas `ProviderNotFoundException` e “funciona aqui e não no diálogo” são problemas de `InheritedWidget`. Quem sabe disso resolve em um minuto.
