> [!definicao]
>
> Uma página para **consultar** no meio do trabalho. Vale para o Flutter 3.50. Cada bloco leva ao artigo que explica. O que é da linguagem está na [cola do Dart](/conceitos/cheat-sheet-de-dart).

> [!analogia] O mapa de bolso
>
> O turista não decora a cidade. Ele leva um **mapa dobrado** no bolso, com as praças, as linhas do metrô e um "você está aqui". O mapa não conta a história da catedral. Ele diz **para que lado** ela fica. Quem já andou pela cidade usa ainda mais: sabe exatamente o que quer achar.

```animacao
mapa-de-bolso-fl
```

## Uma tela inteira

Lista, espera, erro, vazio, puxar para atualizar e botão. É o esqueleto da maioria das telas:

```dart tela_do_acervo.dart
import 'package:material_ui/material_ui.dart';

class TelaDoAcervo extends StatefulWidget {
  const TelaDoAcervo({super.key, required this.carregar});

  final Future<List<String>> Function() carregar;

  @override
  State<TelaDoAcervo> createState() => _TelaDoAcervoState();
}

class _TelaDoAcervoState extends State<TelaDoAcervo> {
  late Future<List<String>> _livros = widget.carregar();

  Future<void> _deNovo() async {
    // Com chaves: setState não aceita uma função que devolve Future.
    setState(() {
      _livros = widget.carregar();
    });
    // O erro já aparece na tela; aqui só esperamos terminar.
    await _livros.then<void>((_) {}, onError: (_) {});
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Acervo')),
    body: RefreshIndicator(
      onRefresh: _deNovo,
      child: FutureBuilder(
        future: _livros,
        builder: (context, foto) => switch (foto) {
          AsyncSnapshot(connectionState: != ConnectionState.done) =>
            const Center(child: CircularProgressIndicator()),
          AsyncSnapshot(hasError: true) => Center(
            child: FilledButton(
              onPressed: _deNovo,
              child: const Text('Tentar de novo'),
            ),
          ),
          AsyncSnapshot(data: []) => const Center(child: Text('Nenhum livro')),
          AsyncSnapshot(:final data?) => ListView.builder(
            itemCount: data.length,
            itemBuilder: (context, i) => ListTile(title: Text(data[i])),
          ),
          _ => const SizedBox.shrink(),
        },
      ),
    ),
  );
}
```

```text
esperando: true
erro: true
livros: 2
vazio: true
```

Mais: [FutureBuilder](/conceitos/builder-futurebuilder-e-streambuilder-no-flutter), [espera, erro e sucesso](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter), [puxar para atualizar](/conceitos/puxar-para-atualizar-no-flutter).

## Qual widget?

### Arrumar

| Quero | Uso |
| --- | --- |
| Lado a lado, ou empilhado para baixo | `Row`, `Column` |
| Espaço igual entre eles | `spacing:` da `Row` e da `Column` |
| Ocupar o que sobra | `Expanded` |
| Ocupar até o que precisa | `Flexible` |
| Pular de linha quando não cabe | `Wrap` |
| Um por cima do outro | `Stack` com `Positioned` |
| Margem por dentro | `Padding` |
| Tamanho fixo, ou um vão | `SizedBox` |
| Limite mínimo e máximo | `ConstrainedBox` |
| Proporção fixa | `AspectRatio` |
| Fugir do recorte e das barras | `SafeArea` |
| Decidir pelo espaço disponível | `LayoutBuilder` |
| Saber o tamanho da tela | `MediaQuery.sizeOf(context)` |

Mais: [restrições](/conceitos/como-as-restricoes-funcionam-no-flutter), [Row e Column](/conceitos/row-column-e-expanded-no-flutter), [Stack](/conceitos/stack-e-positioned-no-flutter), [layout responsivo](/conceitos/layout-responsivo-e-adaptativo-no-flutter).

### Rolar

| Quero | Uso |
| --- | --- |
| Uma lista longa | `ListView.builder` |
| Com linha entre os itens | `ListView.separated` |
| Uma grade | `GridView.builder` |
| Uma tela que só às vezes não cabe | `SingleChildScrollView` |
| Barra que encolhe, seções, misturas | `CustomScrollView` com slivers |
| Páginas de lado a lado | `PageView` |
| Reordenar arrastando | `ReorderableListView` |
| Deslizar para apagar | `Dismissible` |

Mais: [listas](/conceitos/listview-e-gridview-no-flutter), [slivers](/conceitos/slivers-no-flutter), [rolagem infinita](/conceitos/rolagem-infinita-no-flutter), [listas sem travar](/conceitos/listas-longas-sem-travar-no-flutter).

### Tocar, escrever, avisar

