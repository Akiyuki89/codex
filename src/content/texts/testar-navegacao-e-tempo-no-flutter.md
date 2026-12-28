> [!definicao]
>
> **Testar navegação** é conferir em que tela a pessoa chega, saindo de onde saiu. **Testar tempo** é conferir o que muda quando as horas passam: um aviso que some, um prazo que vence, uma busca que espera a pessoa parar de digitar. Nos dois casos, quem segura o volante é o teste.

> [!analogia] O relógio que você adianta
>
> Na véspera da peça, o diretor quer ver a cena da meia-noite. Ninguém espera até meia-noite. Ele sobe na escada e **gira o ponteiro** do relógio do cenário. Os atores olham para **aquele** relógio, e a cena anda. Mas se um ator usar o relógio do próprio pulso, ele perde a deixa: no pulso ainda são três da tarde.

```animacao
ponteiro-do-cenario-fl
```

## Navegação

### Comece no meio

Um teste que percorre cinco telas para chegar à sexta quebra por culpa das cinco. Com o [go_router](/conceitos/go-router-no-flutter), qualquer endereço é um ponto de partida. Basta que a função que cria o roteador aceite isso:

```dart rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

class Sessao extends ChangeNotifier {
  bool dentro = false;

  void entrar() {
    dentro = true;
    notifyListeners();
  }
}

GoRouter criarRotas(Sessao sessao, {String inicio = '/'}) => GoRouter(
  initialLocation: inicio,
  refreshListenable: sessao,
  redirect: (context, estado) {
    final pedeConta = estado.uri.path.startsWith('/reservas');
    final naEntrada = estado.uri.path == '/entrar';
    if (pedeConta && !sessao.dentro) {
      return Uri(
        path: '/entrar',
        queryParameters: {'depois': '${estado.uri}'},
      ).toString();
    }
    if (naEntrada && sessao.dentro) {
      final depois = estado.uri.queryParameters['depois'];
      // Só aceita caminho do próprio aplicativo.
      final ok = depois != null && depois.startsWith('/') && !depois.startsWith('//');
      return ok ? depois : '/';
    }
    return null;
  },
  routes: [
    GoRoute(
      path: '/',
      builder: (_, _) => const Tela('Acervo'),
      routes: [
        GoRoute(
          path: 'livros/:id',
          builder: (_, e) => Tela('Livro ${e.pathParameters['id']}'),
        ),
        GoRoute(path: 'reservas', builder: (_, _) => const Tela('Reservas')),
      ],
    ),
    GoRoute(
      path: '/entrar',
      builder: (_, _) => Scaffold(
        body: FilledButton(onPressed: sessao.entrar, child: const Text('Entrar')),
      ),
    ),
  ],
  errorBuilder: (_, _) => const Tela('Não achamos esta página'),
);

class Tela extends StatelessWidget {
  const Tela(this.titulo, {super.key});

  final String titulo;

  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(title: Text(titulo)));
}
```

```dart rotas_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'rotas.dart';

void main() {
  Future<Sessao> abrir(WidgetTester tester, String inicio) async {
    final sessao = Sessao();
    final rotas = criarRotas(sessao, inicio: inicio);
    addTearDown(rotas.dispose);
    addTearDown(sessao.dispose);
    await tester.pumpWidget(MaterialApp.router(routerConfig: rotas));
    await tester.pumpAndSettle();
    return sessao;
  }

  testWidgets('link direto, e voltar leva ao acervo', (tester) async {
    await abrir(tester, '/livros/42');
    expect(find.text('Livro 42'), findsOneWidget);

    await tester.tap(find.byType(BackButton));
    await tester.pumpAndSettle();
    expect(find.text('Acervo'), findsOneWidget);
    print('voltou ao acervo');
  });

  testWidgets('sem conta, entra e volta ao que queria', (tester) async {
    await abrir(tester, '/reservas');
    print('antes: ${find.text('Entrar').evaluate().length} botão de entrar');
    await tester.tap(find.text('Entrar'));
    await tester.pumpAndSettle();
    print('depois: ${find.text('Reservas').evaluate().length} tela de reservas');
  });

  testWidgets('endereço que não existe', (tester) async {
    await abrir(tester, '/xyz');
    expect(find.text('Não achamos esta página'), findsOneWidget);
  });
}
```

