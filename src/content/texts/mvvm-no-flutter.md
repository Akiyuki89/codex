> [!definicao]
>
> **MVVM** divide a tela em duas metades. A **View** são os widgets. O **ViewModel** é um objeto Dart comum com tudo o que a View mostra e tudo o que ela pode pedir. O **Model** é o resto do aplicativo: repositórios e regras.

> [!analogia] O apresentador e o teleprompter
>
> O apresentador do jornal lê o que está na tela à frente dele. Não apura notícia. Quem escreve o texto fica na sala ao lado, e **não sabe** se a câmera está perto ou longe, nem a cor da gravata. Se a notícia muda, muda o texto, e o apresentador lê o novo. Troque o apresentador, e o jornal continua.

```animacao
teleprompter-do-jornal-fl
```

## O que fica de cada lado

| No ViewModel | Na View |
| --- | --- |
| A lista de livros, já filtrada | `ListView`, espaços, cores |
| “Está procurando?” | O círculo que gira |
| `procurar(texto)` | O campo, o foco, o teclado |
| O texto do filtro | O `TextEditingController` |
| — | Animação, rolagem, tamanho da tela |

Uma regra prática: o arquivo do ViewModel pode importar `package:flutter/foundation.dart`, por causa do `ChangeNotifier`. Se aparecer `widgets.dart`, `BuildContext` ou `Color`, algo atravessou para o lado errado.

O guia oficial do Flutter recomenda essa divisão, com **um** ViewModel para cada View. E lembra que uma View não é um widget: é um conjunto deles, em geral uma tela.

## A ação e os seus três estados

Quase todo botão tem a mesma história: começa, demora, termina bem ou mal. Sem cuidado, cada um vira três campos:

```dart
bool salvando = false;
String? erroAoSalvar;
bool salvou = false;
bool removendo = false;
String? erroAoRemover; // e assim por diante
```

O guia do Flutter sugere guardar a história em um objeto, o **Command**. Esta é uma versão nossa, com os três estados em uma `sealed`:

```dart comando.dart
import 'package:flutter/foundation.dart';

sealed class Andamento<T> {
  const Andamento();
}

class Parado<T> extends Andamento<T> {
  const Parado();
}

class Rodando<T> extends Andamento<T> {
  const Rodando();
}

class Pronto<T> extends Andamento<T> {
  const Pronto(this.valor);
  final T valor;
}

class Falhou<T> extends Andamento<T> {
  const Falhou(this.erro);
  final Exception erro;
}

/// Uma ação da tela, com o seu andamento.
class Comando<E, T> extends ChangeNotifier implements ValueListenable<Andamento<T>> {
  Comando(this._acao);

  final Future<T> Function(E entrada) _acao;
  Andamento<T> _agora = const Parado();
  bool _descartado = false;

  @override
  Andamento<T> get value => _agora;
  bool get rodando => _agora is Rodando;

  Future<void> executar(E entrada) async {
    if (rodando) return; // o segundo toque não faz nada
    _mudar(const Rodando());
    try {
      _mudar(Pronto(await _acao(entrada)));
    } on Exception catch (erro) {
      _mudar(Falhou(erro));
    } finally {
      // Um Error é defeito nosso. Solta o botão e deixa o erro subir.
      if (rodando) _mudar(const Parado());
    }
  }

  /// A tela já mostrou o resultado.
  void limpar() => _mudar(const Parado());

  void _mudar(Andamento<T> novo) {
    if (_descartado) return;
    _agora = novo;
    notifyListeners();
  }

  @override
  void dispose() {
    _descartado = true;
    super.dispose();
  }
}
```

O `on Exception` é de propósito. Falta de rede é `Exception`, e a tela sabe tratar. Um defeito de programação é `Error`, e engoli-lo deixaria você sem pista: ele sobe até o relatório de falhas. O `finally` cuida para que, mesmo assim, o botão não fique travado para sempre.

## O ViewModel da busca

