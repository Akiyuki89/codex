> [!definicao]
>
> Um **teste de integração** instala o seu aplicativo em um aparelho e o usa sozinho: toca, digita, rola e confere. Tudo é de verdade: os pacotes nativos, o banco no disco e o tempo, que agora corre no relógio.

> [!analogia] O simulado de incêndio
>
> O extintor foi testado na fábrica. A sirene toca. As placas estão no lugar. Mesmo assim, uma vez por semestre o prédio faz o **simulado**: soa o alarme e todos descem. É quando se descobre que a porta do térreo abre para dentro. Nenhum teste de peça mostraria isso. E ninguém faz simulado todo dia: ele para o prédio.

```animacao
simulado-no-predio-fl
```

## O que só ele vê

- O aplicativo **abre**: o `main` de verdade, com todos os pacotes ligados.
- A permissão está no manifesto.
- O banco local grava, fecha e lê de novo.
- O botão não ficou atrás do teclado de verdade.
- As telas se encaixam: o que uma entrega, a outra recebe.

Os casos de borda não são trabalho dele. Eles já foram testados [na camada de baixo](/conceitos/o-que-testar-em-cada-camada-no-flutter).

## Preparar

```bash
flutter pub add "dev:integration_test:{sdk: flutter}"
```

```arvore
sebinho/
├─ lib/
├─ test/                  # unidade e widget
│  └─ roteiros/
│     └─ reservar.dart    # os passos, sem dizer onde rodam
└─ integration_test/      # aplicativo inteiro
   └─ reservar_test.dart
```

## Um roteiro que serve aos dois

Um teste cheio de `find` e `tap` vira uma parede de código. Quando o botão muda de nome, dez arquivos mudam. A saída é um **roteiro**: uma classe que fala a língua de quem usa.

```dart acervo.dart
import 'package:material_ui/material_ui.dart';

/// O que o aplicativo precisa do mundo de fora.
abstract interface class Acervo {
  Future<List<String>> procurar(String texto);
  Future<void> reservar(String titulo);
}

class Sebinho extends StatefulWidget {
  const Sebinho({super.key, required this.acervo});

  final Acervo acervo;

  @override
  State<Sebinho> createState() => _SebinhoState();
}

class _SebinhoState extends State<Sebinho> {
  List<String> _achados = const [];

  @override
  Widget build(BuildContext context) => MaterialApp(
    home: Builder(
      builder: (context) => Scaffold(
        appBar: AppBar(title: const Text('Acervo')),
        body: Column(
          children: [
            TextField(
              decoration: const InputDecoration(labelText: 'Título ou autor'),
              onSubmitted: (texto) async {
                final achados = await widget.acervo.procurar(texto);
                if (mounted) setState(() => _achados = achados);
              },
            ),
            for (final titulo in _achados)
              ListTile(
                title: Text(titulo),
                trailing: FilledButton(
                  onPressed: () async {
                    await widget.acervo.reservar(titulo);
                    if (!context.mounted) return;
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text('$titulo está separado')),
                    );
                  },
                  child: const Text('Reservar'),
                ),
              ),
          ],
        ),
      ),
    ),
  );
}
```

```dart test/roteiros/reservar.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

class RoteiroDeReserva {
  const RoteiroDeReserva(this.tester);

  final WidgetTester tester;

  Future<void> buscar(String texto) async {
    await tester.enterText(find.byType(TextField), texto);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await _esperar(find.byType(ListTile));
  }

  Future<void> reservar(String titulo) async {
    await tester.tap(
      find.descendant(
        of: find.widgetWithText(ListTile, titulo),
        matching: find.text('Reservar'),
      ),
    );
    await _esperar(find.text('$titulo está separado'));
  }

  /// Espera algo aparecer, com um limite. Não chuta um tempo fixo.
  Future<void> _esperar(
    Finder alvo, {
    Duration limite = const Duration(seconds: 10),
  }) async {
    const passo = Duration(milliseconds: 100);
    for (var t = Duration.zero; t < limite; t += passo) {
      if (alvo.evaluate().isNotEmpty) return;
      await tester.pump(passo);
    }
    fail('Não apareceu em ${limite.inSeconds} s: $alvo');
  }
}
```

O teste de integração fica curto. A linha do **`ensureInitialized`** é a diferença principal: ela liga o teste ao aparelho.

```dart integration_test/reservar_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import 'acervo.dart';
import 'reservar.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('busca e reserva um livro', (tester) async {
    await tester.pumpWidget(Sebinho(acervo: AcervoDeEnsaio()));
    final roteiro = RoteiroDeReserva(tester);
    await roteiro.buscar('ira');
    await roteiro.reservar('Iracema');
  });
}

/// Aqui entra a ligação com o servidor de ensaio.
class AcervoDeEnsaio implements Acervo {
  @override
  Future<List<String>> procurar(String texto) async => ['Iracema'];

  @override
  Future<void> reservar(String titulo) async {}
}
```