```text
voltou ao acervo
antes: 1 botão de entrar
depois: 1 tela de reservas
```

O primeiro teste guarda uma pegadinha comum: a pessoa abre um link e, ao voltar, **sai do aplicativo**. Aqui ela volta ao acervo, porque a rota do livro é filha da rota `/`.

### O botão voltar do Android

O gesto de voltar vem do **sistema**, e não de um botão na tela. O teste o imita assim:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('o voltar do sistema fecha primeiro a folha', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Builder(
          builder: (context) => TextButton(
            onPressed: () => showModalBottomSheet<void>(
              context: context,
              builder: (_) => const Text('Filtros'),
            ),
            child: const Text('Filtrar'),
          ),
        ),
      ),
    );
    await tester.tap(find.text('Filtrar'));
    await tester.pumpAndSettle();
    final antes = find.text('Filtros').evaluate().length;
    final tratou = await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    print('folhas: $antes, depois ${find.text('Filtros').evaluate().length}');
    print('o aplicativo tratou o voltar: $tratou');
  });
}
```

```text
folhas: 1, depois 0
o aplicativo tratou o voltar: true
```

Se ninguém tratar, a resposta é `false`, e no aparelho o aplicativo iria para o fundo.

### O que não conferir

Evite testar que `context.go` foi chamado com tal texto. Troque o nome do endereço, e o teste quebra sem a pessoa perceber nada. Confira a **tela**.

## Tempo

### O relógio do pulso

Esta regra é impossível de testar:

```dart
bool estaAtrasado(DateTime vence) => DateTime.now().isAfter(vence);
```

O resultado depende do dia em que o teste roda. Ele passa hoje e falha no Natal. Há duas saídas:

1. **Receber a hora.** `estaAtrasado(vence, hoje: ...)`. É a melhor para regras, porque deixa a dependência à vista.
2. **Usar o relógio do cenário**, com o pacote **`clock`**. No lugar de `DateTime.now()`, escreve-se `clock.now()`. No aplicativo, é a hora de verdade. No teste, é a que você puser.

O segundo combina com o que acontece dentro dos testes de widget. Lá o Flutter já troca o relógio. Veja quem percebe:

```dart
import 'package:clock/clock.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('dois relógios', (tester) async {
    final cenario = clock.now();
    final pulso = DateTime.now();
    await tester.pump(const Duration(days: 3));
    print('clock.now():    ${clock.now().difference(cenario).inDays} dias');
    print('DateTime.now(): ${DateTime.now().difference(pulso).inDays} dias');
  });
}
```

```text
clock.now():    3 dias
DateTime.now(): 0 dias
```

É daí que vem um defeito difícil de achar: a tela mistura um `Timer`, que obedece ao cenário, com `DateTime.now()`, que olha o pulso. No teste os dois discordam. Use `clock.now()` em **todo** o aplicativo.

### Uma contagem de verdade

O Sebinho segura um livro por dez minutos enquanto a pessoa confirma:

```dart separacao.dart
import 'dart:async';

import 'package:clock/clock.dart';
import 'package:material_ui/material_ui.dart';

class Separacao extends StatefulWidget {
  const Separacao({super.key, required this.ate});

  final DateTime ate;

  @override
  State<Separacao> createState() => _SeparacaoState();
}

class _SeparacaoState extends State<Separacao> {
  late final Timer _tique;

  Duration get _resta => widget.ate.difference(clock.now());

