> [!definicao]
>
> Um **relatório de falhas** é um aviso que o aplicativo envia sozinho quando algo dá errado no celular de alguém: o que quebrou, em que linha, em qual versão e o que a pessoa fazia. Vários iguais são juntados em um **problema** só, com a conta de quantas pessoas ele atingiu.

> [!analogia] A caixa-preta
>
> O avião leva uma caixa que grava os **últimos minutos**: altura, velocidade, o que foi dito na cabine. Ninguém a ouve quando tudo vai bem. Quando algo acontece, ela não diz só "caiu". Ela mostra a **sequência**. E é testada **antes** do voo, porque ligar a gravação depois da queda não adianta.

```animacao
caixa-preta-fl
```

## Três tipos de queda

| O que houve | O que a pessoa vê | Quem percebe |
| --- | --- | --- |
| **Erro em Dart** | tela cinza, botão morto, nada | só quem ligou as portas abaixo |
| **Falha nativa** | o aplicativo fecha sozinho | a parte nativa do serviço de falhas |
| **Travou** (ANR no Android) | "o aplicativo não está respondendo" | o sistema e o Play Console |

O primeiro é o traiçoeiro. Em Dart, um erro sem dono **não derruba** o aplicativo. A função para no meio, e a tela continua lá, quebrada. A loja não registra nada. Você acha que está tudo bem.

## As duas portas

- **`FlutterError.onError`**: o que falha enquanto o Flutter monta, mede e pinta a tela.
- **`PlatformDispatcher.instance.onError`**: todo o resto, como um `await` que ninguém cercou.

Vamos montar a nossa caixa-preta com as duas. Ela não sabe para onde envia: recebe um `Relator`. Assim, dá para testar e trocar de serviço.

```dart caixa_preta.dart
import 'package:clock/clock.dart';
import 'package:flutter/foundation.dart';

class Relato {
  const Relato(this.tipo, this.mensagem, this.pilha, this.passos, {required this.fatal});

  final String tipo, mensagem;
  final StackTrace? pilha;
  final List<String> passos;
  final bool fatal;
}

abstract interface class Relator {
  void enviar(Relato relato);
}

class CaixaPreta {
  CaixaPreta(this._relator, {this.maximoDePassos = 20});

  final Relator _relator;
  final int maximoDePassos;
  final _passos = <String>[];
  final _vistos = <String, DateTime>{};

  /// O que a pessoa fez: nomes de tela e de ação, nunca o que digitou.
  void passo(String oQue) {
    _passos.add(limpar(oQue));
    if (_passos.length > maximoDePassos) _passos.removeAt(0);
  }

  void falha(Object erro, StackTrace? pilha, {bool fatal = false}) {
    // Um erro no build se repete a cada quadro. Conta uma vez por minuto.
    final marca = '${erro.runtimeType}|${pilha.toString().split('\n').first}';
    final antes = _vistos[marca];
    final agora = clock.now();
    if (antes != null && agora.difference(antes).inSeconds < 60) return;
    _vistos[marca] = agora;
    _relator.enviar(
      Relato(
        '${erro.runtimeType}',
        limpar('$erro'),
        pilha,
        List.unmodifiable(_passos),
        fatal: fatal,
      ),
    );
  }

  /// Chame no começo do main, antes do runApp.
  void ligar() {
    FlutterError.onError = (detalhes) {
      FlutterError.presentError(detalhes); // continua aparecendo no console
      falha(detalhes.exception, detalhes.stack, fatal: true);
    };
    PlatformDispatcher.instance.onError = (erro, pilha) {
      falha(erro, pilha, fatal: true);
      return true; // já cuidamos deste
    };
  }
}

final _email = RegExp(r'[\w.+-]+@[\w-]+\.[\w.-]+');
final _numeroLongo = RegExp(r'\d{6,}');
final _consulta = RegExp(r'\?[^\s,)]*');

/// Tira do texto o que identifica alguém.
String limpar(String texto) => texto
    .replaceAll(_email, '<e-mail>')
    .replaceAll(_consulta, '?<oculto>')
    .replaceAll(_numeroLongo, '<número>');
```

