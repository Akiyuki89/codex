> [!definicao]
>
> **Platform channel** é o caminho por onde o código Dart e o código nativo do aparelho, em Kotlin ou Swift, trocam mensagens. **`MethodChannel`** é esse caminho escrito à mão. **Pigeon** é a ferramenta da equipe do Flutter que escreve o canal por você, a partir de um contrato com nomes e tipos.

> [!analogia] O passa-pratos
>
> Entre o salão e a cozinha há uma janelinha. O garçom não entra na cozinha: deixa a **comanda**, espera, e o prato aparece. Os dois lados precisam ler a mesma comanda. Se o garçom escreve “filé” à mão e o cozinheiro lê “filó”, ninguém percebe até o cliente reclamar. O Pigeon é a comanda **impressa**, com as opções para marcar.

```animacao
passa-pratos-fl
```

## Quando você precisa disso

Na tela de leitura do Sebinho, duas coisas dependem do sistema: **manter a tela acesa** enquanto a pessoa lê e saber se o aparelho está em **economia de bateria**. O Dart não tem essas funções. O Kotlin e o Swift têm.

Quase sempre já existe um pacote que faz a ponte: câmera, mapa, notificação. Procure antes. Sobra para você o que é muito particular: o leitor de código de barras de um coletor, a biblioteca que a empresa já tem em Kotlin.

## À mão, com MethodChannel

O lado Dart abre um canal pelo nome e chama um método, também pelo nome:

```dart canal.dart
import 'package:flutter/services.dart';

class Aparelho {
  static const _canal = MethodChannel('br.com.exemplo.sebinho/leitura');

  Future<int?> bateria() async {
    final estado = await _canal.invokeMapMethod<String, Object?>('estado');
    return estado?['bateria'] as int?;
  }

  Future<void> manterTelaAcesa(bool ligado) =>
      _canal.invokeMethod<void>('manterTelaAcesa', {'ligado': ligado});
}
```

O lado Kotlin escuta o mesmo nome e decide o que fazer com cada método:

```kotlin MainActivity.kt
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(
            flutterEngine.dartExecutor.binaryMessenger,
            "br.com.exemplo.sebinho/leitura",
        ).setMethodCallHandler { call, result ->
            when (call.method) {
                "estado" -> result.success(mapOf("bateria" to lerBateria()))
                "manterTelaAcesa" -> {
                    manterAcesa(call.argument<Boolean>("ligado") == true)
                    result.success(null)
                }
                else -> result.notImplemented()
            }
        }
    }
}
```

E o Swift repete a mesma coisa. Funciona. Agora conte as palavras que precisam ser **iguais** nos três arquivos: o nome do canal, `estado`, `bateria`, `manterTelaAcesa`, `ligado`. Nenhum compilador confere.

## O que acontece quando uma letra muda

No teste não existe Kotlin, então respondemos no lugar dele. Repare no que o “Kotlin” de mentira faz de errado:

```dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import 'canal.dart';

void main() {
  final mensagens = TestWidgetsFlutterBinding.ensureInitialized().defaultBinaryMessenger;
  const canal = MethodChannel('br.com.exemplo.sebinho/leitura');

  Future<void> tentar(String caso, Object? Function() resposta) async {
    mensagens.setMockMethodCallHandler(canal, (_) async => resposta());
    try {
      print('$caso: ${await Aparelho().bateria()}');
    } catch (e) {
      print('$caso: ${e.runtimeType}');
    }
  }

  test('três jeitos de quebrar', () async {
    await tentar('certo', () => {'bateria': 80});
    await tentar('chave trocada', () => {'nivel': 80});
    await tentar('tipo trocado', () => {'bateria': 80.0});
    await tentar('método não existe', () => throw MissingPluginException());
  });
}
```

```text
certo: 80
chave trocada: null
tipo trocado: _TypeError
método não existe: MissingPluginException
```

A segunda linha é a pior. A chave mudou no Kotlin, nada falhou, e a tela passou a mostrar “bateria desconhecida” para todo mundo.

## O que atravessa o canal

As mensagens viram bytes de um lado e valores do outro. Só passam tipos simples:

| Dart | Kotlin | Swift |
| --- | --- | --- |
| `null` | `null` | `nil` |
| `bool` | `Boolean` | `Bool`, dentro de um `NSNumber` |
| `int` | `Int`, ou `Long` acima de 32 bits | `Int32` ou `Int`, dentro de um `NSNumber` |
| `double` | `Double` | `Double`, dentro de um `NSNumber` |
| `String` | `String` | `String` |
| `Uint8List` | `ByteArray` | `FlutterStandardTypedData` |
| `List` e `Map` | `List` e `HashMap` | `Array` e `Dictionary` |

Um `Livro` seu não passa. Precisa virar `Map` na saída e voltar a ser `Livro` na chegada, à mão. A linha do `int` também derruba gente: o mesmo campo chega como `Int` ou como `Long`, **conforme o valor**.

