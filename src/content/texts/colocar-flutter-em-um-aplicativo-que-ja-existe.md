> [!definicao]
>
> **Add-to-app** é a forma de usar o Flutter como **parte** de um aplicativo que já existe em Kotlin ou Swift. O aplicativo nativo continua mandando: ele abre, navega e, em certo ponto, mostra uma tela feita em Flutter.

> [!analogia] O puxadinho
>
> A família cresceu, e ninguém vai derrubar a casa para isso. Constrói-se um **quarto nos fundos**, com parede nova, janela nova e jeito novo. A água e a luz vêm da casa antiga, por um cano só. Quem passa pela porta nem percebe onde uma acaba e a outra começa. Só não dá para morar no quarto sem a casa.

```animacao
puxadinho-dos-fundos-fl
```

## O caso

A prefeitura tem o aplicativo Cidade, em Kotlin e em Swift, e quer as telas do Sebinho lá dentro. Reescrever o Cidade inteiro em Flutter pararia a equipe por muito tempo, sem nada novo para quem usa. Colocar **uma** tela cabe no trabalho normal.

| Situação | Vale? |
| --- | --- |
| Levar uma funcionalidade pronta em Flutter a um aplicativo nativo | Sim |
| Migrar aos poucos, tela por tela | Sim, com prazo para terminar |
| Um botão ou um cartão em Flutter no meio de uma tela nativa | Raramente. O motor custa mais que o cartão |
| Aplicativo novo | Não. Faça um projeto Flutter comum |

O preço de entrada é fixo: o motor do Flutter vai junto no pacote, e o aplicativo cresce alguns megabytes, mesmo por uma tela só.

## Ligar os projetos

As pastas ficam lado a lado:

```arvore
trabalho/
├── cidade_android/       # o aplicativo em Kotlin
├── cidade_ios/           # o aplicativo em Swift
└── sebinho_flutter/      # as telas em Flutter
```

**No Android**, o projeto Flutter é um **módulo**:

```bash
flutter create -t module --org br.com.exemplo sebinho_flutter
```

Há dois jeitos de ligá-lo ao Gradle:

- **Pelo código-fonte.** O Gradle compila tudo junto. Bom para quem mexe nos dois lados, e todos precisam do Flutter instalado.
- **Por arquivos AAR.** `flutter build aar` gera bibliotecas prontas. Quem cuida do aplicativo nativo nem precisa saber que há Flutter ali.

A documentação pede Java 17 ou mais novo nas opções de compilação. Também lembra que o Flutter só gera código para `armeabi-v7a`, `arm64-v8a` e `x86_64`: filtre as arquiteturas no `abiFilters`, ou o aplicativo cai nos aparelhos das outras.

**No iPhone**, o caminho mudou no Flutter 3.44. Agora é um pacote do Swift Package Manager:

```bash
cd sebinho_flutter
flutter build swift-package --platform ios
```

O comando cria o `FlutterNativeIntegration`, que se arrasta para o projeto no Xcode. Os tutoriais com `Podfile` e com `flutter build ios-framework` descrevem o jeito antigo. Para o iOS, a página oficial recomenda um projeto Flutter **comum**, e não um módulo.

## O motor

`FlutterEngine` é quem executa o Dart. Ligar o primeiro leva um tempo que se vê: a biblioteca é carregada, a máquina do Dart começa, o `main` roda. Se isso acontecer **no toque do botão**, a pessoa olha uma tela em branco.

**O que acontece antes do primeiro desenho**

```fluxo
Achar os arquivos do Flutter no pacote
Carregar a biblioteca do motor
Ligar o Dart e criar o isolate
Rodar o main e montar os widgets
Encaixar na tela e desenhar
```

Só a última etapa precisa da tela. As outras podem ser adiantadas, e isso se chama **aquecer o motor**.

E se houver mais de uma tela Flutter, com telas nativas no meio? Cada uma precisa do seu motor, mas eles podem nascer do mesmo **`FlutterEngineGroup`** e dividir o que é pesado. A documentação fala em cerca de **180 kB** a mais para cada motor extra.

```kotlin Cidade.kt
class Cidade : Application() {
    lateinit var motores: FlutterEngineGroup

    override fun onCreate() {
        super.onCreate()
        motores = FlutterEngineGroup(this)
    }

    /** Deixa a tela do livro pronta, antes de a pessoa tocar. */
    fun aquecerLivro(id: String) {
        val cache = FlutterEngineCache.getInstance()
        if (cache.contains("livro/$id")) return
        val motor = motores.createAndRunEngine(
            this,
            DartExecutor.DartEntrypoint.createDefault(),
            "/livro/$id",
        )
        cache.put("livro/$id", motor)
    }
}
```

```kotlin DetalheDoBairro.kt
// Ao mostrar o cartão “Biblioteca”:
(application as Cidade).aquecerLivro("42")

// No toque:
startActivity(FlutterActivity.withCachedEngine("livro/42").build(this))
```

No iPhone, com SwiftUI:

```swift Cidade.swift
@Observable
final class Motores {
  private let grupo = FlutterEngineGroup(name: "cidade", project: nil)

  func livro(_ id: String) -> FlutterEngine {
    let motor = grupo.makeEngine(
      withEntrypoint: nil, libraryURI: nil, initialRoute: "/livro/\(id)")
    GeneratedPluginRegistrant.register(with: motor)
    return motor
  }
}

struct TelaDoLivro: UIViewControllerRepresentable {
  let motor: FlutterEngine

  func makeUIViewController(context: Context) -> FlutterViewController {
    FlutterViewController(engine: motor, nibName: nil, bundle: nil)
  }

  func updateUIViewController(_ tela: FlutterViewController, context: Context) {}
}
```

