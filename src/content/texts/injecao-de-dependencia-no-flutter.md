> [!definicao]
>
> **Injeção de dependência** é uma classe **receber** aquilo de que precisa, em vez de criar ou procurar por conta própria. Quase sempre, é um parâmetro no construtor. O nome assusta mais que a ideia.

> [!analogia] O músico e o palco
>
> O baterista de uma turnê não carrega a bateria no avião. Ele chega, e o instrumento **está no palco**, montado por alguém. Em cada cidade é outro, e ele toca igual. No ensaio, entregam uma bateria muda, para não acordar os vizinhos. Se ele só soubesse tocar na que tem em casa, não haveria turnê.

```animacao
bateria-no-palco-fl
```

## Antes: cada um busca o seu

```dart antes.dart
class Relogio {
  static final instancia = Relogio._();
  Relogio._();
  DateTime agora() => DateTime.now();
}

class Banco {
  static final instancia = Banco._();
  Banco._();
  final prazos = <String, DateTime>{};
}

class Renovar {
  DateTime call(String livro) {
    final novo = Relogio.instancia.agora().add(const Duration(days: 14));
    return Banco.instancia.prazos[livro] = novo;
  }
}
```

O construtor de `Renovar` está vazio, e isso é **mentira**: ele depende de duas coisas. Só se descobre lendo o corpo. E veja o que acontece com os testes:

```dart
import 'package:test/test.dart';

import 'antes.dart';

void main() {
  test('o primeiro', () {
    Renovar()('Iracema');
    print('depois do primeiro: ${Banco.instancia.prazos.length}');
  });
  test('o segundo começa sujo', () {
    print('antes do segundo: ${Banco.instancia.prazos.length}');
  });
}
```

```text
depois do primeiro: 1
antes do segundo: 1
```

O segundo teste herdou o banco do primeiro. Passa sozinho e falha em conjunto, ou o contrário. É o tipo de defeito que come uma tarde.

## Depois: cada um recebe

```dart renovar.dart
abstract interface class Prazos {
  Future<void> guardar(String livro, DateTime prazo);
}

class Renovar {
  const Renovar({required this.prazos, required this.agora});

  final Prazos prazos;
  final DateTime Function() agora;

  Future<DateTime> call(String livro) async {
    final novo = agora().add(const Duration(days: 14));
    await prazos.guardar(livro, novo);
    return novo;
  }
}
```

```dart
import 'renovar.dart';

class PrazosNaMemoria implements Prazos {
  final guardados = <String, DateTime>{};
  @override
  Future<void> guardar(String livro, DateTime prazo) async => guardados[livro] = prazo;
}

Future<void> main() async {
  final prazos = PrazosNaMemoria();
  final renovar = Renovar(prazos: prazos, agora: () => DateTime(2027, 3, 2));
  print(await renovar('Iracema'));
}
```

```text
2027-03-16 00:00:00.000
```

É isso. Injeção de dependência **está pronta aqui**, sem pacote nenhum. O construtor virou a lista honesta do que a classe precisa.

## Quem cria, então?

Alguém tem de escrever `Renovar(prazos: ...)`. Se cada tela fizer isso, o problema só mudou de lugar. A resposta é **um lugar só**, perto do `main`, chamado de **raiz de composição**:

```dart montagem.dart
class Api {
  Api(this.endereco);
  final String endereco;
}

class Emprestimos {
  Emprestimos(this._api);
  final Api _api;
  String get origem => _api.endereco;
}

class Renovar {
  Renovar(this.emprestimos);
  final Emprestimos emprestimos;
}

/// Tudo o que o aplicativo usa, criado uma vez.
class Dependencias {
  Dependencias({required String endereco}) : _api = Api(endereco);

  final Api _api;
  late final emprestimos = Emprestimos(_api); // só nasce quando alguém pedir
  late final renovar = Renovar(emprestimos);
}

void main() {
  final producao = Dependencias(endereco: 'https://api.exemplo.com.br');
  final teste = Dependencias(endereco: 'http://127.0.0.1:8080');
  print(producao.renovar.emprestimos.origem);
  print(teste.renovar.emprestimos.origem);
  print(identical(producao.emprestimos, producao.renovar.emprestimos));
}
```

```text
https://api.exemplo.com.br
http://127.0.0.1:8080
true
```

Trocar o ambiente inteiro é uma linha. E `emprestimos` é o **mesmo objeto** para todos, sem ser um singleton: basta haver uma `Dependencias` só. Esta classe pode atender um aplicativo de tamanho médio por anos.

## O problema próprio do Flutter

A tela que precisa de `Renovar` está vinte widgets abaixo da raiz. Passar o objeto por vinte construtores irrita todo mundo. É **para isso** que servem os pacotes. Eles não injetam melhor: eles **levam mais longe**.

### Com provider

O objeto fica na árvore, e quem está abaixo pergunta pelo tipo. É o que o guia oficial de arquitetura do Flutter recomenda:

```dart
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';

class Api {
  Api() {
    print('Api criada');
  }
  void fechar() => print('Api fechada');
}

class Emprestimos {
  Emprestimos(this.api);
  final Api api;
}

class BemLaEmbaixo extends StatelessWidget {
  const BemLaEmbaixo({super.key});

  @override
  Widget build(BuildContext context) {
    print('recebi: ${context.read<Emprestimos>().runtimeType}');
    return const SizedBox();
  }
}

void main() {
  testWidgets('desce pela árvore e morre com ela', (tester) async {
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          Provider(create: (_) => Api(), dispose: (_, api) => api.fechar()),
          Provider(create: (contexto) => Emprestimos(contexto.read())),
        ],
        child: const Center(child: BemLaEmbaixo()),
      ),
    );
    await tester.pumpWidget(const SizedBox());
  });
}
```