## Com o Pigeon

Escrevemos o contrato uma vez, em um arquivo Dart que fica **fora** de `lib/` e não entra no aplicativo:

```dart pigeons/leitura.dart
import 'package:pigeon/pigeon.dart';

@ConfigurePigeon(
  PigeonOptions(
    dartPackageName: 'sebinho',
    dartOut: 'lib/leitura.g.dart',
    kotlinOut: 'android/app/src/main/kotlin/br/com/exemplo/sebinho/Leitura.g.kt',
    kotlinOptions: KotlinOptions(package: 'br.com.exemplo.sebinho'),
    swiftOut: 'ios/Runner/Leitura.g.swift',
  ),
)
class EstadoDoAparelho {
  EstadoDoAparelho({required this.economizando, required this.bateria});

  final bool economizando;

  /// De 0 a 100. Nulo quando o aparelho não informa.
  final int? bateria;
}

/// O Dart chama; o Kotlin e o Swift respondem.
@HostApi()
abstract class LeituraHost {
  EstadoDoAparelho estado();
  void manterTelaAcesa(bool ligado);
}

/// O Kotlin e o Swift chamam; o Dart responde.
@FlutterApi()
abstract class LeituraAvisos {
  void economiaMudou(bool economizando);
}
```

```bash
flutter pub add --dev pigeon
dart run pigeon --input pigeons/leitura.dart
```

Saem três arquivos, em Dart, Kotlin e Swift. Rodamos este contrato com o Pigeon 31.1: são quase mil linhas de conversão que ninguém precisou digitar. Eles vão para o Git, e **nunca se editam à mão**: muda-se o contrato e gera-se de novo.

## O lado nativo

O Pigeon escreveu uma interface. Você a implementa, e agora o **compilador** cobra: se faltar um método ou o tipo estiver errado, o Kotlin não compila.

```kotlin LeituraNoAndroid.kt
class LeituraNoAndroid(private val tela: Activity) : LeituraHost {
    private val energia = tela.getSystemService(Context.POWER_SERVICE) as PowerManager
    private val pilha = tela.getSystemService(Context.BATTERY_SERVICE) as BatteryManager

    override fun estado() = EstadoDoAparelho(
        economizando = energia.isPowerSaveMode,
        bateria = pilha.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
            .takeIf { it in 0..100 }
            ?.toLong(),
    )

    override fun manterTelaAcesa(ligado: Boolean) {
        val acesa = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
        if (ligado) tela.window.addFlags(acesa) else tela.window.clearFlags(acesa)
    }
}
```

```kotlin MainActivity.kt
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        LeituraHost.setUp(flutterEngine.dartExecutor.binaryMessenger, LeituraNoAndroid(this))
    }
}
```

O `takeIf` está ali porque o Android devolve um número absurdo quando não sabe a carga. Traduza essas manias **do lado nativo**, para o Dart receber só `null`.

No iPhone:

```swift ios/Runner/AppDelegate.swift
final class LeituraNoIphone: LeituraHost {
  func estado() throws -> EstadoDoAparelho {
    let aparelho = UIDevice.current
    aparelho.isBatteryMonitoringEnabled = true
    let nivel = aparelho.batteryLevel // -1 quando não se sabe
    return EstadoDoAparelho(
      economizando: ProcessInfo.processInfo.isLowPowerModeEnabled,
      bateria: nivel < 0 ? nil : Int64(nivel * 100)
    )
  }

  func manterTelaAcesa(ligado: Bool) throws {
    UIApplication.shared.isIdleTimerDisabled = ligado
  }
}

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    LeituraHostSetup.setUp(
      binaryMessenger: engineBridge.applicationRegistrar.messenger(),
      api: LeituraNoIphone()
    )
  }
}
```

> **Registre nesse método.** Muitos exemplos antigos registram o canal em `didFinishLaunchingWithOptions`, usando a `window`. Desde o Flutter 3.41, o projeto novo segue o ciclo de cenas do iOS, e a `window` ainda é nula naquele momento: o aplicativo cai ao abrir.

## O lado Dart, com o controlador da tela


```dart modo_leitura.dart
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'leitura.g.dart';

/// Segura a tela acesa, a não ser que a bateria esteja curta.
class ModoLeitura extends ChangeNotifier implements LeituraAvisos {
  ModoLeitura(this._aparelho);

  final LeituraHost _aparelho;
  bool acesa = false;

  Future<void> comecar() async {
    LeituraAvisos.setUp(this); // passa a ouvir os avisos do sistema
    try {
      final estado = await _aparelho.estado();
      final poucaCarga = (estado.bateria ?? 100) < 15;
      await _segurar(!estado.economizando && !poucaCarga);
    } on PlatformException catch (erro) {
      // Sem a ponte, a leitura continua. A tela só apaga no tempo normal.
      debugPrint('modo leitura indisponível: ${erro.code}');
    }
  }

  @override
  void economiaMudou(bool economizando) => _segurar(!economizando);

  Future<void> _segurar(bool ligado) async {
    if (ligado == acesa) return;
    await _aparelho.manterTelaAcesa(ligado);
    acesa = ligado;
    notifyListeners();
  }

  Future<void> terminar() async {
    LeituraAvisos.setUp(null);
    await _segurar(false);
  }
}
```