```dart busca.dart
import 'package:flutter/foundation.dart';

import 'comando.dart';

class Livro {
  const Livro(this.titulo, {this.disponivel = true});
  final String titulo;
  final bool disponivel;
}

abstract interface class Acervo {
  Future<List<Livro>> procurar(String texto);
  Future<void> reservar(Livro livro);
}

class Busca extends ChangeNotifier {
  Busca(this._acervo) {
    procurar.addListener(notifyListeners);
    reservar.addListener(notifyListeners);
  }

  final Acervo _acervo;

  late final procurar = Comando(_acervo.procurar);
  late final reservar = Comando<Livro, Livro>((livro) async {
    await _acervo.reservar(livro);
    return livro;
  });

  bool _soDisponiveis = false;
  bool get soDisponiveis => _soDisponiveis;
  set soDisponiveis(bool novo) {
    _soDisponiveis = novo;
    notifyListeners();
  }

  /// O que a lista mostra, já filtrado. Nulo: ainda não procurou.
  List<Livro>? get livros => switch (procurar.value) {
    Pronto(:final valor) => [
      for (final livro in valor)
        if (!_soDisponiveis || livro.disponivel) livro,
    ],
    _ => null,
  };

  @override
  void dispose() {
    procurar.dispose();
    reservar.dispose();
    super.dispose();
  }
}
```

Leia só os nomes: `procurar`, `reservar`, `soDisponiveis`, `livros`. Dá para desenhar a tela sem ver a tela. É um bom teste para qualquer ViewModel.

Note que `livros` é **calculado**, e não guardado. Se fosse um campo, mudar o filtro exigiria lembrar de refazê-lo. O que se calcula não fica velho.

## A View

```dart tela_da_busca.dart
import 'package:material_ui/material_ui.dart';

import 'busca.dart';
import 'comando.dart';

class TelaDaBusca extends StatefulWidget {
  const TelaDaBusca({super.key, required this.busca});
  final Busca busca;

  @override
  State<TelaDaBusca> createState() => _TelaDaBuscaState();
}

class _TelaDaBuscaState extends State<TelaDaBusca> {
  Busca get _busca => widget.busca;

  @override
  void initState() {
    super.initState();
    _busca.reservar.addListener(_mostrarAviso);
  }

  @override
  void dispose() {
    _busca.reservar.removeListener(_mostrarAviso);
    super.dispose();
  }

  /// Um aviso é mostrado uma vez. Depois, o comando é limpo.
  void _mostrarAviso() {
    final texto = switch (_busca.reservar.value) {
      Pronto(:final valor) => '${valor.titulo} está reservado para você.',
      Falhou() => 'Não conseguimos reservar. Tente de novo.',
      Parado() || Rodando() => null,
    };
    if (texto == null) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(texto)));
    _busca.reservar.limpar();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: TextField(
        onSubmitted: _busca.procurar.executar,
        decoration: const InputDecoration(hintText: 'Título ou autor'),
      ),
    ),
    body: ListenableBuilder(
      listenable: _busca,
      builder: (context, _) => Column(
        children: [
          SwitchListTile(
            title: const Text('Só os disponíveis'),
            value: _busca.soDisponiveis,
            onChanged: (novo) => _busca.soDisponiveis = novo,
          ),
          Expanded(child: _resultado()),
        ],
      ),
    ),
  );

  Widget _resultado() => switch (_busca.procurar.value) {
    Parado() => const Center(child: Text('O que você quer ler?')),
    Rodando() => const Center(child: CircularProgressIndicator()),
    Falhou() => const Center(child: Text('A busca falhou.')),
    Pronto() => ListView(
      children: [
        for (final livro in _busca.livros!)
          ListTile(
            title: Text(livro.titulo),
            trailing: FilledButton(
              onPressed: livro.disponivel && !_busca.reservar.rodando
                  ? () => _busca.reservar.executar(livro)
                  : null,
              child: const Text('Reservar'),
            ),
          ),
      ],
    ),
  };
}
```

O `switch` sobre `Andamento` obriga a tratar os quatro casos. Esquecer o de falha deixa de compilar.

## Testar o ViewModel sem tela