```text
Api criada
recebi: Emprestimos
Api fechada
```

Repare no `dispose`. Como o objeto vive em um ponto da árvore, ele **morre com ela**. Uma dependência só da área logada pode ficar abaixo do login, e sai de cena quando a pessoa sai.

Leia o provider na **borda**: a tela pega o que precisa e passa ao controlador pelo construtor. O domínio e a aplicação nunca veem um `BuildContext`.

### Com get_it

Um registro global. Você cadastra uma vez e pede de qualquer lugar, até de onde não há widget:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';

abstract interface class Prazos {
  String get onde;
}

class PrazosNaNuvem implements Prazos {
  @override
  String get onde => 'nuvem';
}

class PrazosDeMentira implements Prazos {
  @override
  String get onde => 'mentira';
}

class Renovar {
  Renovar(this.prazos);
  final Prazos prazos;
}

final pegue = GetIt.instance;

void montar() => pegue
  ..registerLazySingleton<Prazos>(PrazosNaNuvem.new) // um para todos
  ..registerFactory(() => Renovar(pegue())); // um novo a cada pedido

void main() {
  setUp(montar);
  tearDown(pegue.reset); // sem isto, um teste suja o outro

  test('verdadeiro', () {
    print(pegue<Renovar>().prazos.onde);
    print('mesmo Prazos: ${identical(pegue<Prazos>(), pegue<Prazos>())}');
    print('mesmo Renovar: ${identical(pegue<Renovar>(), pegue<Renovar>())}');
  });

  test('trocado', () {
    pegue
      ..unregister<Prazos>()
      ..registerSingleton<Prazos>(PrazosDeMentira());
    print(pegue<Renovar>().prazos.onde);
  });
}
```

```text
nuvem
mesmo Prazos: true
mesmo Renovar: false
mentira
```

O nome correto disso é **localizador de serviços**. Usado só na montagem, é ótimo. Espalhado, `pegue<Prazos>()` no meio de uma classe volta ao primeiro problema: a dependência some do construtor. A regra é `pegue` **apenas** onde os objetos são criados e nas rotas.

Com cinquenta registros, escrever à mão cansa. O pacote `injectable` lê anotações como `@injectable` e `@LazySingleton(as: Prazos)` nas suas classes e gera o arquivo de registros, com o `build_runner`.

### Com Riverpod

Se o projeto já usa Riverpod para estado, ele **é** a injeção. Cada `Provider` diz como criar, e o teste troca com `overrides`:

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

final enderecoProvider = Provider((ref) => 'https://api.exemplo.com.br');
final emprestimosProvider = Provider((ref) => 'empréstimos de ${ref.watch(enderecoProvider)}');

void main() {
  test('troca só para este teste', () {
    final comum = ProviderContainer.test();
    final deTeste = ProviderContainer.test(
      overrides: [enderecoProvider.overrideWithValue('memória')],
    );
    print(comum.read(emprestimosProvider));
    print(deTeste.read(emprestimosProvider));
  });
}
```

```text
empréstimos de https://api.exemplo.com.br
empréstimos de memória
```

## Qual escolher

| Situação | Caminho |
| --- | --- |
| Projeto pequeno | Uma classe `Dependencias` e construtores |
| Estado com `ChangeNotifier` ou BLoC | `provider`, ou o `RepositoryProvider` do `flutter_bloc` |
| Estado com Riverpod | O próprio Riverpod |
| Muito código sem widget: tarefas em segundo plano, pacotes em Dart puro | `get_it`, com `injectable` se crescer |

Não use dois. Ter `provider` para a tela e `get_it` para o resto cria duas listas do que existe.

Uma diferença importa muito: **quando o erro aparece**. No construtor, esquecer uma dependência não compila. No `provider` e no `get_it`, só falha **ao abrir a tela**. Um teste que monta tudo e abre cada rota evita a surpresa.

## O tempo de vida

| Vive | Exemplo | Erro comum |
| --- | --- | --- |
| Enquanto o aplicativo | Cliente HTTP, banco, repositório | Criar um por tela, e perder o cache |
| Enquanto a pessoa está logada | Sessão, dados da conta | Sobrar depois do logout, e mostrar os livros de outra pessoa |
| Enquanto a tela | Controlador | Guardar para sempre, e reabrir a tela com texto velho |
| Um uso | Caso de uso | Nenhum: criar de novo é barato |

O segundo caso é o mais sério. No logout, **jogue fora o conjunto**, e não os campos um a um.

> [!sim] Construtor em tudo, pacote na ponta
>
> As classes não sabem qual pacote você usa. Trocar `get_it` por Riverpod muda a montagem e as telas, e nem uma linha de regra.

> [!nao] Passar o `BuildContext` ou o `GetIt` como dependência
>
> `Renovar(context)`. A classe agora depende de tudo o que existe, e o teste precisa montar o mundo.

> [!atencao] Construtor com nove parâmetros
>
> A injeção não criou o problema, ela o mostrou. Uma classe que precisa de nove coisas faz coisas demais. Divida antes de procurar um pacote que esconda os nove.
