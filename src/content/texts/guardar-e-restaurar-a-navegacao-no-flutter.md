> [!definicao]
>
> **Restauração de estado** é devolver a pessoa ao ponto em que estava, depois de o **sistema** ter encerrado o aplicativo **em segundo plano**. O Flutter entrega ao sistema um pacotinho com a tela atual, a rolagem e os textos. Quando o aplicativo reabre, recebe o pacotinho de volta.

> [!analogia] O jogo salvo
>
> Você está na fase 7, e alguém desliga o videogame da tomada. Se o jogo **salva sozinho** a cada passo, você religa e está na fase 7, com a mesma espada. Se não salva, volta à fase 1. O arquivo salvo não contém o jogo inteiro, com gráficos e músicas: só **fase 7, espada, três vidas**. O resto o jogo monta de novo.

```animacao
jogo-salvo-fl
```

## Quando acontece

A pessoa escreve um recado, sai para ver uma foto na câmera e volta. A câmera pediu muita memória, e o sistema **encerrou** o Sebinho. Para ela, o aplicativo “perdeu tudo do nada”.

Não acontece no seu computador, nem no celular novo com muita memória. Acontece com quem tem um aparelho simples, e quase nunca vira reclamação: a pessoa só desiste.

Se é a **pessoa** que fecha o aplicativo de propósito, arrastando-o para fora da lista, o pacotinho é descartado. Ela quis recomeçar.

## Ligar

Dois nomes no alto, e a navegação já é restaurada:

```dart app.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

final rotas = GoRouter(
  restorationScopeId: 'rotas',
  routes: [
    GoRoute(path: '/', builder: (context, estado) => const Text('Estante')),
  ],
);

void main() => runApp(
  MaterialApp.router(restorationScopeId: 'app', routerConfig: rotas),
);
```

Sem o go_router, use as versões `restorable` do Navigator, como `restorablePush`.

Muitos widgets do Flutter já sabem se guardar. Basta dar um nome: `ListView(restorationId: 'lista')`, `TextField(restorationId: 'recado')`.

## O que é seu

Para um valor do seu [`State`](/conceitos/ciclo-de-vida-do-state-no-flutter), use o **`RestorationMixin`** e um tipo `Restorable`:

```dart reserva.dart
import 'package:material_ui/material_ui.dart';

class Reserva extends StatefulWidget {
  const Reserva({super.key});

  @override
  State<Reserva> createState() => _ReservaState();
}

class _ReservaState extends State<Reserva> with RestorationMixin {
  final _semanas = RestorableInt(1);

  @override
  String get restorationId => 'reserva';

  @override
  void restoreState(RestorationBucket? antigo, bool primeiraVez) {
    registerForRestoration(_semanas, 'semanas');
  }

  @override
  void dispose() {
    _semanas.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        TextButton(
          onPressed: () => setState(() => _semanas.value++),
          child: Text('${_semanas.value} semanas'),
        ),
        const TextField(restorationId: 'recado'),
      ],
    );
  }
}
```

- **`restorationId`** é o nome desta peça no arquivo salvo.
- **`registerForRestoration`** liga cada valor a um nome dentro dele.
- Existem `RestorableBool`, `RestorableString`, `RestorableDateTime`, `RestorableEnum` e outros.

O teste de widget tem um comando que **simula** o encerramento: `restartAndRestore`. Rolamos a lista, abrimos a reserva, mudamos os dois campos e encerramos:

```text Depois de encerrar e reabrir
Sem os nomes:
  tela: lista, rolagem em 0
Com os nomes:
  tela: reserva, 2 semanas, recado 'Volto sexta'
  ao voltar: lista, rolagem em 600
```

## O que guardar aqui

O pacotinho é pequeno. No Android, passar de 1 MB **derruba** o aplicativo.

| Guarde aqui | Guarde em outro lugar |
| --- | --- |
| Tela aberta, aba, rolagem | Livros e reservas: [banco local](/conceitos/banco-local-com-drift) |
| Texto digitado e não enviado | Preferências: [shared_preferences](/conceitos/shared-preferences-no-flutter) |
| Passo de um formulário | Sessão: [armazenamento seguro](/conceitos/dados-sensiveis-no-flutter) |
| O **código** do livro aberto | O livro inteiro |

A regra: guarde o suficiente para **remontar**, e não o resultado montado.

Um rascunho valioso merece mais do que isto. Como o fechamento de propósito descarta o pacotinho, salve o texto longo também no aparelho.

## Testar em um aparelho

No Android, nas opções do desenvolvedor, há **“não manter atividades”**: o sistema encerra a tela assim que você sai dela. No iPhone, a restauração depende ainda de um ajuste no Xcode, o *Restoration ID* da tela inicial. No [teste automático](/conceitos/testes-de-unidade-e-de-widget-no-flutter), `restartAndRestore()`, como acima.

> [!sim] Comece pelos dois nomes do alto
>
> Tela certa e rolagem certa já resolvem a maior parte da irritação. Os campos vêm depois, começando pelo formulário mais comprido.

> [!nao] restorationId repetido
>
> Duas listas com o nome `lista` no mesmo nível disputam a mesma gaveta, e o Flutter acusa erro. Use nomes por tela.

> [!atencao] Rota com extra não volta inteira
>
> O objeto mandado em `extra` precisa virar texto para ser guardado, e uma classe sua não sabe fazer isso sozinha. A tela reabre **sem** ele. É mais um motivo para a rota levar o `id`, e a tela saber buscar.
