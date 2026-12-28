> [!definicao]
>
> Uma **rota com tipos** troca o endereço em texto por um **objeto**. Em vez de `context.go('/livros/42')`, você escreve `LivroRoute(id: 42).go(context)`. O pacote **`go_router_builder`** escreve o código que converte o objeto em endereço e o endereço em objeto.

> [!analogia] A tomada que só aceita o plugue certo
>
> Dá para ligar um aparelho juntando dois fios e fita. Funciona, até alguém trocar os fios de lugar, e aí se descobre **com o aparelho queimado**. A **tomada** padronizada resolve antes: o plugue errado **nem entra**. A classe da rota é a tomada. Faltou o `id`, ou veio um texto no lugar do número? Não entra, e você sabe na hora.

```animacao
tomada-e-plugue-fl
```

## O problema do texto

```dart
context.go('/livro/42');     // era /livros: abre "não encontrado"
context.go('/livros/$livro'); // passou o objeto inteiro por engano
```

As duas linhas compilam. O erro aparece para quem usa.

## As rotas, em classes

```bash
flutter pub add go_router
flutter pub add --dev go_router_builder build_runner
```

```dart lib/rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

part 'rotas.g.dart';

@TypedGoRoute<EstanteRoute>(
  path: '/',
  routes: [
    TypedGoRoute<LivroRoute>(path: 'livros/:id'),
    TypedGoRoute<BuscaRoute>(path: 'busca'),
  ],
)
@immutable
class EstanteRoute extends GoRouteData with $EstanteRoute {
  const EstanteRoute();

  @override
  Widget build(BuildContext context, GoRouterState state) =>
      const Tela('Estante');
}

@immutable
class LivroRoute extends GoRouteData with $LivroRoute {
  const LivroRoute({required this.id});

  final int id;

  @override
  Widget build(BuildContext context, GoRouterState state) => Tela('Livro $id');
}

enum Ordem { titulo, autor }

@immutable
class BuscaRoute extends GoRouteData with $BuscaRoute {
  const BuscaRoute({this.termo, this.ordem = Ordem.titulo});

  final String? termo;
  final Ordem ordem;

  @override
  Widget build(BuildContext context, GoRouterState state) =>
      Tela('Busca: ${termo ?? 'tudo'}, por ${ordem.name}');
}
```

- A **anotação** `@TypedGoRoute` desenha a árvore de endereços, na primeira rota.
- Cada classe tem os **campos** e o `build` da tela.
- Campo com o nome que está no caminho (`:id`) vira **parâmetro do caminho**. Os outros viram **`?termo=...`**.
- O `$EstanteRoute` ainda não existe: ele nasce no arquivo `rotas.g.dart`.

Gere o arquivo, e refaça quando mudar uma rota:

```bash
dart run build_runner build
```

Com `watch` no lugar de `build`, ele fica de olho e refaz sozinho. O processo está em [geração de código](/conceitos/geracao-de-codigo-com-build-runner-no-flutter).

## O que você ganha

O roteador recebe a lista pronta: `GoRouter(routes: $appRoutes)`. Nas telas, `const LivroRoute(id: 42).go(context)`, ou `.push(context)`.

Os endereços que cada objeto produz, e o caminho de volta:

```text Objeto para endereço
LivroRoute(id: 42)                         /livros/42
BuscaRoute(termo: 'capa & espada',
           ordem: Ordem.autor)             /busca?termo=capa+%26+espada&ordem=autor
BuscaRoute()                               /busca
```

```text Endereço para tela
/livros/42                                 Estante > Livro 42
/busca?termo=mar&ordem=autor               Estante > Busca: mar, por autor
/livros/abacaxi                            Página não encontrada
```

O `&` do termo foi protegido. O valor padrão não aparece no endereço. E `abacaxi`, que não é um número, caiu na tela de erro, sem uma linha sua.

E os enganos do começo, agora:

```text O que o analisador diz de LivroRoute(id: 'quarenta e dois') e de LivroRoute()
error - The argument type 'String' can't be assigned to the parameter type 'int'.
error - The named parameter 'id' is required, but there's no corresponding argument.
```

## Que tipos cabem

`int`, `double`, `bool`, `String`, `DateTime`, `Uri`, `enum` e listas deles. Se o campo pode faltar no endereço, ele é **opcional**, com `?` ou com valor padrão.

Um objeto inteiro vai em um campo chamado **`$extra`**. Valem os mesmos [cuidados do extra](/conceitos/go-router-no-flutter): por um link, ele não vem.

As classes também aceitam `redirect` e `buildPage`, para regras e transições. As abas têm as suas versões: `TypedStatefulShellRoute`.

## Vale a pena?

| Situação | Sugestão |
| --- | --- |
| Cinco telas, um programador | Texto, com os caminhos em constantes |
| Muitas telas com parâmetros | Tipos |
| Já usa build_runner para JSON ou estado | Tipos: o custo já está pago |
| Equipe grande, rotas mudando | Tipos |

O preço é um passo a mais e um arquivo gerado. Em projetos sem nenhum gerador, uma classe à mão resolve boa parte:

```dart
abstract final class Rotas {
  static const estante = '/';
  static String livro(int id) => '/livros/$id';
}
```

> [!sim] Um arquivo de rotas, como um índice
>
> Quem chega ao projeto lê ali todas as telas e o que cada uma precisa. Mantenha a tela em si em outro arquivo, e só o `build` aqui.

> [!nao] Editar o arquivo .g.dart
>
> Na próxima geração, some tudo. Se algo parece errado nele, a causa está na sua classe.

> [!atencao] Gerado entra no Git?
>
> Há equipes que guardam os `.g.dart` e outras que geram a cada montagem. As duas funcionam. O que não funciona é **misturar**: um arquivo gerado velho, guardado, com uma rota nova. Escolha uma regra e ponha a conferência no [CI](/conceitos/ci-cd-para-flutter).
