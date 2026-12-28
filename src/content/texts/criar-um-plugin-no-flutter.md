> [!definicao]
>
> **Plugin** é um pacote que traz, além do Dart, o código **Kotlin, Swift ou de outro sistema** necessário para funcionar. Quem instala só escreve Dart: o Flutter compila e liga as partes nativas sozinho.

> [!analogia] O controle universal
>
> A sala tem três televisões, de três marcas, cada uma com o seu jeito de receber ordens. O **controle universal** tem um botão só: ligar. Por dentro, ele guarda os códigos de cada marca e manda o certo. Quem senta no sofá não sabe de que marca é a TV, e nem precisa.

```animacao
controle-universal-fl
```

## Do aplicativo para o pacote

No artigo sobre [canais](/conceitos/platform-channels-e-pigeon-no-flutter), o Sebinho ganhou uma ponte para manter a tela acesa durante a leitura. Agora o aplicativo dos voluntários quer o mesmo. Copiar os arquivos Kotlin e Swift para o segundo projeto dá certo hoje e vira duas versões diferentes no mês que vem. É a hora de um plugin.

| | Pacote | Plugin | Pacote FFI |
| --- | --- | --- | --- |
| Tem dentro | Só Dart | Dart, Kotlin, Swift | Dart e C |
| Exemplo | Regras de multa | Tela acesa, câmera | Uma biblioteca em C |
| `--template` | `package` | `plugin` | `package_ffi` |

## Criar

```bash
flutter create --template=plugin --platforms=android,ios \
  --org br.com.exemplo leitura_tranquila
```

O modelo do Flutter 3.50 **já nasce com o Pigeon**. Se você seguir um tutorial antigo, vai ver um `MethodChannel` no lugar.

```arvore
leitura_tranquila/
├── pigeon/messages.dart      # o contrato
├── lib/
│   ├── leitura_tranquila.dart                      # o que as pessoas usam
│   ├── leitura_tranquila_platform_interface.dart   # o que cada sistema cumpre
│   ├── leitura_tranquila_pigeon.dart               # Android e iOS, pelo Pigeon
│   └── src/messages.g.dart                         # gerado
├── android/src/main/kotlin/   # a parte em Kotlin
├── ios/leitura_tranquila/     # a parte em Swift
├── example/                   # um aplicativo que usa o plugin
└── test/
```

No `pubspec.yaml`, um trecho diz ao Flutter qual classe ligar em cada sistema:

```yaml pubspec.yaml
flutter:
  plugin:
    platforms:
      android:
        package: br.com.exemplo.leitura_tranquila
        pluginClass: LeituraTranquilaPlugin
      ios:
        pluginClass: LeituraTranquilaPlugin
```

O contrato é o mesmo de antes, com `aparelho()` e `manterTelaAcesa(bool ligado)`, e se gera com `dart run pigeon --input pigeon/messages.dart`.

## A interface de plataforma

Por que três arquivos em `lib`, e não um? Porque amanhã alguém pode querer a versão de Windows, sem Kotlin nem Pigeon. A interface diz **o que** todo sistema precisa saber fazer:

```dart lib/leitura_tranquila_platform_interface.dart
/// O contrato que toda plataforma cumpre.
abstract class LeituraTranquilaPlatform extends PlatformInterface {
  LeituraTranquilaPlatform() : super(token: _token);

  static final Object _token = Object();
  static LeituraTranquilaPlatform _instance = PigeonLeituraTranquila();

  static LeituraTranquilaPlatform get instance => _instance;

  static set instance(LeituraTranquilaPlatform nova) {
    PlatformInterface.verifyToken(nova, _token);
    _instance = nova;
  }

  Future<Aparelho> aparelho() =>
      throw UnimplementedError('aparelho() não existe nesta plataforma');

  Future<void> manterTelaAcesa(bool ligado) =>
      throw UnimplementedError('manterTelaAcesa() não existe nesta plataforma');
}
```

O `verifyToken` obriga a usar **`extends`**, e não `implements`. O motivo é o futuro: se você criar um método novo aqui, quem estendeu herda o “não existe nesta plataforma” e continua compilando. Quem implementou quebraria.