`estado.bateria` tem tipo, completa no editor e não aceita erro de digitação. E a ponte ficou **atrás** do controlador: nenhuma tela sabe que existe Kotlin.

## Testando sem aparelho

`LeituraHost` é uma classe comum, então dá para trocá-la por uma de mentira. O caminho de volta, do sistema para o Dart, também se testa:

```dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

import 'leitura.g.dart';
import 'modo_leitura.dart';

class AparelhoDeMentira extends Fake implements LeituraHost {
  AparelhoDeMentira(this.bateria);
  final int? bateria;
  final pedidos = <bool>[];

  @override
  Future<EstadoDoAparelho> estado() async =>
      EstadoDoAparelho(economizando: false, bateria: bateria);

  @override
  Future<void> manterTelaAcesa(bool ligado) async => pedidos.add(ligado);
}

void main() {
  final mensagens = TestWidgetsFlutterBinding.ensureInitialized().defaultBinaryMessenger;

  test('acende, e solta quando o sistema entra em economia', () async {
    final aparelho = AparelhoDeMentira(80);
    final modo = ModoLeitura(aparelho);
    await modo.comecar();

    // Faz o papel do Kotlin: manda o aviso pelo canal gerado.
    await mensagens.handlePlatformMessage(
      'dev.flutter.pigeon.sebinho.LeituraAvisos.economiaMudou',
      LeituraAvisos.pigeonChannelCodec.encodeMessage([true]),
      (_) {},
    );
    print('pedidos: ${aparelho.pedidos}, acesa: ${modo.acesa}');
  });

  test('com 10% nem tenta', () async {
    final aparelho = AparelhoDeMentira(10);
    await ModoLeitura(aparelho).comecar();
    print('com 10%: ${aparelho.pedidos}');
  });

  test('sem o lado nativo, o aplicativo não cai', () async {
    final modo = ModoLeitura(LeituraHost());
    await modo.comecar();
    print('acesa: ${modo.acesa}');
  });
}
```

```text
pedidos: [true, false], acesa: false
com 10%: []
modo leitura indisponível: channel-error
acesa: false
```

O último teste usa a ponte **verdadeira**, sem ninguém do outro lado. É o que acontece quando alguém esquece o `setUp` no nativo, e o código do erro é `channel-error`.

> **O teste não cobre o Kotlin.** Ele prova o seu lado e o formato da mensagem. Que a tela realmente fica acesa, só um aparelho mostra.

## Dois cuidados de desempenho

- **A resposta demora um pouco.** Nada na tela deve esperar o canal a cada quadro. Peça uma vez, guarde e ouça os avisos.
- **O código nativo roda na linha principal do sistema.** Uma leitura demorada ali trava a rolagem da tela inteira. Marque o método com `@async` no contrato e faça o trabalho em segundo plano. Para mandar mensagens de volta ao Dart, volte à linha principal.

E se forem muitos dados por segundo, como quadros de câmera, o canal copia tudo. Aí o caminho é outro: [FFI](/conceitos/ffi-com-dart).

## Qual usar hoje

| Situação | Caminho |
| --- | --- |
| Projeto novo, falar com Kotlin ou Swift | **Pigeon** |
| Já existe um MethodChannel que funciona | Deixe. Passe para o Pigeon quando precisar mexer |
| Biblioteca em C, C++ ou Rust | FFI, com o FFIgen |
| Chamar uma biblioteca Java inteira, com muitos dados | JNIgen |

A documentação do Flutter recomenda Pigeon, FFIgen e JNIgen para projetos novos. O canal à mão continua existindo para mensagens de baixo nível e código antigo. O Pigeon também tem um modo que dispensa os canais e chama o nativo direto, mas ele está em **prévia** e ainda não é indicado para produção.

> [!sim] Contrato pequeno
>
> Dois ou três métodos que dizem o que o aplicativo quer: `manterTelaAcesa`. As manias de cada sistema ficam do lado nativo.

> [!nao] Um método para cada função do sistema
>
> Copiar `PowerManager` e `UIDevice` inteiros para o Dart. O código das regras vai parar nas telas, cheio de “se for Android”, e a ponte vira a parte mais difícil de mudar.

> [!atencao] O nome do pacote entra no canal
>
> O nome gerado começa com `dev.flutter.pigeon.sebinho`. Dois plugins com o mesmo `dartPackageName` e a mesma classe responderiam um no lugar do outro. Use sempre o nome real do pacote.
