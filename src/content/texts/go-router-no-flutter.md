> [!definicao]
>
> **`go_router`** é o pacote de navegação mantido pela equipe do Flutter. Em vez de mandar abrir uma **tela**, você manda ir a um **endereço**: `/livros/42`. Uma tabela, escrita em um lugar só, diz que tela responde a cada endereço.

> [!analogia] O endereço no papel
>
> Você entra no táxi. Pode ir dizendo: “vira à direita, segue, agora esquerda”. Funciona, enquanto você souber o caminho **a partir dali**. Ou pode entregar um papel com o **endereço**. Aí tanto faz onde o carro está, quem escreveu ou se você já esteve lá. O `Navigator` recebe instruções. O `go_router` recebe o papel.

```animacao
endereco-no-papel-fl
```

## A tabela

```bash
flutter pub add go_router
```

```dart rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

GoRouter criarRotas() => GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, estado) => const Tela('Estante'),
      routes: [
        GoRoute(
          path: 'livros/:id',
          builder: (context, estado) =>
              Tela('Livro ${estado.pathParameters['id']}'),
        ),
      ],
    ),
    GoRoute(
      path: '/busca',
      builder: (context, estado) =>
          Tela('Busca por ${estado.uri.queryParameters['termo'] ?? 'tudo'}'),
    ),
  ],
  errorBuilder: (context, estado) => Tela('Não achei ${estado.uri}'),
);

class Tela extends StatelessWidget {
  const Tela(this.titulo, {super.key});

  final String titulo;

  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(title: Text(titulo)));
}
```

```dart app.dart
import 'package:material_ui/material_ui.dart';

import 'rotas.dart';

final _rotas = criarRotas();

void main() => runApp(MaterialApp.router(routerConfig: _rotas));
```

- **`:id`** é um **parâmetro**: aceita qualquer trecho naquele ponto.
- O que vem depois do **`?`**, como em `/busca?termo=machado`, são os `queryParameters`.
- O `GoRouter` é criado **uma vez**. Dentro do `build`, cada desenho faria um novo, e a pessoa voltaria ao início.

## go ou push?

É a dúvida de todo mundo, e a resposta está na **pilha**:

```text A pilha, da base ao topo
Abriu                    Estante
go('/busca?termo=mar')   Busca por mar
push('/livros/42')       Busca por mar > Livro 42
pop()                    Busca por mar
go('/livros/42')         Estante > Livro 42
pop()                    Estante
go('/caderno')           Não achei /caderno
```

- **`go`** apaga a pilha e monta a do endereço. `/livros/42` mora **dentro** de `/`, então a `Estante` vem embaixo, e a seta de voltar funciona mesmo para quem chegou direto.
- **`push`** põe a tela por cima **do que houver**. Voltar leva à busca.

| Use `go` | Use `push` |
| --- | --- |
| Trocar de seção | Abrir algo e voltar para onde estava |
| Depois de entrar na conta | Esperar uma resposta: `await context.push<String>(...)` |
| Na web, como padrão | Telas que servem a várias seções |

Nas telas, escreva `context.go('/livros/42')` e `context.push(...)`.

## Mandar um objeto junto

`context.push('/livros/42', extra: livro)` entrega o livro sem passar pelo endereço, em `estado.extra`. Trate como um **atalho**: por um link, ou ao recarregar a página na web, ele não vem. A tela precisa saber buscar pelo `id`.

## O que mais mora na tabela

- **`redirect`**: mandar para outro lugar, base das [rotas protegidas](/conceitos/rotas-protegidas-por-login-no-flutter).
- **`StatefulShellRoute`**: [abas com pilha própria](/conceitos/abas-e-rotas-aninhadas-no-flutter).
- **`pageBuilder`**: [transições próprias](/conceitos/transicoes-proprias-no-flutter).
- **`errorBuilder`**: a tela de endereço que não existe. Ofereça um caminho de volta.

> [!sim] Desenhe os endereços primeiro
>
> Escreva a lista em papel: `/`, `/livros/:id`, `/reservas`, `/perfil`. Se dois endereços mostram a mesma coisa, ou se uma tela não tem um natural, o desenho do aplicativo merece uma conversa.

> [!nao] Endereço montado com texto solto
>
> `context.go('/busca?termo=$termo')` quebra se o termo tiver `&` ou `?`. Use `Uri(path: '/busca', queryParameters: {'termo': termo}).toString()`, ou [rotas com tipos](/conceitos/rotas-com-tipos-no-flutter).

> [!atencao] Parâmetro é sempre texto
>
> `pathParameters['id']` é uma `String`, e vem de fora: alguém pode escrever `/livros/abacaxi`. Converta com `int.tryParse` e mostre a tela de “não encontrado” quando der `null`.
