> [!definicao]
>
> O mesmo código **roda** em vários lugares. Isso não quer dizer que os lugares sejam iguais. O navegador não tem pastas, pode ter duas abas abertas e, sem ajuda, nem abre a página sem internet. O trabalho é achar essas diferenças e prendê-las em poucos arquivos, para o resto do projeto não saber delas.

> [!analogia] O circo e a mesma lona
>
> O circo chega à praia, à serra e ao centro com a **mesma lona**, os mesmos artistas e o mesmo espetáculo. O que muda é o que segura a lona no chão: estaca comprida na areia, curta na terra, **peso de concreto** no asfalto. Quem monta decide isso antes de o público chegar. O palhaço não pergunta em que cidade está.

```animacao
circo-em-tres-cidades-fl
```

## O que muda

| Assunto | Celular e computador | Navegador |
| --- | --- | --- |
| Guardar arquivos | Uma pasta | IndexedDB, um banco que vem no navegador |
| Duas janelas | Tranca em um arquivo | Tranca do próprio navegador |
| Abrir sem internet | Já está instalado | Service worker |
| Guardar a ficha | Cofre do sistema | Armazenamento comum, cifrado ([com ressalvas](/conceitos/garimpo-com-flutter-seguranca)) |

Quatro linhas. Regras, busca, caixa de saída e telas são as mesmas.

## Escolher na compilação

```dart pacotes/dados/lib/dados.dart
/// As portas, ligadas ao mundo: disco, navegador e rede.
library;

export 'src/central_na_rede.dart';
export 'src/guarda_nenhuma.dart'
    if (dart.library.io) 'src/guarda_em_pasta.dart'
    if (dart.library.js_interop) 'src/guarda_no_navegador.dart';
```

As linhas com `if` são a **importação condicional**. Na web, `guarda_em_pasta.dart` nem é compilado, e ainda bem: lá não existe `dart:io`. O terceiro arquivo é só o molde, para o analisador ter o que ler:

```dart pacotes/dados/lib/src/guarda_nenhuma.dart
import 'package:aplicacao/aplicacao.dart';

/// [pasta] só é chamada onde existem pastas.
Future<Guarda> abrirGuarda(Future<String> Function() pasta) =>
    throw UnsupportedError('nem disco, nem navegador');
```

E este é o peso de concreto:

```dart pacotes/dados/lib/src/guarda_no_navegador.dart
import 'dart:async';
import 'dart:js_interop';
import 'dart:typed_data';

import 'package:aplicacao/aplicacao.dart';
import 'package:web/web.dart';

/// No navegador não há pasta. O IndexedDB é um banco pequeno que vem nele, e
/// cada transação grava tudo ou nada.
Future<Guarda> abrirGuarda(Future<String> Function() pasta) async {
  if (!await _soEstaAba()) throw const JaAberto();
  final pedido = window.indexedDB.open('garimpo', 1);
  pedido.onupgradeneeded = (Event _) {
    (pedido.result! as IDBDatabase).createObjectStore('arquivos');
  }.toJS;
  return GuardaNoNavegador(await _esperar<IDBDatabase>(pedido));
}

class GuardaNoNavegador implements Guarda {
  const GuardaNoNavegador(this._banco);
  final IDBDatabase _banco;

  @override
  Future<Uint8List?> ler(String nome) async {
    final arquivos = _banco.transaction('arquivos'.toJS, 'readonly').objectStore('arquivos');
    return (await _esperar<JSUint8Array?>(arquivos.get(nome.toJS)))?.toDart;
  }

  @override
  Future<void> gravar(String nome, Uint8List bytes) {
    final t = _banco.transaction('arquivos'.toJS, 'readwrite');
    t.objectStore('arquivos').put(bytes.toJS, nome.toJS);
    final fim = Completer<void>();
    t.oncomplete = ((Event _) => fim.complete()).toJS;
    t.onabort = ((Event _) => fim.completeError(StateError('não gravou: ${t.error?.message}'))).toJS;
    return fim.future;
  }
}

/// A tranca dura enquanto a promessa devolvida não termina, ou seja, até a aba fechar.
Future<bool> _soEstaAba() {
  final minha = Completer<bool>();
  JSPromise<JSAny?> comATranca(Lock? tranca) {
    minha.complete(tranca != null);
    return (tranca == null ? Future<JSAny?>.value() : Completer<JSAny?>().future).toJS;
  }

  window.navigator.locks.request('garimpo', LockOptions(ifAvailable: true), comATranca.toJS);
  return minha.future;
}

Future<T> _esperar<T extends JSAny?>(IDBRequest pedido) {
  final fim = Completer<T>();
  pedido.onsuccess = ((Event _) => fim.complete(pedido.result as T)).toJS;
  pedido.onerror = ((Event _) => fim.completeError(StateError('${pedido.error?.message}'))).toJS;
  return fim.future;
}
```