```dart
import 'dart:async';

import 'package:flutter_test/flutter_test.dart';

import 'busca.dart';

class AcervoDeMentira implements Acervo {
  int reservas = 0;
  final servidor = Completer<void>();

  @override
  Future<List<Livro>> procurar(String texto) async => const [
    Livro('Iracema'),
    Livro('Senhora', disponivel: false),
  ];

  @override
  Future<void> reservar(Livro livro) {
    reservas++;
    return servidor.future; // só responde quando mandarmos
  }
}

void main() {
  test('filtro e toque duplo', () async {
    final acervo = AcervoDeMentira();
    final busca = Busca(acervo);
    await busca.procurar.executar('alencar');
    print(busca.livros!.map((l) => l.titulo));

    busca.soDisponiveis = true;
    print(busca.livros!.map((l) => l.titulo));

    final livro = busca.livros!.single;
    final primeiro = busca.reservar.executar(livro);
    await busca.reservar.executar(livro); // o dedo nervoso
    print('rodando: ${busca.reservar.rodando}, pedidos: ${acervo.reservas}');

    acervo.servidor.completeError(TimeoutException('demorou'));
    await primeiro;
    print(busca.reservar.value.runtimeType);
  });
}
```

```text
(Iracema, Senhora)
(Iracema)
rodando: true, pedidos: 1
Falhou<Livro>
```

E a parte que só existe na View, o aviso que aparece **uma** vez:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'busca.dart';
import 'tela_da_busca.dart';

class AcervoDeMentira implements Acervo {
  @override
  Future<List<Livro>> procurar(String texto) async => const [Livro('Iracema')];
  @override
  Future<void> reservar(Livro livro) async {}
}

void main() {
  testWidgets('avisa uma vez, mesmo que a tela se redesenhe', (tester) async {
    final busca = Busca(AcervoDeMentira());
    await tester.pumpWidget(MaterialApp(home: TelaDaBusca(busca: busca)));
    await tester.enterText(find.byType(TextField), 'alencar');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Reservar'));
    await tester.pump();
    print('avisos: ${find.byType(SnackBar).evaluate().length}');

    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 5)); // o tempo do aviso
    await tester.pumpAndSettle();
    busca.soDisponiveis = true; // redesenha tudo
    await tester.pumpAndSettle();
    print('depois: ${find.byType(SnackBar).evaluate().length}');
  });
}
```

```text
avisos: 1
depois: 0
```

Sem o `limpar()`, qualquer redesenho poderia mostrar o aviso antigo de novo. É o defeito clássico de tratar um **acontecimento** como se fosse um **estado**.

## Quem cria e quem descarta

O ViewModel nasce com a rota e morre com ela. Com `provider`, o `ChangeNotifierProvider(create: ...)` faz os dois. À mão, é o `State` da rota que cria no `initState` e chama `dispose`. Quem **recebe** pronto, como a `TelaDaBusca` acima, não descarta: o dono é outro.

## MVVM, BLoC, Riverpod

São a mesma ideia com ferramentas diferentes. Um `Cubit` é um ViewModel que emite estados. Um `Notifier` do Riverpod também. Se a equipe já usa um deles, **use-o como ViewModel** e não crie outra camada por cima.

O `ChangeNotifier` tem um limite: avisa que **algo** mudou, e não o quê. Na tela grande, divida em `ListenableBuilder` menores, cada um ouvindo o seu comando.

> [!sim] Um ViewModel que se descreve
>
> Os nomes públicos são os da tela. Quem desenha consegue trabalhar com um ViewModel falso, antes de o servidor existir.

> [!nao] ViewModel com `BuildContext`
>
> `viewModel.reservar(context, livro)`, para ele mesmo mostrar o aviso. O teste passa a precisar de uma tela, e a tela pode já ter fechado quando a resposta chegar.

> [!atencao] Procurar não é reservar
>
> Ignorar o segundo toque é certo para reservar. Na busca enquanto se digita, é o contrário: o pedido **novo** deve vencer. Numere os pedidos e descarte a resposta que chegar com número velho.