| Quero | Uso |
| --- | --- |
| A ação principal da tela | `FilledButton` |
| Uma ação comum | `OutlinedButton`, `TextButton` |
| Só um ícone | `IconButton`, com `tooltip` |
| Toque com onda em algo meu | `InkWell` dentro de um `Material` |
| Gesto sem visual | `GestureDetector` |
| Campo de texto | `TextField` |
| Campo com validação | `TextFormField` dentro de `Form` |
| Ligar e desligar | `Switch`, `Checkbox` |
| Escolher um | `RadioGroup`, `SegmentedButton`, `DropdownMenu` |
| Aviso rápido | `SnackBar` |
| Pergunta que bloqueia | `showDialog` |
| Folha que sobe | `showModalBottomSheet` |

Mais: [botões](/conceitos/botoes-e-toques-no-flutter), [campos](/conceitos/textfield-e-controladores-no-flutter), [formulários](/conceitos/formularios-e-validacao-no-flutter), [diálogos](/conceitos/dialogos-folhas-e-avisos-no-flutter).

### Animar

| Quero | Uso |
| --- | --- |
| Mudar tamanho, cor ou margem suavemente | `AnimatedContainer` e parentes |
| Trocar um widget por outro | `AnimatedSwitcher` |
| Animar um valor qualquer | `TweenAnimationBuilder` |
| Controlar: parar, voltar, repetir | `AnimationController` |
| Um item que voa entre telas | `Hero` |
| Movimento com peso de verdade | `SpringSimulation` |

Mais: [implícitas](/conceitos/animacoes-implicitas-no-flutter), [controller](/conceitos/animationcontroller-no-flutter), [curvas](/conceitos/curvas-e-tempos-no-flutter), [Hero](/conceitos/hero-no-flutter).

## Ciclo de vida

| Momento | Para quê |
| --- | --- |
| `initState` | criar controladores, começar a ouvir. Sem `await` direto |
| `didChangeDependencies` | reagir a algo que vem do `context` |
| `didUpdateWidget` | o pai mandou valores novos |
| `build` | só descrever a tela. Nada de rede ou de escrita |
| `dispose` | fechar tudo o que foi aberto |

```dart
import 'package:material_ui/material_ui.dart';

class Busca extends StatefulWidget {
  const Busca({super.key, required this.salvar});

  final Future<void> Function(String) salvar;

  @override
  State<Busca> createState() => _BuscaState();
}

class _BuscaState extends State<Busca> {
  final _texto = TextEditingController();

  Future<void> _enviar() async {
    await widget.salvar(_texto.text);
    if (!mounted) return; // a tela pode ter saído durante a espera
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Guardado')),
    );
  }

  @override
  void dispose() {
    _texto.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      TextField(controller: _texto, onSubmitted: (_) => _enviar());
}
```

Mais: [ciclo de vida](/conceitos/ciclo-de-vida-do-state-no-flutter), [BuildContext](/conceitos/buildcontext-no-flutter), [keys](/conceitos/keys-no-flutter).

## Onde guardar o estado

| O valor é | Guarde em |
| --- | --- |
| de um widget só, como aberto ou fechado | `setState` |
| um valor que uma parte pequena ouve | `ValueNotifier` com `ValueListenableBuilder` |
| de uma tela, com regras | `ChangeNotifier`, `Cubit` ou view model |
| do aplicativo inteiro, como a sessão | Riverpod, Bloc ou Provider, no alto da árvore |
| do servidor | repositório com cache |
| para sobreviver ao fechamento | `shared_preferences` ou banco |
| segredo da pessoa | armazenamento seguro do sistema |

Mais: [estado da tela e do aplicativo](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter), [ChangeNotifier](/conceitos/changenotifier-e-listenablebuilder-no-flutter), [Bloc](/conceitos/bloc-e-cubit-no-flutter), [Provider](/conceitos/provider-no-flutter), [comparar](/conceitos/comparar-as-opcoes-no-flutter), [dados sensíveis](/conceitos/dados-sensiveis-no-flutter).

## Navegar

| Quero | `Navigator` | `go_router` |
| --- | --- | --- |
| Ir para outra tela | `Navigator.push(context, rota)` | `context.push('/livros/42')` |
| Trocar o lugar em que estou | `pushReplacement` | `context.go('/acervo')` |
| Voltar | `Navigator.pop(context)` | `context.pop()` |
| Voltar com um valor | `pop(context, valor)` | `context.pop(valor)` |
| Receber o valor | `final v = await Navigator.push(...)` | `final v = await context.push(...)` |
| Impedir a saída | `PopScope` | `PopScope` |