O que olhar:

- **`oncomplete`, e não `onsuccess`**, no fim de `gravar`. O `put` pode dar certo e a transação ainda falhar, por falta de espaço. Só o fim da transação cumpre a promessa da porta.
- **`_soEstaAba`** pede uma tranca com nome. A segunda aba recebe nulo, e a tela diz “O Garimpo já está aberto em outra janela”. Quando a aba fecha, o navegador solta a tranca sozinho.
- A tranca, o service worker e o cofre só funcionam com **HTTPS**, ou em `localhost`.

## O aplicativo do Flutter

```yaml app/pubspec.yaml
name: app
description: Garimpo, a busca do Sebinho.
publish_to: none
version: 1.0.0+1
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  aplicacao: any
  dados: any
  flutter:
    sdk: flutter
  flutter_secure_storage: ^11.2.0
  http: ^1.7.0
  material_ui: ^1.14.0
  path_provider: ^2.1.7
  regras: any

dev_dependencies:
  acervo: any
  crypto: ^3.0.8
  flutter_test:
    sdk: flutter

flutter:
  uses-material-design: true
  # Sem a letra no pacote, a web iria buscá-la no Google a cada visita.
  fonts:
    - family: Roboto
      fonts:
        - asset: fonts/Roboto-Regular.ttf
        - asset: fonts/Roboto-Medium.ttf
          weight: 500
```

As duas letras da Roboto estão dentro do próprio SDK, em `bin/cache/artifacts/material_fonts`. Copie-as para `app/fonts`. Sem elas no pacote, o Flutter na web iria buscá-las no Google.

## Abrir sem internet

O Flutter [não cria mais](/conceitos/flutter-na-web) um service worker que guarda arquivos. Quem quer isso escreve o seu. São quatro arquivos em `app/web`:

```html app/web/index.html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <base href="$FLUTTER_BASE_HREF">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Garimpo: a busca de livros usados do Sebinho.">
  <link rel="manifest" href="manifest.json">
  <title>Garimpo</title>
</head>
<body>
  <script src="sem_rede.js"></script>
  <script src="flutter_bootstrap.js" async></script>
</body>
</html>
```

```js app/web/flutter_bootstrap.js
{{flutter_js}}
{{flutter_build_config}}
// Sem serviceWorkerSettings: o modelo padrão registraria outro worker por cima do nosso.
_flutter.loader.load();
```

```js app/web/sem_rede.js
// Na primeira tela pronta, guarda os arquivos que ESTE navegador usou, e só eles.
addEventListener('flutter-first-frame', async () => {
  const dados = /^\/(acervo|pedidos|entrar|balcao)/;
  const usados = performance.getEntriesByType('resource')
    .map((r) => new URL(r.name))
    .filter((u) => u.origin === location.origin && !dados.test(u.pathname))
    .map((u) => u.href);
  const lista = [...new Set([`${location.origin}/`, ...usados])];
  const cache = await caches.open('garimpo');
  await cache.addAll(lista);
  for (const velho of await cache.keys()) {
    if (!lista.includes(velho.url)) await cache.delete(velho); // sobra da versão passada
  }
  await navigator.serviceWorker.register('sw.js');
});
```