```dart caixa_preta_test.dart
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

import 'caixa_preta.dart';

class RelatorDeTeste implements Relator {
  final recebidos = <Relato>[];

  @override
  void enviar(Relato relato) => recebidos.add(relato);
}

void main() {
  test('as duas portas chegam à caixa, sem dado pessoal', () {
    final relator = RelatorDeTeste();
    final caixa = CaixaPreta(relator)..ligar();
    addTearDown(() {
      FlutterError.onError = FlutterError.presentError;
      PlatformDispatcher.instance.onError = null;
    });
    FlutterError.presentError = (_) {}; // o teste não precisa do texto

    caixa
      ..passo('tela acervo')
      ..passo('GET /livros?busca=cartas+de+amor')
      ..passo('tocou em reservar');

    // Porta 1: o mesmo erro de tela, em dez quadros seguidos.
    final erro = StateError('sem capa');
    for (var i = 0; i < 10; i++) {
      FlutterError.reportError(
        FlutterErrorDetails(exception: erro, stack: StackTrace.fromString('#0 capa')),
      );
    }
    // Porta 2: um await que ninguém cercou.
    PlatformDispatcher.instance.onError!(
      const FormatException('conta de bia@exemplo.com, cartão 5500123412341234'),
      StackTrace.fromString('#0 ler'),
    );

    for (final r in relator.recebidos) {
      print('${r.tipo}: ${r.mensagem}');
    }
    print('passos: ${relator.recebidos.last.passos}');
    FlutterError.presentError = FlutterError.dumpErrorToConsole;
  });
}
```

```text
StateError: Bad state: sem capa
FormatException: FormatException: conta de <e-mail>, cartão <número>
passos: [tela acervo, GET /livros?<oculto>, tocou em reservar]
```

Dez quadros quebrados viraram **um** relato. O e-mail, o cartão e a busca sumiram. E a sequência de passos já aponta para onde olhar.

### A tela no lugar da tela quebrada

Quando um `build` falha, o modo *release* mostra um retângulo cinza. Dá para trocá-lo por algo que ajude:

```dart
import 'package:material_ui/material_ui.dart';

void trocarTelaDeErro() {
  ErrorWidget.builder = (detalhes) => const Directionality(
    textDirection: TextDirection.ltr,
    child: Center(
      child: Text(
        'Esta parte não abriu. Já avisamos o time do Sebinho.',
        textAlign: TextAlign.center,
      ),
    ),
  );
}
```

Mantenha-o **simples**. Se a tela de erro também falhar, não sobra nada. No modo de depuração, deixe o quadro vermelho, que mostra o erro inteiro.

## O serviço

Dois são os mais usados com Flutter. Os dois capturam também as falhas nativas, que o Dart não enxerga.

### Firebase Crashlytics

```dart
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

Future<void> abrir(Widget aplicativo) async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();

  final falhas = FirebaseCrashlytics.instance;
  // Nada do que acontece no computador do time suja o painel.
  await falhas.setCrashlyticsCollectionEnabled(kReleaseMode);
  await falhas.setCustomKey('ambiente', 'producao');

  FlutterError.onError = falhas.recordFlutterFatalError;
  PlatformDispatcher.instance.onError = (erro, pilha) {
    falhas.recordError(erro, pilha, fatal: true);
    return true;
  };
  runApp(aplicativo);
}
```

As falhas tratadas, marcadas como **não fatais**, viajam só na próxima abertura ou junto de uma fatal. O serviço guarda as oito mais recentes. Não as use para registrar tudo: use para o que foi surpresa.

### Sentry

```dart
import 'package:flutter/widgets.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

Future<void> abrir(Widget aplicativo) => SentryFlutter.init(
  (opcoes) {
    opcoes
      ..dsn = const String.fromEnvironment('SENTRY_DSN')
      ..environment = const String.fromEnvironment('AMBIENTE')
      ..beforeSend = (evento, dica) {
        // Última chance de tirar algo, ou de não enviar.
        return evento;
      };
  },
  appRunner: () => runApp(aplicativo),
);
```

Ele liga as duas portas sozinho e vale também para a web e o computador. O **DSN** é o endereço para onde os relatos vão. Ele não é segredo: qualquer aplicativo publicado o carrega.

| | Crashlytics | Sentry |
| --- | --- | --- |
| Onde roda | Android, iOS e macOS | também web, Windows e Linux |
| Custo | sem custo | gratuito até uma cota, depois pago |
| Combina com | quem já usa Firebase | quem quer falhas do servidor no mesmo lugar |

Ligue **antes de tudo** no `main`. Um erro ao abrir o banco, antes do serviço, some sem deixar rastro.

## Sem tradução, não serve

Se você compila com `--obfuscate` ou `--split-debug-info`, a pilha chega assim:

```text
#00 abs 000072733433baae virt 0000000000067aae _kDartSnapshotText+0x33aae
```

O serviço traduz sozinho, **se** tiver os símbolos daquela versão. Envie-os na mesma rodada que compila:

```bash
flutter build appbundle --obfuscate --split-debug-info=build/simbolos

# Crashlytics, no Android:
firebase crashlytics:symbols:upload --app=ID_DO_APP build/simbolos

# Sentry, em todos os sistemas, com o pacote sentry_dart_plugin:
dart run sentry_dart_plugin
```