Mais: [Navigator](/conceitos/navigator-no-flutter), [go_router](/conceitos/go-router-no-flutter), [deep links](/conceitos/deep-links-no-flutter), [botão voltar](/conceitos/botao-voltar-e-gesto-de-voltar-no-flutter).

## Rede, dados e aparelho

| Quero | Uso |
| --- | --- |
| Pedir algo a um servidor | `http`, ou `dio` com interceptadores |
| Ler JSON | padrões do Dart, ou `json_serializable` |
| Conversa sempre aberta | `web_socket_channel` |
| Guardar uma preferência | `shared_preferences` |
| Guardar dados que se consultam | `drift`, sobre SQLite |
| Guardar segredo da pessoa | `flutter_secure_storage` |
| Achar a pasta certa | `path_provider` |
| Deixar escolher um arquivo | `file_selector` |
| Câmera e galeria | `image_picker` |
| Posição e mapa | `geolocator`, com `google_maps_flutter` ou `flutter_map` |
| Pedir permissão | `permission_handler` |
| Aviso na hora marcada | `flutter_local_notifications` |
| Trabalho com o aplicativo fechado | `workmanager` |
| Compartilhar, abrir um link | `share_plus`, `url_launcher` |
| Saber se é web | `kIsWeb` |
| Saber o sistema | `defaultTargetPlatform` |
| Chamar Kotlin ou Swift | Pigeon |

Mais: [rede](/conceitos/http-e-dio-no-flutter), [JSON](/conceitos/json-e-geracao-de-codigo-no-flutter), [cache](/conceitos/repositorios-rede-banco-e-cache-no-flutter), [sem internet](/conceitos/aplicativo-offline-primeiro-no-flutter), [permissões](/conceitos/permissoes-no-flutter), [notificações](/conceitos/notificacoes-no-flutter), [por plataforma](/conceitos/codigo-por-plataforma-no-flutter), [canais](/conceitos/platform-channels-e-pigeon-no-flutter).

## Aparência

| Quero | Uso |
| --- | --- |
| Uma cor do tema | `Theme.of(context).colorScheme.primary` |
| Um texto do tema | `Theme.of(context).textTheme.titleLarge` |
| Tema a partir de uma cor | `ColorScheme.fromSeed(seedColor: ...)` |
| Claro e escuro | `theme`, `darkTheme` e `themeMode` do `MaterialApp` |
| Cor mais transparente | `cor.withValues(alpha: 0.2)` |
| Imagem do projeto, da rede | `Image.asset`, `Image.network` com `cacheWidth` |
| Desenhar à mão | `CustomPaint` |

Mais: [Material 3](/conceitos/material-3-e-themedata-no-flutter), [claro e escuro](/conceitos/tema-claro-e-escuro-no-flutter), [imagens](/conceitos/imagens-no-tamanho-certo-no-flutter), [CustomPainter](/conceitos/custompainter-no-flutter).

## Deu erro

| Mensagem | Quase sempre é |
| --- | --- |
| `A RenderFlex overflowed by ... pixels` | texto sem `Expanded` em uma `Row`, ou coluna sem rolagem |
| `Vertical viewport was given unbounded height` | lista dentro de `Column`: ponha em um `Expanded` |
| `RenderBox was not laid out` | leia o erro **anterior**: este é consequência |
| `setState() callback argument returned a Future` | `setState(() => x = buscar())`: use chaves |
| `setState() called after dispose()` | faltou `mounted` ou `cancel` |
| `setState() or markNeedsBuild() called during build` | mudança de estado dentro do `build` |
| `Null check operator used on a null value` | um `!` onde havia nulo |
| `No Material widget found` | `TextField` ou `InkWell` fora de um `Scaffold` ou `Material` |
| `Scaffold.of() called with a context that does not contain a Scaffold` | use um `Builder`, ou o `ScaffoldMessenger` |
| `A Timer is still pending` (em teste) | `Timer` sem `cancel` no `dispose` |
| `pumpAndSettle timed out` (em teste) | animação que nunca acaba: use `pump` com tempo |

Mais: [ler as mensagens](/conceitos/ler-as-mensagens-de-erro-no-flutter), [estouro da tela](/conceitos/flex-espaco-e-estouro-da-tela-no-flutter).

## Está lento

| Sintoma | Olhe primeiro |
| --- | --- |
| A tela inteira se refaz a cada tecla | estado alto demais, falta de `const` |
| Lista engasga | `ListView(children:)` no lugar de `builder`, imagem grande |
| Imagem pesa na memória | `cacheWidth` |
| Trava ao receber dados | JSON grande: `Isolate.run` ou `compute` |
| Animação falha | `Opacity`, recorte ou desfoque sobre área grande |
| Abre devagar | trabalho antes do `runApp` |

