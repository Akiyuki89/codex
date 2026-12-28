> [!definicao]
>
> O **Riverpod** é uma biblioteca de estado em que cada dado tem uma **receita**, chamada **provider**. A receita diz como produzir o dado e de quais outros ele depende. O Riverpod cuida do resto: produz quando alguém pede, **guarda**, refaz quando uma origem muda e joga fora quando ninguém usa.

> [!analogia] A oficina que liga a máquina quando alguém chega
>
> Numa oficina sob encomenda, a máquina de estofar fica **desligada** até chegar um cliente. O primeiro pedido a liga. O segundo cliente do mesmo sofá recebe o que **já está pronto**. Se a loja de tecidos muda a cor, o estofador, que depende dela, refaz. E, quando o último cliente vai embora, a máquina é desligada para não gastar luz.

```animacao
oficina-sob-encomenda-fl
```

## A receita mais simples

```bash
flutter pub add flutter_riverpod
```

O aplicativo inteiro fica dentro de um **`ProviderScope`**, que guarda os resultados: `runApp(const ProviderScope(child: Sebinho()))`.

```dart providers.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class Catalogo {
  Future<List<String>> procurar(String termo) async {
    await Future<void>.delayed(const Duration(milliseconds: 300));
    const todos = ['Dom Casmurro', 'Iracema', 'Mar Morto'];
    return [
      for (final titulo in todos)
        if (titulo.toLowerCase().contains(termo.toLowerCase())) titulo,
    ];
  }
}

final catalogoProvider = Provider((ref) => Catalogo());

class Termo extends Notifier<String> {
  @override
  String build() => '';

  void trocar(String novo) => state = novo;
}

final termoProvider = NotifierProvider<Termo, String>(Termo.new);

final livrosProvider = FutureProvider((ref) {
  final termo = ref.watch(termoProvider);
  return ref.watch(catalogoProvider).procurar(termo);
});
```

São três tipos de receita:

- **`Provider`**: um valor ou serviço que só se lê.
- **`NotifierProvider`**: um estado que muda pelos métodos de uma classe. O `build` dá o valor inicial, e atribuir a `state` avisa quem ouve.
- **`FutureProvider`**: algo que demora.

Os nomes ficam **fora** de qualquer classe, e isso assusta. Eles são só a receita, que não muda. Os **dados** moram no `ProviderScope`.

Olhe o `livrosProvider`: ele **assiste** ao termo. Mudou o termo, a busca se refaz. Ninguém precisou chamá-la.

## Na tela

```dart tela.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import 'providers.dart';

class Estante extends ConsumerWidget {
  const Estante({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final livros = ref.watch(livrosProvider);
    return Column(
      children: [
        TextField(
          onChanged: (texto) => ref.read(termoProvider.notifier).trocar(texto),
        ),
        switch (livros) {
          AsyncValue(:final value?) => Text(value.join(', ')),
          AsyncValue(error: != null) => const Text('Não carregou'),
          AsyncValue() => const CircularProgressIndicator(),
        },
      ],
    );
  }
}
```

O **`ConsumerWidget`** é um `StatelessWidget` que recebe o **`ref`**, a sua porta para os providers.

| Método | Para quê |
| --- | --- |
| `ref.watch` | No `build`: lê e refaz quando muda |
| `ref.read` | Em um toque: lê uma vez |
| `ref.listen` | Reagir a uma mudança sem desenhar, como mostrar um aviso |
| `ref.invalidate` | Jogar o resultado fora e produzir outro |

O **`AsyncValue`** junta [espera, erro e valor](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter). Digitamos “mar” e olhamos o que ele diz em cada momento:

```text
Abriu                esperando: sim  valor: nenhum
Chegou               esperando: não  valor: Dom Casmurro, Iracema, Mar Morto
Digitou “mar”        esperando: sim  valor: Dom Casmurro, Iracema, Mar Morto
Chegou de novo       esperando: não  valor: Mar Morto
```

Na terceira linha, ele espera **e** ainda tem o valor antigo. Como o `switch` pergunta primeiro pelo valor, a lista continua na tela enquanto a nova não vem. Vale também para a falha: se a busca nova der erro, a lista antiga fica. Quer mostrar o erro? Ponha o caso dele antes.

## Uma ação que muda dados

Para dados que demoram **e** mudam, use o `AsyncNotifier`:

```dart reservas.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

class Reservas extends AsyncNotifier<List<String>> {
  @override
  Future<List<String>> build() async => ['Iracema'];

  Future<void> incluir(String titulo) async {
    final atuais = await future;
    state = AsyncData([...atuais, titulo]);
  }
}

final reservasProvider = AsyncNotifierProvider<Reservas, List<String>>(
  Reservas.new,
);
```

O **estado é trocado, não alterado**: uma [lista nova](/conceitos/imutabilidade-e-copywith-no-flutter) a cada mudança. Desde a versão 3, todos os providers comparam com `==`, e a mesma lista modificada por dentro não avisa ninguém.

## Descartar e receber parâmetros

```dart detalhe.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';

final livroProvider = FutureProvider.family<String, int>(
  isAutoDispose: true,
  (ref, id) async => 'Livro $id',
);
```

- **`family`**: uma receita com parâmetro. `livroProvider(42)` e `livroProvider(7)` são guardados separados.
- **`isAutoDispose`**: quando a última tela que usa o dado fecha, ele é descartado. Sem isso, cada livro aberto fica na memória até o aplicativo fechar.

## A nova tentativa que ninguém pediu

Desde a versão 3, um provider que **falha** é executado outra vez, sozinho. A espera começa em 200 ms e dobra até 6,4 segundos. Medimos com um servidor que sempre recusa:

```text
padrão           logo: 1, tela com erro.  Execuções em um minuto: 11
retry desligado  logo: 1, tela com erro.  Execuções em um minuto: 1
```

É uma ajuda para a internet que oscila. Atrapalha em um erro que não vai se resolver, como “livro não existe”. O parâmetro `retry`, no provider ou no `ProviderScope`, recebe o número da tentativa e o erro, e devolve quanto esperar. `null` quer dizer “desista”. Erros de programação, do tipo `Error`, não são repetidos.

## Com geração de código

O pacote `riverpod_generator` escreve a declaração por você. A função vira o provider:

```dart livro_provider.dart
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'livro_provider.g.dart';

@riverpod
Future<String> livro(Ref ref, int id) async => 'Livro $id';
```

O nome do provider sai do nome da função: `livroProvider(42)`. Os parâmetros são comuns, sem `family`, e o descarte automático já vem **ligado**. Para desligar, `@Riverpod(keepAlive: true)`. É opcional: tudo neste artigo funciona sem gerar nada.

> [!nao] Tutoriais antigos
>
> `StateProvider`, `StateNotifierProvider` e `ChangeNotifierProvider` foram para `package:flutter_riverpod/legacy.dart`. `FamilyNotifier` saiu, e `AutoDisposeNotifier` virou `Notifier`. Se o exemplo os usa, é de antes da versão 3.

> [!sim] Não faça tudo ser provider
>
> Aba aberta, texto do campo e animação continuam no [estado do widget](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter). Provider é para o que mais de uma tela usa, ou para o que vem de fora.