  @override
  void initState() {
    super.initState();
    _tique = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_resta <= Duration.zero) t.cancel();
      setState(() {});
    });
  }

  @override
  void dispose() {
    _tique.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_resta <= Duration.zero) return const Text('O livro voltou à estante');
    final segundos = _resta.inSeconds % 60;
    return Text('${_resta.inMinutes}:${'$segundos'.padLeft(2, '0')}');
  }
}
```

A classe guarda a hora do **fim**, e não quantos segundos faltam. Se o celular dormir por cinco minutos, a conta continua certa quando ele acorda.

```dart separacao_test.dart
import 'package:clock/clock.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'separacao.dart';

void main() {
  testWidgets('dez minutos em um instante', (tester) async {
    final fim = clock.now().add(const Duration(minutes: 10));
    await tester.pumpWidget(MaterialApp(home: Separacao(ate: fim)));
    void ver() => print(tester.widget<Text>(find.byType(Text)).data);

    ver();
    await tester.pump(const Duration(seconds: 1));
    ver();
    await tester.pump(const Duration(minutes: 9));
    ver();
    await tester.pump(const Duration(minutes: 1));
    ver();
  });
}
```

```text
10:00
9:59
0:59
O livro voltou à estante
```

### Sem tela: fake_async

Para uma classe sem widgets, o pacote **`fake_async`** dá o mesmo poder:

```dart
import 'package:fake_async/fake_async.dart';
import 'package:flutter_test/flutter_test.dart';

/// Tenta de novo depois de 1, 2 e 4 segundos.
Future<String> insistir(Future<String> Function() pedir) async {
  for (final espera in [1, 2, 4]) {
    try {
      return await pedir();
    } on Exception {
      await Future<void>.delayed(Duration(seconds: espera));
    }
  }
  return pedir();
}

void main() {
  test('acerta na terceira', () {
    fakeAsync((tempo) {
      final horas = <int>[];
      String? resposta;
      insistir(() async {
        horas.add(tempo.elapsed.inSeconds);
        if (horas.length < 3) throw Exception('sem rede');
        return 'pronto';
      }).then((r) => resposta = r);

      tempo.elapse(const Duration(seconds: 10));
      print('tentou aos $horas segundos: $resposta');
    });
  });
}
```

```text
tentou aos [0, 1, 3] segundos: pronto
```

Dentro do `fakeAsync` não se usa `await`: nada anda sozinho, e o teste ficaria parado. Você dispara, chama `elapse` e confere.

## O aviso que confunde

Um teste passa, e mesmo assim termina em vermelho:

```text
A Timer is still pending even after the widget tree was disposed.
```

A tela saiu e deixou um `Timer` rodando. É um defeito **de verdade**, e não uma chatice do teste: no aplicativo, ele chamaria `setState` em uma tela que não existe mais. O conserto é o `cancel` no `dispose`, como na contagem acima.

## Datas que costumam enganar

- **Virada do mês e do ano.** Trinta e um de janeiro mais um mês não é trinta e um de fevereiro.
- **Dia que não tem 24 horas.** Onde existe horário de verão, somar `Duration(days: 1)` pode cair no dia errado. Para dias de calendário, use `DateTime(ano, mes, dia + 1)`.
- **Fuso.** O servidor guarda em UTC. Quem mora em Manaus vê outro dia perto da meia-noite.
- **Meia-noite em ponto.** Teste um minuto antes, a hora exata e um minuto depois.

- [ ] Nenhuma regra chama `DateTime.now()` por dentro
- [ ] Há um teste para o link direto de cada tela importante
- [ ] O botão voltar foi testado em folha, diálogo e tela
- [ ] Nenhum teste espera segundos de verdade

> [!sim] Quando usar
>
> Prazo, contagem, espera de digitação, nova tentativa, rota protegida e link direto. São os lugares em que testar à mão demora ou é impossível.

> [!nao] Quando não usar
>
> Para conferir o caminho entre duas telas simples. Um teste do fluxo inteiro já passa por elas.

> [!atencao] Resumindo
>
> Ponha todos os atores olhando para o mesmo relógio, e gire o ponteiro. Para a navegação, comece direto na cena que interessa e confira o que está no palco.
