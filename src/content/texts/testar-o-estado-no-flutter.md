> [!definicao]
>
> **Testar o estado** é conferir as regras do aplicativo **sem abrir tela**: a cesta recusa o quarto livro? A busca passa por “buscando” antes de “achou”? Se o estado vive em uma classe separada dos widgets, isso é um teste comum de Dart, que roda em milissegundos. Depois, em outro teste, a tela recebe um estado pronto e só precisa provar que o desenha.

> [!analogia] O simulador de voo
>
> O piloto treina pane no motor no **simulador**, não a dez mil metros. Lá, o instrutor aperta um botão e o motor falha, na hora que ele quiser, quantas vezes quiser. A cabine é de verdade; **o céu é falso**. Nos testes, a sua classe é a cabine. A rede, o relógio e o banco são o céu: você troca por versões falsas e provoca a pane.

```animacao
simulador-de-voo-fl
```

## O que vamos testar

```dart busca.dart
import 'package:equatable/equatable.dart';
import 'package:flutter/foundation.dart';

sealed class Estado extends Equatable {
  const Estado();

  @override
  List<Object?> get props => [];
}

class Parada extends Estado {
  const Parada();
}

class Buscando extends Estado {
  const Buscando();
}

class Achou extends Estado {
  const Achou(this.livros);

  final List<String> livros;

  @override
  List<Object?> get props => [livros];
}

class Falhou extends Estado {
  const Falhou();
}

abstract interface class Catalogo {
  Future<List<String>> procurar(String termo);
}

class Busca extends ValueNotifier<Estado> {
  Busca(this._catalogo) : super(const Parada());

  final Catalogo _catalogo;

  Future<void> buscar(String termo) async {
    value = const Buscando();
    try {
      value = Achou(await _catalogo.procurar(termo));
    } on Exception {
      value = const Falhou();
    }
  }
}
```

Duas escolhas tornam a classe testável. Ela **recebe** o catálogo, em vez de criar um. E os estados têm [igualdade](/conceitos/igualdade-e-hashcode-em-dart).

## O céu falso

```dart catalogo_falso.dart
import 'busca.dart';

class CatalogoFalso implements Catalogo {
  List<String> resposta = ['Iracema'];
  bool foraDoAr = false;

  @override
  Future<List<String>> procurar(String termo) async {
    if (foraDoAr) throw Exception('sem rede');
    return resposta;
  }
}
```

Uma classe curta, com um botão de pane. É um **fake**. A diferença para os mocks está em [fakes ou mocks](/conceitos/fakes-ou-mocks-no-flutter).

## Sem biblioteca

```dart busca_test.dart
import 'package:flutter_test/flutter_test.dart';

import 'busca.dart';
import 'catalogo_falso.dart';

void main() {
  late CatalogoFalso catalogo;
  late Busca busca;
  late List<Estado> vistos;

  setUp(() {
    catalogo = CatalogoFalso();
    busca = Busca(catalogo);
    vistos = [];
    busca.addListener(() => vistos.add(busca.value));
    addTearDown(busca.dispose);
  });

  test('mostra a espera e depois os livros', () async {
    await busca.buscar('ira');
    expect(vistos, const [
      Buscando(),
      Achou(['Iracema']),
    ]);
  });

  test('sem rede, termina em falha', () async {
    catalogo.foraDoAr = true;
    await busca.buscar('ira');
    expect(vistos, const [Buscando(), Falhou()]);
  });
}
```

Guardamos **toda a sequência**. Conferir só o último estado deixaria passar o caso em que alguém apaga a linha do `Buscando`, e a tela fica muda durante a espera.

O `setUp` monta tudo de novo antes de cada teste. Assim, um não herda a sujeira do outro.

## Quando falta a igualdade

O mesmo teste, com uma classe `Achou` sem `==`:

```text
Expected: [Instance of 'Achou']
  Actual: [Instance of 'Achou']
   Which: at location [0] is <Instance of 'Achou'> instead of <Instance of 'Achou'>
```

“Esperava `Achou`, veio `Achou`.” Quando uma mensagem de teste parecer absurda assim, procure a igualdade que falta.

## Com Riverpod

O **`ProviderContainer.test`** é o `ProviderScope` sem tela, e se descarta no fim. O **`overrides`** troca o céu:

```dart riverpod_test.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'busca.dart';
import 'catalogo_falso.dart';

final catalogoProvider = Provider<Catalogo>(
  (ref) => throw UnimplementedError('ligue o catálogo no ProviderScope'),
);

final livrosProvider = FutureProvider.family<List<String>, String>(
  (ref, termo) => ref.watch(catalogoProvider).procurar(termo),
);

void main() {
  test('busca os livros no catálogo', () async {
    final container = ProviderContainer.test(
      overrides: [catalogoProvider.overrideWithValue(CatalogoFalso())],
    );
    expect(await container.read(livrosProvider('ira').future), ['Iracema']);
  });

  test('entrega o erro', () async {
    final container = ProviderContainer.test(
      retry: (_, _) => null,
      overrides: [
        catalogoProvider.overrideWithValue(CatalogoFalso()..foraDoAr = true),
      ],
    );
    final ouvinte = container.listen(livrosProvider('ira'), (_, _) {});
    await pumpEventQueue();
    expect(ouvinte.read().hasError, isTrue);
  });
}
```

O `retry` desligado importa: o Riverpod [tenta de novo sozinho](/conceitos/riverpod), e quem espera pelo `.future` só recebe o erro depois da última tentativa, uns 38 segundos mais tarde. No segundo teste, o `listen` segura o provider vivo, e o `pumpEventQueue` deixa a fila de tarefas andar.

## Com Bloc

O pacote `bloc_test` já traz a gravação da sequência:

```dart bloc_test.dart
import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';

import 'busca.dart';
import 'catalogo_falso.dart';

class BuscaCubit extends Cubit<Estado> {
  BuscaCubit(this._catalogo) : super(const Parada());

  final Catalogo _catalogo;

  Future<void> buscar(String termo) async {
    emit(const Buscando());
    try {
      emit(Achou(await _catalogo.procurar(termo)));
    } on Exception {
      emit(const Falhou());
    }
  }
}

void main() {
  blocTest<BuscaCubit, Estado>(
    'sem rede, termina em falha',
    build: () => BuscaCubit(CatalogoFalso()..foraDoAr = true),
    act: (cubit) => cubit.buscar('ira'),
    expect: () => const [Buscando(), Falhou()],
  );
}
```

`build` cria, `act` age, `expect` confere, e o fechamento é automático. O estado inicial **não** entra na lista. Só o que foi emitido depois.

## A tela com um estado pronto

A regra já foi provada. No teste da tela, ponha o estado que interessa e confira o desenho:

```dart tela_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'busca.dart';
import 'catalogo_falso.dart';

class Resultado extends StatelessWidget {
  const Resultado({super.key, required this.busca});

  final Busca busca;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: busca,
    builder: (context, estado, _) => switch (estado) {
      Parada() => const Text('Procure um livro'),
      Buscando() => const CircularProgressIndicator(),
      Achou(:final livros) => Text(livros.join(', ')),
      Falhou() => const Text('Não carregou'),
    },
  );
}

void main() {
  testWidgets('cada estado tem a sua cara', (tester) async {
    final busca = Busca(CatalogoFalso());
    addTearDown(busca.dispose);
    await tester.pumpWidget(MaterialApp(home: Resultado(busca: busca)));

    busca.value = const Falhou();
    await tester.pump();
    expect(find.text('Não carregou'), findsOneWidget);

    busca.value = const Buscando();
    await tester.pump();
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
  });
}
```

Mostrar a rodinha com a rede de verdade exigiria acertar o instante. Aqui, é só pedir. O `pump` desenha um quadro. Evite o `pumpAndSettle` com a rodinha na tela: ele espera as animações acabarem, e a rodinha **não acaba**.

## O que testar primeiro

**Por onde começar**

```fluxo
As regras: limite, repetido, prazo
A sequência: espera, depois resultado
A pane: rede fora, resposta sem itens
A corrida: duas buscas, a primeira mais lenta
A tela: uma vez por estado
```

A corrida é a que mais escapa. A `Busca` deste artigo, aliás, **tem esse defeito**. O conserto está em [estados de espera, erro e sucesso](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter), e um teste com dois tempos de resposta o revela.

> [!sim] Teste o que a pessoa percebe
>
> Não confira quantas vezes o `notifyListeners` foi chamado nem o nome de um campo privado. Se o teste quebra quando você só reorganiza o código, ele está olhando para o lugar errado.

> [!atencao] Difícil de testar?
>
> Se a classe precisa de `BuildContext`, de uma tela aberta e de internet para ser testada, o problema está nela. Passe as dependências pelo construtor, e o teste fica curto.