```bash
flutter test integration_test                 # pergunta o aparelho
flutter test integration_test -d emulator-5554
```

E o **mesmo roteiro** roda sem aparelho, como teste de widget. Assim ele é conferido a cada mudança, em um instante:

```dart test/reservar_test.dart
import 'package:flutter_test/flutter_test.dart';

import 'acervo.dart';
import 'reservar.dart';

class AcervoDeMentira implements Acervo {
  final reservados = <String>[];

  @override
  Future<List<String>> procurar(String texto) async {
    await Future<void>.delayed(const Duration(milliseconds: 700));
    return ['Iracema', 'Irmãos Karamázov'];
  }

  @override
  Future<void> reservar(String titulo) async => reservados.add(titulo);
}

void main() {
  testWidgets('o roteiro, na memória', (tester) async {
    final acervo = AcervoDeMentira();
    await tester.pumpWidget(Sebinho(acervo: acervo));
    final roteiro = RoteiroDeReserva(tester);
    await roteiro.buscar('ira');
    await roteiro.reservar('Iracema');
    print('reservados: ${acervo.reservados}');
  });
}
```

```text
reservados: [Iracema]
```

## Com que servidor?

| Servidor | A favor | Contra |
| --- | --- | --- |
| De mentira, dentro do aplicativo | rápido, nunca falha à toa | não percebe mudança no servidor |
| De ensaio, só para testes | testa a conversa de verdade | precisa de dados arrumados a cada rodada |
| O de produção | | **nunca**: cria reservas falsas para gente de verdade |

Um bom arranjo: o de mentira a cada mudança e o de ensaio uma vez por noite. Quem diz qual usar é uma [configuração de ambiente](/conceitos/flavors-e-ambientes-no-flutter).

## A janela que o Flutter não alcança

O Sebinho pede para usar a câmera. A janela "Permitir?" é do **sistema**. O `integration_test` não a vê, porque só enxerga o que o Flutter desenhou. O teste fica parado.

O **Patrol** é um pacote de código aberto que alcança o outro lado. A própria documentação do Flutter o indica para esses casos. O roteiro passa a falar também com o sistema:

```dart patrol_test/ler_codigo_test.dart
import 'package:material_ui/material_ui.dart';
import 'package:patrol/patrol.dart';

void testarLeitor(Widget aplicativo) {
  patrolTest('lê o código de barras', ($) async {
    await $.pumpWidgetAndSettle(aplicativo);
    await $('Ler código').tap();
    if (await $.platform.mobile.isPermissionDialogVisible()) {
      await $.platform.mobile.grantPermissionWhenInUse(); // toca no sistema
    }
    await $('Aponte para o código').waitUntilVisible();
  });
}
```

O `if` existe porque a janela só aparece na primeira vez. Com a permissão já dada, tocar nela falharia.

Ele tem comando próprio, o `patrol test`, e pede ajustes nas pastas `android` e `ios`. Adote quando houver uma janela do sistema em um caminho essencial, e não antes.

## O teste que falha às vezes

Um teste que passa e falha sem ninguém mexer no código é chamado de **instável**. Ele é pior que não ter teste: o time aprende a apertar "rodar de novo" e a ignorar o vermelho.

| Causa | Conserto |
| --- | --- |
| `sleep` ou espera fixa | esperar **por algo**, com limite, como no roteiro |
| animação que não acaba | não usar `pumpAndSettle` ali |
| dado que sobrou da rodada anterior | cada teste cria os seus, com nome único |
| depender da ordem | cada teste começa do zero |
| hora, fuso ou sorteio | passar o [relógio](/conceitos/testar-navegacao-e-tempo-no-flutter) por fora |

Achou um instável? Tire-o da barreira no mesmo dia, com dono e prazo para consertar.

- [ ] Tenho entre três e dez, dos caminhos essenciais
- [ ] Nenhum depende de outro
- [ ] Nenhum espera um tempo fixo
- [ ] Rodam em aparelho ou emulador antes de cada publicação

> [!sim] Quando usar
>
> Entrar, comprar, reservar, pagar: os caminhos em que uma falha para tudo. Antes de cada publicação e uma vez por noite.

> [!nao] Quando não usar
>
> Para cobrir variações de uma regra ou mensagens de erro. Lento, caro e, quando falha, ainda é preciso descobrir onde.

> [!atencao] Resumindo
>
> O simulado mostra a porta que abre para o lado errado. Faça poucos, com roteiro escrito, esperando pelo que aparece e nunca por um tempo chutado.