No iOS com Crashlytics, um passo da compilação no Xcode cuida disso. Na web, o equivalente são os *source maps*: envie ao serviço e **não** publique no site. Para ler uma pilha à mão, veja [Ofuscação do código](/conceitos/ofuscacao-do-codigo-no-flutter).

## O teste do voo

Antes de publicar, prove que a caixa grava. Ponha um botão escondido na versão de ensaio:

```dart
import 'package:material_ui/material_ui.dart';

class ProvarRelatorio extends StatelessWidget {
  const ProvarRelatorio({super.key});

  @override
  Widget build(BuildContext context) => TextButton(
    onPressed: () => throw StateError('teste da caixa-preta'),
    child: const Text('Falhar de propósito'),
  );
}
```

**O que conferir no painel**

```fluxo
O relato chegou em poucos minutos.
A pilha mostra o nome do arquivo e a linha, em português claro de programador.
A versão e o número do build estão certos.
Os últimos passos aparecem.
Não há e-mail, nome nem busca em lugar nenhum.
```

Faça isso em *release*, em um aparelho, a cada mudança na forma de compilar.

## O que atacar primeiro

O painel mostra cem problemas. Ordenar pelo número de ocorrências engana: uma pessoa que tentou quarenta vezes pesa mais que trinta pessoas. Pense em **gente** e em **onde** aconteceu:

```dart
class Problema {
  const Problema(
    this.nome, {
    required this.vezes,
    required this.pessoas,
    this.novo = false,
    this.noCaminhoPrincipal = false,
  });

  final String nome;
  final int vezes, pessoas;
  final bool novo, noCaminhoPrincipal;

  /// Gente atingida, com peso para o que impede o essencial e o que é novo.
  int get peso => pessoas * (noCaminhoPrincipal ? 5 : 1) * (novo ? 2 : 1);
}

void main() {
  final problemas = [
    const Problema('capa sem imagem', vezes: 900, pessoas: 60),
    const Problema('sincronização', vezes: 400, pessoas: 1),
    const Problema('reservar', vezes: 45, pessoas: 40, novo: true, noCaminhoPrincipal: true),
    const Problema('girar a tela', vezes: 80, pessoas: 70, novo: true),
  ]..sort((a, b) => b.peso.compareTo(a.peso));

  for (final p in problemas) {
    print('${'${p.peso}'.padLeft(4)}  ${p.nome} (vezes: ${p.vezes}, pessoas: ${p.pessoas})');
  }
}
```

```text
 400  reservar (vezes: 45, pessoas: 40)
 140  girar a tela (vezes: 80, pessoas: 70)
  60  capa sem imagem (vezes: 900, pessoas: 60)
   1  sincronização (vezes: 400, pessoas: 1)
```

"Reservar" tem a menor contagem da lista e é o primeiro da fila: quarenta pessoas não conseguiram fazer o que o aplicativo promete. O campeão de ocorrências é uma figura que não aparece.

### O número que se acompanha

A medida mais usada é a de **pessoas sem falha** (*crash-free users*): em cada mil que abriram, quantas não tiveram nenhuma. Compare **versão com versão**, e não com uma meta copiada.

No Google Play há um limite que dói. Se mais de **1,09%** dos usuários diários têm uma falha percebida, ou **0,47%** um travamento, o aplicativo perde espaço na loja. Por modelo de aparelho, a marca é 8%.

## Contar para as pessoas

O relatório sai do aparelho de alguém. Portanto:

- a [política de privacidade](/conceitos/privacidade-e-lgpd-no-aplicativo-no-flutter) precisa citá-lo, e os formulários das lojas também;
- use um número sorteado no lugar do nome ou do e-mail;
- ofereça como desligar. O Crashlytics tem `setCrashlyticsCollectionEnabled(false)`.

- [ ] As duas portas estão ligadas antes do `runApp`
- [ ] Vi um erro de teste chegar traduzido, na versão *release*
- [ ] Os símbolos sobem na mesma rodada que compila
- [ ] Nenhum dado pessoal aparece nos últimos dez relatos
- [ ] Alguém olha o painel no dia seguinte a cada publicação

> [!sim] Quando usar
>
> Desde a primeira versão de teste. É o que permite a liberação gradual: sem ele, você sobe a porcentagem às cegas.

> [!nao] Quando não usar
>
> Como diário de tudo o que acontece. Erro esperado, como falta de rede, tem tela própria e não vira relato.

> [!atencao] Resumindo
>
> Grave os últimos minutos, tire da gravação o que é da vida alheia e teste a caixa antes da decolagem. Quando algo cair, a resposta já estará lá.
