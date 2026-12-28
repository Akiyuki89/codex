> [!definicao]
>
> **Tela nativa embutida**, ou *platform view*, é um componente do Android ou do iOS mostrado **no meio** de uma tela Flutter, com posição e tamanho decididos pelo Flutter. Serve quando existe algo pronto no sistema que não faz sentido refazer: um mapa, um leitor de PDF, uma página da web.

> [!analogia] O painel da praia
>
> Na calçada há um painel pintado, com um corpo de sereia e um **buraco no lugar do rosto**. Você se encaixa por trás, e na foto tudo parece uma coisa só. O pintor escolheu o tamanho e o lugar do buraco. O rosto é seu: ele pisca, ri e sente cócegas, e a tinta não manda nele.

```animacao
painel-da-praia-fl
```

## Por que é diferente de um widget

Um botão do Flutter é desenhado pelo Flutter, ponto por ponto. Ele não é um botão do Android. Por isso os widgets se misturam com facilidade: são todos tinta do mesmo pintor.

Um componente nativo vem de **outro pintor**. O Flutter reserva um retângulo, o sistema desenha dentro dele, e alguém precisa juntar os dois desenhos a cada quadro. É essa junção que custa.

Você provavelmente já usa isso sem saber: `google_maps_flutter` e `webview_flutter` são telas nativas embrulhadas.

## O caso do Sebinho

A prefeitura tem, pronta em Kotlin e em Swift, a **planta da biblioteca**: uma vista com zoom que acende a estante procurada. Refazer em Dart levaria semanas. Vamos encaixá-la na página do livro.

São quatro peças, e o **nome** é o que as liga:

**Do widget à vista nativa**

```fluxo
Dart: AndroidView ou UiKitView, com o nome sebinho/planta
O sistema procura quem registrou esse nome
A fábrica nativa cria a vista, com os dados que o Dart mandou
O Flutter encaixa a vista no espaço reservado
```

## O lado Dart

```dart planta.dart
import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

/// A planta da biblioteca, com uma estante acesa.
class PlantaDaBiblioteca extends StatelessWidget {
  const PlantaDaBiblioteca({super.key, required this.estante});

  static const _nome = 'sebinho/planta';
  final String estante;

  @override
  Widget build(BuildContext context) {
    final dados = {'estante': estante};
    final gestos = {
      Factory<OneSequenceGestureRecognizer>(EagerGestureRecognizer.new),
    };

    return Semantics(
      label: 'Planta da biblioteca. O livro está na estante $estante.',
      child: switch (defaultTargetPlatform) {
        TargetPlatform.android => AndroidView(
          key: ValueKey(estante),
          viewType: _nome,
          creationParams: dados,
          creationParamsCodec: const StandardMessageCodec(),
          gestureRecognizers: gestos,
        ),
        TargetPlatform.iOS => UiKitView(
          key: ValueKey(estante),
          viewType: _nome,
          creationParams: dados,
          creationParamsCodec: const StandardMessageCodec(),
          gestureRecognizers: gestos,
        ),
        _ => Center(child: Text('Estante $estante')),
      },
    );
  }
}
```

- **`creationParams`** leva dados simples, os mesmos tipos que passam por um [canal](/conceitos/platform-channels-e-pigeon-no-flutter).
- Eles só são lidos **na criação**. O `ValueKey` obriga o Flutter a criar outra vista quando a estante muda. Se a vista for pesada, prefira mandar a mudança por um canal.
- O último ramo do `switch` cuida da web e do computador. Lá, essa vista não existe.

Um teste mostra o pedido que sai do Dart e o que sobra depois:

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'planta.dart';

void main() {
  testWidgets('cria com a estante certa e joga fora a antiga', (tester) async {
    debugDefaultTargetPlatformOverride = TargetPlatform.iOS;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform_views,
      (pedido) async {
        if (pedido.arguments case {'id': final id, 'viewType': final nome, 'params': final Uint8List p}) {
          final dados = const StandardMessageCodec().decodeMessage(ByteData.sublistView(p));
          print('${pedido.method} $id: $nome $dados');
        } else {
          print('${pedido.method} ${pedido.arguments}');
        }
        return null;
      },
    );

    Widget tela(String estante) => Directionality(
      textDirection: TextDirection.ltr,
      child: SizedBox(height: 240, child: PlantaDaBiblioteca(estante: estante)),
    );

    await tester.pumpWidget(tela('B3'));
    await tester.pumpAndSettle();
    await tester.pumpWidget(tela('C1'));
    await tester.pumpAndSettle();
    await tester.pumpWidget(const SizedBox());
    debugDefaultTargetPlatformOverride = null;
  });
}
```

```text
create 0: sebinho/planta {estante: B3}
create 1: sebinho/planta {estante: C1}
dispose 0
dispose 1
```

Cada vista criada tem o seu `dispose`. É esse aviso que chega ao lado nativo para soltar câmera, mapa ou memória.

## O lado do Android

```kotlin Planta.kt
class PlantaEmbutida(contexto: Context, dados: Map<String, Any?>) : PlatformView {
    private val planta = PlantaView(contexto).apply { // a vista que já existia
        acender(dados["estante"] as String)
    }