## A classe que as pessoas usam

É aqui que o plugin vale mais que a ponte crua. No Sebinho, a tela do livro e a das anotações pedem tela acesa. Com um simples liga e desliga, a primeira que fechar **apaga a tela da outra**. O plugin resolve isso contando os pedidos:

```dart lib/leitura_tranquila.dart
/// Mantém a tela acesa durante a leitura.
class LeituraTranquila {
  static int _pedidos = 0;

  LeituraTranquilaPlatform get _aqui => LeituraTranquilaPlatform.instance;

  /// Bateria e modo de economia, neste instante.
  Future<Aparelho> aparelho() => _aqui.aparelho();

  /// Acende a tela até alguém chamar a função devolvida.
  ///
  /// Se duas telas pedirem, ela só volta a apagar quando as duas soltarem.
  Future<Future<void> Function()> segurarTela() async {
    _pedidos++;
    if (_pedidos == 1) await _aqui.manterTelaAcesa(true);

    var solta = false;
    return () async {
      if (solta) return;
      solta = true;
      _pedidos--;
      if (_pedidos == 0) await _aqui.manterTelaAcesa(false);
    };
  }
}
```

Quem usa guarda a função e a chama ao sair. Não há como soltar o pedido de outra tela.

## O lado do Android

Um plugin não é dono da tela. Ele é ligado ao **motor** do Flutter, e a tela, a `Activity`, chega depois, pode ser refeita quando o aparelho gira, e pode nunca existir. Por isso há duas interfaces:

```kotlin LeituraTranquilaPlugin.kt
class LeituraTranquilaPlugin : FlutterPlugin, ActivityAware, LeituraTranquilaPluginApi {
    private var tela: Activity? = null
    private var ligado = false
    private lateinit var contexto: Context

    override fun onAttachedToEngine(binding: FlutterPlugin.FlutterPluginBinding) {
        contexto = binding.applicationContext
        LeituraTranquilaPluginApi.setUp(binding.binaryMessenger, this)
    }

    override fun onDetachedFromEngine(binding: FlutterPlugin.FlutterPluginBinding) {
        LeituraTranquilaPluginApi.setUp(binding.binaryMessenger, null)
    }

    override fun onAttachedToActivity(binding: ActivityPluginBinding) {
        tela = binding.activity
        aplicar() // a tela é nova: repete o que estava pedido
    }

    override fun onReattachedToActivityForConfigChanges(binding: ActivityPluginBinding) =
        onAttachedToActivity(binding)

    override fun onDetachedFromActivityForConfigChanges() = onDetachedFromActivity()

    override fun onDetachedFromActivity() {
        tela = null
    }

    override fun manterTelaAcesa(ligado: Boolean) {
        this.ligado = ligado
        aplicar()
    }

    private fun aplicar() {
        val janela = tela?.window ?: return
        val acesa = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
        if (ligado) janela.addFlags(acesa) else janela.clearFlags(acesa)
    }

    override fun aparelho(): Aparelho {
        val energia = contexto.getSystemService(Context.POWER_SERVICE) as PowerManager
        val pilha = contexto.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val carga = pilha.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        return Aparelho(
            economizando = energia.isPowerSaveMode,
            bateria = carga.takeIf { it in 0..100 }?.toLong(),
        )
    }
}
```

O campo `ligado` guarda o pedido fora da tela. Sem ele, girar o aparelho apagaria a configuração em silêncio, porque a janela é outra.

> **Pode haver mais de um motor.** Um aplicativo com Flutter embutido cria vários, e cada um cria a sua cópia do plugin. Guarde o estado na classe, nunca em um `object` ou em uma variável global do Kotlin.

O lado do iOS é bem menor, porque `isIdleTimerDisabled` é do aplicativo inteiro:

```swift LeituraTranquilaPlugin.swift
public class LeituraTranquilaPlugin: NSObject, FlutterPlugin, LeituraTranquilaPluginApi {
  public static func register(with registrar: FlutterPluginRegistrar) {
    LeituraTranquilaPluginApiSetup.setUp(
      binaryMessenger: registrar.messenger(), api: LeituraTranquilaPlugin())
  }

  func manterTelaAcesa(ligado: Bool) throws {
    UIApplication.shared.isIdleTimerDisabled = ligado
  }

  func aparelho() throws -> Aparelho {
    let atual = UIDevice.current
    atual.isBatteryMonitoringEnabled = true
    return Aparelho(
      economizando: ProcessInfo.processInfo.isLowPowerModeEnabled,
      bateria: atual.batteryLevel < 0 ? nil : Int64(atual.batteryLevel * 100))
  }
}
```

## Testar

Uma plataforma de mentira entra no lugar da verdadeira, e a contagem fica provada:

```dart test/leitura_tranquila_test.dart
class DeMentira
    with MockPlatformInterfaceMixin
    implements LeituraTranquilaPlatform {
  final chamadas = <bool>[];

  @override
  Future<Aparelho> aparelho() async =>
      Aparelho(economizando: true, bateria: 15);

  @override
  Future<void> manterTelaAcesa(bool ligado) async => chamadas.add(ligado);
}

void main() {
  test('duas telas pedem: só apaga quando as duas soltam', () async {
    final falsa = DeMentira();
    LeituraTranquilaPlatform.instance = falsa;
    final leitura = LeituraTranquila();

    final soltarLivro = await leitura.segurarTela();
    final soltarNotas = await leitura.segurarTela();
    await soltarLivro();
    await soltarLivro(); // chamar duas vezes não conta duas vezes
    expect(falsa.chamadas, [true]);

    await soltarNotas();
    expect(falsa.chamadas, [true, false]);
  });
}
```

```text
+0: Android e iOS usam o Pigeon
+1: duas telas pedem: só apaga quando as duas soltam
+2: quem só implementa, sem estender, é recusado
+3: All tests passed!
```

O arquivo de teste tem três casos, e acima está o mais importante. O `MockPlatformInterfaceMixin` é a exceção oficial à regra do `extends`, só para testes. O Kotlin e o Swift se testam no aplicativo de `example/`, em um aparelho, com a pasta `integration_test` que o comando já criou.

## Plugin federado

Quando os sistemas são mantidos por gente diferente, o plugin se divide em pacotes. É assim nos oficiais: quem instala `url_launcher` recebe `url_launcher_android`, `url_launcher_ios` e os outros sem perceber.

**Um plugin em vários pacotes**

```fluxo
leitura_tranquila: a classe que as pessoas usam
leitura_tranquila_platform_interface: o contrato
leitura_tranquila_android, _ios, _windows: cada um cumpre o contrato
```

Um pacote de sistema declara de quem é, com `implements: leitura_tranquila` no `pubspec.yaml`. E o principal o indica com `default_package`, para ele vir junto. Comece com **um pacote só**. Dividir depois é possível, e três pacotes para dois métodos é trabalho demais.

## Usar sem publicar

O plugin pode morar na pasta ao lado ou em um repositório da equipe:

```yaml
dependencies:
  leitura_tranquila:
    path: ../leitura_tranquila
```

Para publicar no pub.dev, a conferência vem antes e não envia nada:

```bash
dart pub publish --dry-run
```

Ela mostra **todos** os arquivos que iriam para a internet e os problemas. No nosso, avisou que faltava o endereço do repositório no `pubspec.yaml`. Leia a lista inteira: uma chave esquecida na pasta `example/` vai junto.

> **Publicar não tem volta.** Uma versão publicada pode ser marcada como retirada em até sete dias, mas continua existindo. E um nome ocupado é seu para sempre. Publique quando houver alguém para responder aos pedidos.

> [!sim] Resolver o problema, não a chamada
>
> `segurarTela()` devolve quem solta. O plugin cuida de duas telas, do aparelho que gira e da carga desconhecida, e a pessoa escreve uma linha.

> [!nao] Devolver um código de erro do Android
>
> Deixar o `Integer.MIN_VALUE` da bateria chegar ao Dart. Cada aplicativo que usar o plugin vai descobrir esse número sozinho, em produção.

> [!atencao] O exemplo é a vitrine
>
> Quem procura um plugin abre primeiro a pasta `example/`, que o pub.dev mostra em uma aba. Um exemplo curto, que compila, vale mais que duas páginas de explicação.