Meça antes, com `flutter run --profile`. Mais: [16 milissegundos](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter), [reconstruções](/conceitos/reconstrucoes-desnecessarias-no-flutter), [linha do tempo](/conceitos/linha-do-tempo-e-quadros-perdidos-no-flutter), [memória](/conceitos/memoria-e-vazamentos-no-flutter).

## Testar

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  testWidgets('conta as renovações', (tester) async {
    var n = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: StatefulBuilder(
          builder: (context, mudar) => TextButton(
            onPressed: () => mudar(() => n++),
            child: Text('Renovações: $n'),
          ),
        ),
      ),
    );
    await tester.tap(find.byType(TextButton)); // toca
    await tester.pump(); // desenha um quadro
    expect(find.text('Renovações: 1'), findsOneWidget);
    print('passou');
  });
}
```

```text
passou
```

| Quero | Uso |
| --- | --- |
| Achar | `find.text`, `find.byType`, `find.byKey`, `find.bySemanticsLabel` |
| Tocar, escrever, arrastar | `tester.tap`, `enterText`, `drag` |
| Um quadro, ou um tempo | `tester.pump()`, `pump(Duration(...))` |
| Até as animações acabarem | `tester.pumpAndSettle()` |
| Rolar até aparecer | `tester.scrollUntilVisible` |
| Outro tamanho de tela | `tester.view.physicalSize`, com `reset` no fim |

Mais: [unidade e widget](/conceitos/testes-de-unidade-e-de-widget-no-flutter), [integração](/conceitos/testes-de-integracao-no-flutter), [navegação e tempo](/conceitos/testar-navegacao-e-tempo-no-flutter), [goldens](/conceitos/golden-tests-no-flutter).

## Para todo mundo usar

| Confira | Como |
| --- | --- |
| Botão só com ícone tem nome | `tooltip` ou `semanticLabel` |
| Alvo do dedo | ao menos 48 por 48 |
| Contraste do texto | 4,5 para 1; texto grande, 3 para 1 |
| Letra em 200% | nada some nem estoura |
| Idiomas da direita para a esquerda | `EdgeInsetsDirectional`, `start` e `end` |

Mais: [leitores de tela](/conceitos/semantics-e-leitores-de-tela-no-flutter), [letra e contraste](/conceitos/tamanho-de-fonte-e-contraste-no-flutter), [traduções](/conceitos/traducao-com-arquivos-arb-no-flutter).

## No terminal

| Comando | Faz |
| --- | --- |
| `flutter doctor` | confere a instalação |
| `flutter create --org br.com.sebinho app` | cria o projeto |
| `flutter devices` | lista os aparelhos ligados |
| `flutter run` | roda. `r` recarrega, `R` reinicia, `q` sai |
| `flutter run --profile` | para medir desempenho |
| `flutter pub add nome` | acrescenta um pacote |
| `flutter pub get --enforce-lockfile` | baixa exatamente os do arquivo |
| `flutter analyze` | aponta problemas |
| `flutter test` | roda os testes |
| `flutter test --coverage` | e mede a cobertura |
| `flutter test --update-goldens` | aceita as figuras novas |
| `flutter build appbundle` | Android, para a loja |
| `flutter build ipa` | iOS, para a loja, em um Mac |
| `flutter build web --wasm` | web |
| `flutter build windows`, `macos`, `linux` | computador, cada um no seu sistema |
| `flutter clean` | apaga o que foi compilado, quando algo está estranho |
| `flutter upgrade` | atualiza o Flutter |

Mais: [assinatura](/conceitos/assinatura-para-android-e-ios-no-flutter), [lojas](/conceitos/google-play-e-app-store-no-flutter), [CI/CD](/conceitos/ci-cd-para-flutter), [flavors](/conceitos/flavors-e-ambientes-no-flutter).

## Onde fica cada coisa

```arvore
sebinho
  pubspec.yaml  # pacotes, imagens, fontes e versão
  lib
    main.dart  # começo
  test  # testes que rodam na memória
  integration_test  # testes que rodam no aparelho
  assets  # imagens e fontes
  android
    app/build.gradle.kts  # identificador, assinatura, flavors
    app/src/main/AndroidManifest.xml  # nome, permissões, links
  ios
    Runner/Info.plist  # nome, textos de permissão
  web
    index.html
```

Mais: [estrutura de pastas](/conceitos/estrutura-de-pastas-do-projeto-no-flutter), [pubspec](/conceitos/pubspec-yaml-e-os-pacotes-no-flutter), [pastas por funcionalidade](/conceitos/pastas-por-funcionalidade-no-flutter).

> [!atencao] Resumindo
>
> O mapa diz para que lado fica. Ache a linha, abra o artigo se precisar da história, e volte para a rua.
