> [!definicao]
>
> Um **modal** é algo que aparece por cima e **bloqueia** o que está atrás até ser fechado: diálogo, folha, menu. No Flutter, ele é uma **rota**, como uma tela, empilhada no mesmo [`Navigator`](/conceitos/navigator-no-flutter). A diferença é que não cobre tudo.

> [!analogia] A mesinha do avião
>
> A mesinha **desce sobre o seu colo**. Você ainda vê a poltrona e a janela, mas não levanta sem antes **fechar a mesinha**. Quem está com pressa e tenta levantar com ela aberta derruba o café. Ela não é outra poltrona: faz parte **desta**. Fechou, tudo volta a ser como antes.

```animacao
mesinha-do-aviao-fl
```

## Está na pilha

```text O que um observador do Navigator viu
Abriu                  tela
showModalBottomSheet   tela > folha
showDialog             tela > folha > diálogo
Botão de voltar        tela > folha
Tocou fora da folha    tela
```

Saber disso explica muita coisa:

- **`Navigator.pop(context, valor)`** fecha o diálogo e devolve a resposta, igual a uma tela.
- O **botão de voltar** fecha o modal, e não a tela.
- Um [`PopScope`](/conceitos/botao-voltar-e-gesto-de-voltar-no-flutter) dentro da folha impede fechá-la com um rascunho. Desde o `material_ui` 1.13, isso vale também para o arraste e para o toque fora.
- Fechar duas vezes tira **a tela de baixo**. É o defeito do botão tocado duas vezes: o primeiro toque fecha o diálogo, e o segundo, a tela.

O aviso rápido, o `SnackBar`, **não** é uma rota. Nem o menu lateral.

## Qual pilha? A de fora

Com [abas](/conceitos/abas-e-rotas-aninhadas-no-flutter), há um Navigator dentro do outro. Os dois comandos escolhem lados diferentes:

| Comando | Pilha padrão | Efeito |
| --- | --- | --- |
| `showDialog` | A de **fora** | Cobre tudo, inclusive a barra de abas |
| `showModalBottomSheet` | A **mais próxima** | Fica dentro da aba, acima da barra |

O **`useRootNavigator`** troca o lado. Para uma folha que deve cobrir a barra, use `useRootNavigator: true`.

E aí mora o erro do “fechei a tela errada”: o diálogo está na pilha de fora, e `Navigator.pop` com o `context` da **tela** age na de dentro. Use o `context` que o `builder` do diálogo entrega.

## Quando o modal merece endereço

Os filtros da busca, o livro em uma folha rápida: se a pessoa pode querer **mandar o link**, ou se a página será recarregada na web, faça dele uma rota de verdade. No go_router, uma `Page` própria:

```dart pagina.dart
import 'package:material_ui/material_ui.dart';

class PaginaDeDialogo<T> extends Page<T> {
  const PaginaDeDialogo({super.key, required this.child});

  final Widget child;

  @override
  Route<T> createRoute(BuildContext context) => DialogRoute<T>(
    context: context,
    settings: this,
    builder: (context) => Dialog(child: child),
  );
}
```

```dart rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'pagina.dart';

GoRouter criarRotas() => GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, estado) => const Scaffold(body: Text('Estante')),
      routes: [
        GoRoute(
          path: 'filtros',
          pageBuilder: (context, estado) => PaginaDeDialogo<void>(
            key: estado.pageKey,
            child: const Text('Filtros'),
          ),
        ),
      ],
    ),
  ],
);
```

```text
Abriu por /filtros:  Estante visível, Filtros abertos, endereço /filtros
Tocou fora:          Estante visível, Filtros fechados, endereço /
```

A rota `filtros` mora dentro de `/`. Por isso a Estante aparece atrás mesmo para quem chegou pelo link. E o endereço acompanha o fechamento.

## Tela, folha ou diálogo?

**Quanto isso ocupa a pessoa?**

```fluxo
Uma decisão curta, sim ou não: diálogo
Algumas opções ligadas ao que está na tela: folha
Mais de três campos, ou rolagem: tela, com fullscreenDialog
Precisa ser vista junto com a lista, em tela larga: painel ao lado
```

Em telas largas, uma folha que sobe do rodapé fica perdida. A mesma escolha pode abrir um diálogo ou um painel, decidida pela [largura](/conceitos/layout-responsivo-e-adaptativo-no-flutter).

> [!sim] Trave o segundo toque
>
> Desligue o botão do diálogo no primeiro toque, ou confira `ModalRoute.of(context)?.isCurrent` antes do `pop`. Evita fechar a tela de baixo.

> [!nao] Modal que abre outro modal
>
> A folha abre um diálogo, que abre outra folha, e a pessoa perde a conta de quantas vezes deve voltar. Se há etapas, é uma tela.

> [!atencao] Dê nome às rotas dos modais
>
> Ferramentas de medição de uso escutam o Navigator por um observador e anotam o **nome** da rota. Diálogo sem nome aparece como `null` no relatório. Use `routeSettings: const RouteSettings(name: '/confirmar-devolucao')`.