```js app/web/sw.js
// Com rede, vale sempre o arquivo do servidor. Sem ela, o guardado.
addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  const dados = /^\/(acervo|pedidos|entrar|balcao)/.test(url.pathname);
  if (pedido.method !== 'GET' || url.origin !== location.origin || dados) return;
  evento.respondWith(
    fetch(pedido).catch(async () => {
      const cache = await caches.open('garimpo');
      return (await cache.match(pedido)) ?? Response.error();
    }),
  );
});
```

O que olhar:

- **`sem_rede.js` guarda o que este navegador usou.** O pacote traz versões do motor para vários navegadores, e guardar todas seria um desperdício de megabytes.
- **`sw.js` prefere a rede.** Com internet, vale sempre a versão nova. O guardado só entra quando a rede falha. Assim ninguém fica preso em uma versão velha.
- **Os pedidos e o acervo não passam por ele.** Resposta velha de “é seu” seria uma mentira.

Um arquivo pequeno permite instalar a página como aplicativo. Ponha os seus ícones em `icons`:

```json app/web/manifest.json
{
  "name": "Garimpo do Sebinho",
  "short_name": "Garimpo",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#fff8f4",
  "theme_color": "#7a4a1e",
  "lang": "pt-BR",
  "icons": []
}
```

## O servidor entrega tudo

```yaml servidor/pubspec.yaml
name: servidor
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace

dependencies:
  acervo: any
  crypto: ^3.0.8
  regras: any
  shelf: ^1.4.3
  shelf_router: ^1.1.5
  shelf_static: ^1.2.1
  sqlite3: ^3.9.4

dev_dependencies:
  test: ^1.32.0
```

```dart servidor/lib/servidor.dart
library;

export 'src/rotas.dart';
export 'src/livro_de_pedidos.dart';
export 'src/portaria.dart';
export 'src/vitrine.dart';
```

```dart servidor/bin/servidor.dart
import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:servidor/servidor.dart';
import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as shelf_io;
import 'package:shelf_static/shelf_static.dart';

/// Junta as peças. Todo o resto recebe pronto o que precisa.
Future<void> main() async {
  final ambiente = Platform.environment;
  final dados = Directory(ambiente['DADOS'] ?? 'dados')..createSync(recursive: true);
  final segredo = ambiente['SEGREDO'] ?? '';
  if (segredo.length < 32) {
    stderr.writeln('Defina SEGREDO com pelo menos 32 letras sorteadas.');
    exit(64);
  }
  final banco = abrirBanco('${dados.path}/pedidos.db');
  final livro = LivroDePedidos(banco);
  final portaria = Portaria(banco, utf8.encode(segredo), _correio(ambiente['CORREIO']));
  final central = Rotas(livro, portaria, Vitrine(Directory('${dados.path}/acervo'))).tratador;

  // O mesmo endereço entrega o aplicativo da web, se ele estiver lá.
  final web = Directory(ambiente['WEB'] ?? 'web');
  final tudo = web.existsSync()
      ? Cascade().add(central).add(createStaticHandler(web.path, defaultDocument: 'index.html')).handler
      : central;

  final local = ambiente['ENDERECO'] ?? '127.0.0.1';
  final servidor = await shelf_io.serve(
    const Pipeline().addMiddleware(_cabecalhosDeSeguranca).addHandler(tudo),
    local,
    int.parse(ambiente['PORT'] ?? '30480'),
  );
  final relogio = Timer.periodic(const Duration(minutes: 1), (_) => livro.varrer());
  print('No ar em http://${servidor.address.host}:${servidor.port}');

  await ProcessSignal.sigterm.watch().first;
  relogio.cancel();
  await servidor.close(); // termina os pedidos que já começaram
  banco.close();
  exit(0);
}

/// Sem um serviço de e-mail configurado, o código aparece no terminal.
Future<void> Function(String, String) _correio(String? endereco) => (email, codigo) async {
  if (endereco == null) {
    print('código para $email: $codigo');
    return;
  }
  final pedido = await HttpClient().postUrl(Uri.parse(endereco));
  pedido.headers.contentType = ContentType.json;
  pedido.write(jsonEncode({'para': email, 'texto': 'Seu código do Sebinho: $codigo'}));
  await (await pedido.close()).drain<void>();
};

Middleware get _cabecalhosDeSeguranca =>
    (seguinte) => (r) async => (await seguinte(r)).change(
      headers: {
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
        // Só código, dados e figuras deste endereço. O motor do Flutter é WebAssembly.
        'content-security-policy':
            "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-ancestors 'none'",
      },
    );
```