    override fun getView(): View = planta

    override fun dispose() = planta.soltar()
}

class FabricaDaPlanta : PlatformViewFactory(StandardMessageCodec.INSTANCE) {
    @Suppress("UNCHECKED_CAST")
    override fun create(context: Context, viewId: Int, args: Any?): PlatformView =
        PlantaEmbutida(context, args as Map<String, Any?>)
}
```

```kotlin MainActivity.kt
class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        flutterEngine.platformViewsController.registry
            .registerViewFactory("sebinho/planta", FabricaDaPlanta())
    }
}
```

## O lado do iOS

Aqui a vista da prefeitura está em SwiftUI, então passa por um `UIHostingController`:

```swift Planta.swift
final class PlantaEmbutida: NSObject, FlutterPlatformView {
  private let casa: UIHostingController<PlantaView>

  init(estante: String) {
    casa = UIHostingController(rootView: PlantaView(acesa: estante))
  }

  func view() -> UIView { casa.view }
}

final class FabricaDaPlanta: NSObject, FlutterPlatformViewFactory {
  func create(
    withFrame frame: CGRect, viewIdentifier viewId: Int64, arguments args: Any?
  ) -> FlutterPlatformView {
    let dados = args as? [String: Any] ?? [:]
    return PlantaEmbutida(estante: dados["estante"] as? String ?? "")
  }

  // Sem este método, os dados chegam nulos.
  func createArgsCodec() -> FlutterMessageCodec & NSObjectProtocol {
    FlutterStandardMessageCodec.sharedInstance()
  }
}
```

```swift AppDelegate.swift
func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
  GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
  guard let registro = engineBridge.pluginRegistry.registrar(forPlugin: "Planta") else { return }
  registro.register(FabricaDaPlanta(), withId: "sebinho/planta")
}
```

O `createArgsCodec` é o esquecimento mais comum no iPhone: tudo compila, a vista aparece, e o dado não chega.

## Quem fica com o dedo

A página do livro rola. A planta também se arrasta. Quando o dedo desce em cima dela, quem ganha? Sem dizer nada, o Flutter disputa o gesto, e a rolagem da página costuma levar. O **`EagerGestureRecognizer`** entrega tudo à vista nativa: a planta se move, e a página não rola por ali.

Nenhuma das duas respostas serve sempre. Se a planta ocupar a tela inteira, a pessoa fica **presa** nela. Deixe uma margem que ainda role, ou abra a planta em uma tela própria.

## Os modos do Android

No iOS existe um jeito só de juntar os desenhos. No Android há mais de um, e eles trocam vantagens:

| Modo | Bom em | Ruim em |
| --- | --- | --- |
| **Textura**, o do `AndroidView` | O Flutter continua rápido, e dá para girar e recortar | Engasga em rolagem rápida, e a lupa de texto e a acessibilidade falham em algumas vistas |
| **Composição híbrida**, com `PlatformViewLink` | A vista funciona como no aplicativo nativo | O Flutter inteiro perde fluidez enquanto ela está na tela |
| **HCPP** | Fiel e rápida | Experimental. Pede Android 14 e Vulkan |

O HCPP se liga com uma linha no manifesto, e em aparelho sem suporte o Flutter volta sozinho ao modo anterior:

```xml AndroidManifest.xml
<meta-data
    android:name="io.flutter.embedding.android.EnableHcpp"
    android:value="true" />
```

Comece com `AndroidView`. Troque se aparecer um problema de verdade, e compare os modos em um **aparelho simples**, no modo profile.

## Antes de embutir, três saídas mais baratas

1. **Abrir em tela cheia.** Um canal chama uma `Activity` ou um `UIViewController`. Não há junção de desenhos, nem briga de gestos.
2. **Mostrar uma imagem.** Na lista de livros, uma figura da planta basta. A vista de verdade abre com o toque.
3. **Refazer em Dart.** Se for um gráfico ou um cartão, o [CustomPainter](/conceitos/custompainter-no-flutter) sai mais barato que manter dois códigos nativos.

> [!sim] Uma vista, com hora para sair
>
> A planta aparece na página do livro, some ao sair e solta o que usava no `dispose`. O resto da tela continua em Flutter.

> [!nao] Uma por item da lista
>
> Vinte mapas pequenos rolando. São vinte vistas nativas sendo criadas, encaixadas e destruídas, e a lista engasga até em aparelho bom.

> [!atencao] O que vai por cima
>
> Um menu ou um aviso do Flutter pode ser desenhado sobre a vista nativa, mas isso obriga o Android a criar mais uma camada. Se um menu pisca só naquela tela, olhe o que está passando por cima da vista.
