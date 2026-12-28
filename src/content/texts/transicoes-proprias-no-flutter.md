> [!definicao]
>
> **Transição** é a animação curta entre uma tela e outra. O Flutter já traz a de cada sistema. Uma **transição própria** é uma função que recebe o andamento, de 0 a 1, e diz como a tela nova aparece em cada instante.

> [!analogia] A passagem de cena no cinema
>
> O personagem abre a porta: corte seco, e ele já está na rua. Passaram dez anos: a imagem **escurece** e volta. Outro lugar, na mesma hora: a nova cena **empurra** a antiga para o lado. O público nunca estudou isso, e entende. Se o diretor usar estrelinhas girando em cada corte, ninguém presta atenção na história.

```animacao
passagem-de-cena-fl
```

## O que já vem pronto

Com `MaterialPageRoute`, ou um `GoRoute` comum, a transição muda com o sistema: no iPhone, a tela desliza da direita e responde ao arraste da borda. No Android, a nova surge em um movimento curto com esmaecimento, e o [gesto de voltar](/conceitos/botao-voltar-e-gesto-de-voltar-no-flutter) mostra a prévia.

**Comece aqui, e fique aqui** na maioria das telas. Trocar por uma própria pode custar o gesto de voltar do iPhone, que faz parte da transição dele.

## Uma transição de uma tela

```dart rota.dart
import 'package:material_ui/material_ui.dart';

Route<T> esmaecer<T>(Widget tela) => PageRouteBuilder<T>(
  transitionDuration: const Duration(milliseconds: 200),
  reverseTransitionDuration: const Duration(milliseconds: 150),
  pageBuilder: (context, animation, secondaryAnimation) => tela,
  transitionsBuilder: (context, animation, secondaryAnimation, child) =>
      FadeTransition(opacity: animation, child: child),
);
```

Para usar: `Navigator.of(context).push(esmaecer(const Busca()))`.

- **`animation`** vai de 0 a 1 ao abrir e volta de 1 a 0 ao fechar. A volta sai de graça.
- **`child`** é a tela, já montada. Ela não é refeita a cada quadro.
- **`secondaryAnimation`** é o andamento da **próxima** tela, quando ela cobre esta. Serve para recuar a que fica para trás.

```text A opacidade da tela nova
 50 ms: 0.25
100 ms: 0.50
150 ms: 0.75
200 ms: 1.00
build da tela nova: 1 vez
```

## Direção com curva

Subir da borda de baixo, para algo que se abre “por cima” do que se faz:

```dart
import 'package:material_ui/material_ui.dart';

Widget subir(
  BuildContext context,
  Animation<double> animation,
  Animation<double> secondaryAnimation,
  Widget child,
) {
  final deslize = Tween(begin: const Offset(0, 1), end: Offset.zero)
      .chain(CurveTween(curve: Curves.easeOutCubic));
  return SlideTransition(position: animation.drive(deslize), child: child);
}
```

`Offset(0, 1)` é “uma altura inteira para baixo”. A [curva](/conceitos/curvas-e-tempos-no-flutter) faz a tela chegar freando.

## No go_router

A mesma função, em uma `CustomTransitionPage`:

```dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

final busca = GoRoute(
  path: '/busca',
  pageBuilder: (context, estado) => CustomTransitionPage<void>(
    key: estado.pageKey,
    child: const Text('Busca'),
    transitionsBuilder: (context, animation, _, child) =>
        FadeTransition(opacity: animation, child: child),
  ),
);
```

O **`key: estado.pageKey`** é o que permite ao Navigator reconhecer a página. Sem animação nenhuma, use `NoTransitionPage`: boa para trocar de seção na web.

## Mudar em todo o aplicativo

```dart
import 'package:material_ui/material_ui.dart';

final tema = ThemeData(
  pageTransitionsTheme: const PageTransitionsTheme(
    builders: {
      TargetPlatform.android: PredictiveBackPageTransitionsBuilder(),
      TargetPlatform.windows: FadeUpwardsPageTransitionsBuilder(),
    },
  ),
);
```

Um lugar só, e cada sistema com a sua.

## O que cada movimento diz

| Relação entre as telas | Movimento |
| --- | --- |
| Da lista ao detalhe | O padrão, ou o cartão que cresce com [Hero](/conceitos/hero-no-flutter) |
| Tarefa à parte: escrever, filtrar | Sobe de baixo |
| Seções do mesmo nível | Esmaecer, ou nada |
| Passo 1, 2, 3 | Desliza para o lado, e volta pelo outro |

> [!sim] Entre 200 e 350 milésimos
>
> Menos, e ninguém percebe de onde veio. Mais, e a pessoa espera. A volta pode ser mais curta que a ida.

> [!nao] Uma transição diferente por tela
>
> O movimento deixa de significar algo. Escolha duas ou três e use sempre para a mesma relação.

> [!atencao] Quem pediu menos movimento
>
> Algumas pessoas ficam tontas com deslizes grandes, e avisam isso nos ajustes do aparelho. Consulte `MediaQuery.disableAnimationsOf(context)` no seu `transitionsBuilder` e devolva o `child` direto quando for `true`.