O que olhar:

- **`127.0.0.1` é o padrão.** O servidor não fica aberto para a rede sem alguém pedir. Em produção, ele fica atrás de um proxy com HTTPS.
- **`content-security-policy`** só aceita código deste endereço. É a defesa da ficha no navegador. O preço: um título em chinês pode aparecer como quadradinhos, porque a letra que falta viria do Google.
- **Sem `SEGREDO`, ele não liga.** Melhor não subir do que subir com um segredo vazio.

## Compilar e rodar

```bash
(cd app && flutter build web --no-web-resources-cdn --csp --web-content-hash)
export SEGREDO=$(openssl rand -hex 32)
WEB=app/build/web dart run servidor/bin/servidor.dart
```

| Opção | Para quê |
| --- | --- |
| `--no-web-resources-cdn` | Pôr o motor de desenho junto, e não em outro endereço |
| `--csp` | Não gerar código durante a execução, o que a política proíbe |
| `--web-content-hash` | Nomes de arquivo que mudam com o conteúdo |

## A prova no navegador

Um robô abriu o Chromium contra este servidor, com os 60 mil livros, e cortou a rede no meio:

| Passo | O que apareceu |
| --- | --- |
| Abrir pela primeira vez | 60.000 livros, em menos de um segundo |
| Digitar “joao” | 2.288 livros, todos de João |
| Abrir uma segunda aba | “O Garimpo já está aberto em outra janela.” |
| Cortar a rede e recarregar a página | O aplicativo abre, e a busca funciona |
| Pedir um livro, recarregar, ainda sem rede | “Anotado neste aparelho. Ainda não está reservado…” |
| Ligar a rede | “Quem é você?” |
| Digitar o código | “Separado para você até 30/12, às 16h45.” |

Nenhum pedido saiu para outro endereço. A prova achou dois defeitos. A pergunta do e-mail aparecia sem rede, quando não servia para nada. E o arquivo de partida padrão do Flutter registrava um **segundo** service worker por cima do nosso, e por isso escrevemos o `flutter_bootstrap.js`.

Das seis versões possíveis, compilamos **só a da web**. Android, iPhone, Windows, macOS e Linux pedem os seus próprios compiladores e aparelhos, e ficaram para você. No celular e no computador, compile com `--dart-define=SERVIDOR=https://o-seu-endereco`.

> [!nao] Testar a web só em localhost
>
> Lá, tudo o que exige HTTPS funciona sem HTTPS. A tranca, o service worker e o cofre só mostram o problema no endereço de verdade. Publique em um endereço de teste antes de anunciar.

> [!atencao] O peso da primeira visita
>
> O código compilado tem 3 MB antes da compressão, fora o motor de desenho e o acervo. Para quem só quer ver **um** livro, chegando de uma busca, uma página comum seria mais rápida, e o Google a leria melhor. O Garimpo é um aplicativo que se abre todo dia, e aí a conta muda.
