> [!definicao]
>
> O Dart limpa a memória sozinho. Um **coletor de lixo** passa de tempos em tempos e recolhe os objetos que ninguém mais alcança. **Vazamento** é quando um objeto que não serve mais continua alcançável, porque alguém ainda guarda o caminho até ele. O coletor respeita o caminho, e a memória só cresce.

> [!analogia] O guarda-volumes da rodoviária
>
> Você deixa a mala no armário e recebe uma **ficha**. O funcionário nunca abre um armário cuja ficha está na rua: vai que o dono volta? Toda noite, ele esvazia só os armários com a ficha **devolvida**. Agora imagine quem embarca com a ficha esquecida no bolso, todos os dias. Nenhuma mala é buscada, nenhum armário é liberado. O funcionário trabalha direito, e o guarda-volumes **lota** do mesmo jeito.

```animacao
guarda-volumes-fl
```

## Uma ficha no bolso errado

A tela da fila escuta os avisos da loja. Falta uma linha:

```dart tela_da_fila.dart
import 'dart:async';

import 'package:flutter/widgets.dart';

/// Vive enquanto o aplicativo vive.
final avisosDaLoja = StreamController<int>.broadcast();

/// Só para o teste: aponta para a tela sem segurá-la.
WeakReference<State>? ultimaTela;

class TelaDaFila extends StatefulWidget {
  const TelaDaFila({super.key, required this.cancela});

  final bool cancela;

  @override
  State<TelaDaFila> createState() => _TelaDaFilaState();
}

class _TelaDaFilaState extends State<TelaDaFila> {
  late final StreamSubscription<int> _escuta;
  final _capas = List.filled(100000, 0); // algo grande
  int _posicao = 0;

  @override
  void initState() {
    super.initState();
    ultimaTela = WeakReference(this);
    _escuta = avisosDaLoja.stream.listen((n) {
      if (mounted) setState(() => _posicao = n);
    });
  }

  @override
  void dispose() {
    if (widget.cancela) unawaited(_escuta.cancel());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Text(
    'Sua posição: $_posicao, ${_capas.length} pontos de capa',
    textDirection: TextDirection.ltr,
  );
}
```

Abrimos e fechamos a tela, pedimos ao coletor que passe e perguntamos se ela ainda existe:

```text
sem cancel(): a tela fechada continua na memória
com cancel(): a tela fechada foi recolhida
```

Quem segura a tela fechada? Siga as setas, do que vive para sempre até ela:

**O caminho que retém**

```fluxo
avisosDaLoja, que nunca morre
guarda a lista de quem escuta
a escuta guarda a função (n) => setState
a função guarda o this
o this é a tela, com as capas junto
```

Esse trajeto se chama *retaining path*. O `if (mounted)` evitou o erro e **escondeu** o vazamento: a tela fantasma continua sendo chamada, a cada aviso, calada.

Uma por vez não se nota. Quem abre a fila vinte vezes por dia tem vinte telas fantasmas, com vinte listas de capas.

## Quem costuma ficar com a ficha

| Suspeito | Como devolver |
| --- | --- |
| `stream.listen` | `cancel()` na escuta |
| `Timer.periodic` | `cancel()` |
| `addListener` em algo que vive mais | `removeListener` |
| `AnimationController`, `TextEditingController`, `ScrollController`, `FocusNode` | `dispose()` |
| Variável global ou `static` com `context` | Não guarde `context` |
| Mapa usado como cache, sem limite | Limite de itens, ou descarte o mais antigo |
| Função guardada em um serviço | O serviço oferece um jeito de sair |

Tudo o que o `State` abriu, o `dispose` fecha, na ordem inversa. O [ciclo de vida](/conceitos/ciclo-de-vida-do-state-no-flutter) mostra onde cada coisa vai. Pacotes de estado como o [Riverpod](/conceitos/riverpod) fazem essa limpeza por você.

## Um fiscal nos testes

O Flutter traz o **`leak_tracker`**, que vigia os objetos com `dispose` durante os testes de widget. Ligue para o projeto todo em um arquivo com nome especial, que o `flutter test` executa antes dos outros:

```dart test/flutter_test_config.dart
import 'dart:async';

import 'package:leak_tracker_flutter_testing/leak_tracker_flutter_testing.dart';

Future<void> testExecutable(FutureOr<void> Function() testes) async {
  LeakTesting.enable();
  LeakTesting.settings = LeakTesting.settings.withCreationStackTrace();
  await testes();
}
```

Com `flutter pub add dev:leak_tracker_flutter_testing`, você importa o pacote sem reclamação do analisador. A partir daí, um teste que deixa algo aberto **falha**. Esta busca esqueceu o `dispose` do controlador:

```dart busca.dart
import 'package:flutter/widgets.dart';

class Busca extends StatefulWidget {
  const Busca({super.key});

  @override
  State<Busca> createState() => _BuscaState();
}

class _BuscaState extends State<Busca> {
  final _texto = TextEditingController();

  @override
  Widget build(BuildContext context) =>
      Text(_texto.text, textDirection: TextDirection.ltr);
}
```

```text o que o fiscal encontrou
notDisposed: TextEditingController
```

Ele separa três casos:

- **`notDisposed`**: ninguém chamou o `dispose`. É o mais comum.
- **`notGCed`**: o `dispose` foi chamado, e alguém ainda segura o objeto.
- **`gcedLate`**: soltou, com atraso.

Com `withCreationStackTrace`, o relatório traz a linha em que o objeto **nasceu**. Já basta para achar o culpado.

## No celular, com o DevTools

O teste cobre o que você lembrou de testar. Para o resto, a aba **Memory**, em profile:

1. Em **Diff Snapshots**, tire uma foto da memória.
2. Abra e feche a tela suspeita **cinco vezes**.
3. Tire outra foto e compare as duas.
4. Procure as **suas** classes. Cinco `_TelaDaFilaState` a mais, com a tela fechada, é a prova.
5. Clique em uma delas e leia o caminho que a retém.

Repetir cinco vezes separa o vazamento do acaso. Um objeto a mais pode ser cache. Cinco são um padrão.

## Vazamento ou exagero?

| | Vazamento | Exagero (*bloat*) |
| --- | --- | --- |
| O gráfico | Sobe a cada visita e não volta | Sobe muito e estaciona |
| A causa | Algo não foi solto | Algo é maior que o preciso |
| Caso típico | Escuta sem `cancel` | [Foto de 12 megapixels](/conceitos/imagens-no-tamanho-certo-no-flutter) em um quadrinho |

O gráfico em **serrote**, que sobe e cai, é saudável: é o coletor passando. Preocupe-se quando os vales vão ficando mais altos.

Nos dois casos, o fim é igual: o sistema fecha o aplicativo sem aviso, e quase sempre primeiro no aparelho com pouca memória. No Android, o uso de memória passou a ser um dos números que afetam a visibilidade na loja, como se vê em [performance nos aparelhos dos usuários](/conceitos/performance-nos-aparelhos-dos-usuarios-no-flutter).

> [!sim] Abra e feche no mesmo lugar
>
> `initState` abre, `dispose` fecha, e as duas funções ficam lado a lado no arquivo. Quem revisa confere os pares de cima para baixo.

> [!nao] Chamar o coletor na mão
>
> Não existe um botão para isso no aplicativo publicado, e não faria falta. Se ele não recolheu, é porque ainda há um caminho. Corte o caminho.

> [!atencao] O context também é uma mala
>
> Uma função guardada em um serviço que usa `context` por dentro leva junto a tela inteira. Pegue antes o que precisa, como `final cores = Theme.of(context)`, e use só isso dentro da função.
