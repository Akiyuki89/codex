> [!definicao]
>
> **Rota aninhada** é uma navegação **dentro** de outra. A moldura, com a barra de abas, fica parada. O miolo tem a própria pilha de telas. Com **`StatefulShellRoute`**, do go_router, cada aba tem a **sua** pilha, e todas continuam vivas.

> [!analogia] Três tabuleiros em andamento
>
> Na praça, a enxadrista joga **três partidas** ao mesmo tempo, em três mesas. Ela vai da primeira para a segunda, e a primeira fica **como estava**, com cada peça no lugar. Quando volta, continua do lance em que parou. Ninguém recolhe o tabuleiro só porque ela virou as costas.

```animacao
tres-tabuleiros-fl
```

## A moldura

```dart moldura.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

class Moldura extends StatelessWidget {
  const Moldura({super.key, required this.abas});

  final StatefulNavigationShell abas;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: abas,
      bottomNavigationBar: NavigationBar(
        selectedIndex: abas.currentIndex,
        onDestinationSelected: (i) =>
            abas.goBranch(i, initialLocation: i == abas.currentIndex),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.menu_book), label: 'Estante'),
          NavigationDestination(icon: Icon(Icons.bookmark), label: 'Reservas'),
        ],
      ),
    );
  }
}
```

- **`abas`** é o miolo: um widget que mostra a aba atual e sabe trocar.
- **`goBranch(i)`** vai para a aba, **no ponto em que ela estava**.
- **`initialLocation: true`** volta ao começo. Aqui, só quando a pessoa toca na aba em que já está. É o costume dos aplicativos: o segundo toque leva ao início da seção.

## As rotas

```dart rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'moldura.dart';

GoRouter criarRotas() => GoRouter(
  initialLocation: '/estante',
  routes: [
    StatefulShellRoute.indexedStack(
      builder: (context, estado, abas) => Moldura(abas: abas),
      branches: [
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/estante',
              builder: (_, _) => const Tela('Todos os livros'),
              routes: [
                GoRoute(
                  path: ':id',
                  builder: (_, e) => Tela('Livro ${e.pathParameters['id']}'),
                ),
              ],
            ),
          ],
        ),
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/reservas',
              builder: (_, _) => const Tela('Minhas reservas'),
            ),
          ],
        ),
      ],
    ),
    GoRoute(path: '/leitor', builder: (_, _) => const Tela('Leitor')),
  ],
);

class Tela extends StatelessWidget {
  const Tela(this.titulo, {super.key});

  final String titulo;

  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(title: Text(titulo)));
}
```

Cada **`StatefulShellBranch`** é uma aba, um tabuleiro.

```text
Abriu                      Todos os livros  com a barra
Abriu o livro 42           Livro 42         com a barra
Tocou em Reservas          Minhas reservas  com a barra
Tocou em Estante           Livro 42         com a barra
Tocou em Estante de novo   Todos os livros  com a barra
push('/leitor')            Leitor           sem a barra
```

Ao voltar para a Estante, o livro 42 estava aberto. Repare também na última linha: `/leitor` está **fora** do `StatefulShellRoute`, e por isso cobre a barra. Leitura, vídeo e pagamento costumam ficar melhor assim.

## Três peças parecidas

| Peça | Para |
| --- | --- |
| `TabBar` com `TabBarView` | Partes de **uma** tela, com deslizar. Não muda o endereço |
| `ShellRoute` | Moldura fixa, com **uma** pilha só para o miolo |
| `StatefulShellRoute` | Moldura fixa, com uma pilha **por aba** |

## Quanto custa

As abas visitadas ficam vivas, por um [`IndexedStack`](/conceitos/stack-e-positioned-no-flutter): três telas com a memória e as imagens de três. As que ninguém abriu ainda não foram montadas. Para abri-las antes, há `preload: true` no ramo.

Se uma aba mantém uma câmera ou um relógio ligado, ele **continua** ligado quando a pessoa vai para outra. Desligue ao perder a vez.

## Celular e tablet

A mesma `Moldura` pode trocar a `NavigationBar` por um `NavigationRail` em telas largas. As rotas não mudam: só a moldura. Está em [layout responsivo](/conceitos/layout-responsivo-e-adaptativo-no-flutter).

> [!sim] De três a cinco abas
>
> Mais do que isso, os nomes não cabem. O que é raro vai para dentro de “Perfil” ou “Mais”.

> [!nao] Trocar de aba com go
>
> `context.go('/reservas')` funciona, e a aba volta ao começo, porque o endereço manda. Na barra, use `goBranch`, que preserva o ponto.

> [!atencao] Dados que envelhecem na aba escondida
>
> A pessoa reserva um livro na Estante e vai a Reservas. A aba já estava viva, com a lista **antiga**: ela não é montada de novo, e o `initState` não roda. A lista de reservas precisa [observar um estado comum](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter), que muda nos dois lugares.