> **Quem aquece, desliga.** Um motor no cache continua executando Dart depois que a tela fecha. Quando não precisar mais, tire do cache e chame `destroy()`. Aquecer dez livros “por garantia” é gastar memória com telas que ninguém abriu.

## O lado Flutter

A tela começa pela rota que o nativo mandou. E precisa aguentar uma situação que não existe em um aplicativo comum: o `main` rodou, e **ainda não há tela**.

```dart lib/modulo.dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

void main() => runApp(const Modulo());

class Modulo extends StatelessWidget {
  const Modulo({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
    // Sem isto, “/livro/42” criaria antes a tela “/”.
    onGenerateInitialRoutes: (rota) => [_abrir(rota)],
    onGenerateRoute: (pedido) => _abrir(pedido.name ?? '/'),
  );

  static Route<void> _abrir(String rota) => MaterialPageRoute(
    settings: RouteSettings(name: rota),
    builder: (_) => switch (Uri.parse(rota).pathSegments) {
      ['livro', final id] => TelaDoLivro(id: id),
      _ => const TelaDoAcervo(),
    },
  );
}

class TelaDoLivro extends StatelessWidget {
  const TelaDoLivro({super.key, required this.id});
  final String id;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      leading: BackButton(
        onPressed: () async {
          // Há tela Flutter atrás? Volta para ela. Se não, devolve ao nativo.
          if (!await Navigator.maybePop(context)) await SystemNavigator.pop();
        },
      ),
      title: Text('Livro $id'),
    ),
  );
}

class TelaDoAcervo extends StatelessWidget {
  const TelaDoAcervo({super.key});

  @override
  Widget build(BuildContext context) => const Scaffold(body: Text('Acervo'));
}
```

O botão voltar é o detalhe que mais falha. A primeira tela Flutter não tem ninguém atrás **dentro do Flutter**, mas a pessoa espera voltar para o Cidade. O `SystemNavigator.pop` devolve o controle. O teste confere os dois:

```dart
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'modulo.dart';

void main() {
  testWidgets('abre direto no livro e devolve ao nativo', (tester) async {
    final pedidos = <String>[];
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (p) async {
      if (p.method.startsWith('SystemNavigator')) pedidos.add(p.method);
      return null;
    });
    // O papel do Kotlin: a rota pedida ao criar o motor.
    tester.platformDispatcher.defaultRouteNameTestValue = '/livro/42';
    addTearDown(tester.platformDispatcher.clearDefaultRouteNameTestValue);

    await tester.pumpWidget(const Modulo());
    print('título: ${tester.widget<Text>(find.textContaining('Livro')).data}');
    print('acervo criado por baixo: ${find.byType(TelaDoAcervo, skipOffstage: false).evaluate().isNotEmpty}');

    await tester.tap(find.byType(BackButton));
    await tester.pumpAndSettle();
    print('pedidos ao sistema: $pedidos');
  });
}
```

```text
título: Livro 42
acervo criado por baixo: false
pedidos ao sistema: [SystemNavigator.pop]
```

No iPhone, dentro de uma `NavigationStack`, a volta fica melhor por um canal: o Dart avisa, e o Swift fecha a tela dele.

## Quem é o dono do quê

Dois motores são dois programas separados. Uma variável global em um **não existe** no outro. Se a pessoa entra na conta em uma tela Flutter, a segunda não fica sabendo.

A saída é deixar o que é comum no lado nativo, que é um só:

| O que é | Onde mora |
| --- | --- |
| Sessão, idioma, tema | No nativo. O Flutter pede por um [canal com Pigeon](/conceitos/platform-channels-e-pigeon-no-flutter) |
| Navegação entre telas dos dois mundos | No nativo |
| O estado de dentro da tela Flutter | No Flutter |
| Banco e cache do acervo | De um lado só. Dois donos do mesmo arquivo se estragam |

Nem todo plugin foi pensado para isso. Alguns supõem que sempre há uma `Activity` do Flutter aberta. Teste cada um **dentro** do aplicativo nativo.

## No dia a dia

O aplicativo abre pelo Android Studio ou pelo Xcode, e o recarregar rápido funciona assim mesmo:

```bash
flutter attach
```

O comando espera o motor ligar e se conecta a ele. E as telas também rodam sozinhas, com `flutter run` na pasta do módulo, o que é muito mais rápido para desenhar.

## Por onde começar

1. **Uma tela de ponta**, de onde a pessoa só volta: detalhe, ajuda, um formulário.
2. **Com uma [feature flag](/conceitos/feature-flags-no-flutter)** que troca entre a versão nativa e a em Flutter.
3. **Meça antes e depois**: tamanho do pacote, tempo até a tela aparecer, falhas.
4. Só então a segunda.

Se o plano é migrar tudo, escreva uma data. Dois jeitos de fazer tela, para sempre, custam mais que qualquer um dos dois.

> [!sim] Uma porta de entrada
>
> O nativo conhece a rota `/livro/42` e um contrato pequeno no Pigeon. Por dentro, o módulo muda à vontade.

> [!nao] Uma tela que alterna a cada passo
>
> Nativo, Flutter, nativo, Flutter, com a sessão copiada em cada um. Todo defeito precisa de duas pessoas para ser achado.

> [!atencao] Rode sem o aplicativo nativo
>
> Deixe um `main_dev.dart` no módulo, com uma sessão de mentira no lugar do canal. Quem trabalha nas telas não precisa compilar o Cidade inteiro.
