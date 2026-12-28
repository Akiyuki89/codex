> [!definicao]
>
> **Código por plataforma** é o trecho que faz uma coisa no Android, outra na web e outra no Windows. O Flutter já esconde quase todas as diferenças. Sobram algumas: baixar um arquivo, abrir a câmera, o jeito de compartilhar.

> [!analogia] O uniforme das duas estações
>
> A escola tem **um** regulamento e dois uniformes. No verão, camiseta. No inverno, casaco. O aluno não decide de manhã lendo o termômetro: a escola avisa **uma vez**, na virada da estação, e todo mundo troca. Ruim seria cada professor perguntar a temperatura na porta de cada sala.

```animacao
duas-estacoes-fl
```

## Primeiro, a pergunta certa

Muita pergunta sobre plataforma é, na verdade, outra:

| O que você quer saber | Não pergunte | Pergunte |
| --- | --- | --- |
| cabem duas colunas? | é tablet? | qual é a [largura da janela](/conceitos/layout-responsivo-e-adaptativo-no-flutter)? |
| tem câmera? | é celular? | o pacote diz que há câmera? |
| mostro o botão do jeito do iPhone? | | `Theme.of(context).platform` |
| posso usar `dart:io`? | é Android? | é web? |

## Jeito 1: perguntar com o programa rodando

Serve quando os dois lados **compilam** em todo lugar, e só o caminho muda.

```dart modo_de_retirada.dart
import 'package:flutter/foundation.dart';

enum Retirada { cameraDoCelular, leitorDeMao, digitarNumero }

Retirada retiradaPara(TargetPlatform sistema, {bool web = kIsWeb}) {
  if (web) return Retirada.digitarNumero;
  return switch (sistema) {
    TargetPlatform.android || TargetPlatform.iOS => Retirada.cameraDoCelular,
    TargetPlatform.windows ||
    TargetPlatform.linux ||
    TargetPlatform.macOS => Retirada.leitorDeMao,
    TargetPlatform.fuchsia => Retirada.digitarNumero,
  };
}
```

Há quatro fontes para essa informação, e elas não são iguais:

| Fonte | O que diz | Na web |
| --- | --- | --- |
| `kIsWeb` | se está em um navegador | `true` |
| `defaultTargetPlatform` | o sistema do aparelho | o sistema **de quem visita** |
| `Theme.of(context).platform` | o sistema cujo **jeito** a tela imita | idem, e o tema pode trocar |
| `Platform.isAndroid`, de `dart:io` | o sistema | **dá erro** |

A segunda linha engana. Em um iPhone, dentro do Safari, `defaultTargetPlatform` responde **iOS**. É útil para o visual. Mas não quer dizer que existe câmera, arquivo ou notificação de aplicativo. Por isso o `kIsWeb` vem **antes**.

O `switch` sem um caso padrão ajuda. Se um dia surgir outro sistema na lista, o compilador aponta este arquivo.

### Fingir em teste

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

import 'modo_de_retirada.dart';

void main() {
  for (final s in [TargetPlatform.iOS, TargetPlatform.linux]) {
    testWidgets('como cada um retira', (tester) async {
      final r = retiradaPara(defaultTargetPlatform);
      final naWeb = retiradaPara(defaultTargetPlatform, web: true);
      print('${s.name.padRight(6)} ${r.name.padRight(16)} na web: ${naWeb.name}');
    }, variant: TargetPlatformVariant.only(s));
  }
}
```

```text
iOS    cameraDoCelular  na web: digitarNumero
linux  leitorDeMao      na web: digitarNumero
```

O **`variant`** repete o teste com o sistema trocado, e desfaz a troca no fim.

## Jeito 2: escolher antes de compilar

Às vezes o código do outro lado **nem compila**. Baixar um arquivo usa `dart:io` no computador e `package:web` no navegador. Um arquivo que importa os dois não funciona em nenhum.

O **import condicional** escolhe o arquivo na hora da compilação:

```arvore
lib/exportar/
├─ exportador.dart       # o contrato, e a escolha
├─ exportador_io.dart    # celular e computador
├─ exportador_web.dart   # navegador
└─ exportador_nada.dart  # nenhum dos dois: só compila
```

O contrato diz o que existe nos dois lados:

```dart contrato.dart
abstract interface class Exportador {
  /// Guarda o texto e diz onde ficou, em palavras para a pessoa.
  Future<String> salvar(String nome, String texto);
}
```

A versão com `dart:io` grava em uma pasta:

```dart exportador_io.dart
import 'dart:io';

import 'contrato.dart';

Exportador criarExportador({Directory? pasta}) =>
    _ExportadorEmPasta(pasta ?? Directory.systemTemp);

class _ExportadorEmPasta implements Exportador {
  _ExportadorEmPasta(this._pasta);

  final Directory _pasta;

  @override
  Future<String> salvar(String nome, String texto) async {
    final arquivo = File.fromUri(_pasta.uri.resolve(nome));
    await arquivo.writeAsString(texto, flush: true);
    return 'Salvo na pasta ${_pasta.uri.pathSegments.lastWhere((p) => p.isNotEmpty)}';
  }
}
```

A do navegador cria um link invisível e clica nele:

```dart exportador_web.dart
import 'dart:js_interop';

import 'package:web/web.dart' as web;

import 'contrato.dart';

Exportador criarExportador() => _ExportadorPorDownload();

class _ExportadorPorDownload implements Exportador {
  @override
  Future<String> salvar(String nome, String texto) async {
    final blob = web.Blob(
      [texto.toJS].toJS,
      web.BlobPropertyBag(type: 'text/csv;charset=utf-8'),
    );
    final endereco = web.URL.createObjectURL(blob);
    web.HTMLAnchorElement()
      ..href = endereco
      ..download = nome
      ..click();
    web.URL.revokeObjectURL(endereco);
    return 'Baixado pelo navegador';
  }
}
```

E a terceira existe para o analisador ter o que ler quando nenhuma condição vale:

```dart exportador_nada.dart
import 'contrato.dart';

Exportador criarExportador() =>
    throw UnsupportedError('Exportar não existe nesta plataforma');
```

A escolha é uma linha só:

```dart exportador.dart
export 'contrato.dart';
export 'exportador_nada.dart'
    if (dart.library.io) 'exportador_io.dart'
    if (dart.library.js_interop) 'exportador_web.dart';
```

Leia assim: "use o de nada; se existir `dart:io`, use o de pasta; se existir `dart:js_interop`, use o de download". Quem importa `exportador.dart` chama `criarExportador()` e não sabe qual veio:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'exportador.dart';

void main() {
  test('o mesmo código, sem saber onde está', () async {
    final exportador = criarExportador();
    print(await exportador.salvar('atrasos.csv', 'livro;dias\nIracema;4\n'));
    print(exportador.runtimeType);
  });
}
```

```text
Salvo na pasta tmp
_ExportadorEmPasta
```

As três versões precisam oferecer **as mesmas funções**. Falta uma, e o erro só aparece ao compilar para aquele lado. Por isso o CI deve compilar **todos** os alvos que você publica, e não só o do seu celular.

## Jeito 3: a pasta do sistema

Quando falta uma função que só existe em Kotlin, Swift ou C++, a conversa muda de lugar. Você escreve nas pastas `android/`, `ios/` ou `windows/`, e o Dart chama por um [canal](/conceitos/platform-channels-e-pigeon-no-flutter). Antes, procure um pacote: é provável que alguém já tenha feito.

## Pergunte uma vez só

O perigo não é a pergunta. É ela aparecer em vinte telas. No dia em que o Linux entrar na lista, serão vinte lugares para lembrar.

**Onde a pergunta mora**

```fluxo
Descreva em uma interface o que o aplicativo precisa fazer.
Escreva uma versão para cada sistema que muda.
Escolha qual usar ao abrir o aplicativo.
Entregue a escolhida às telas, por injeção.
A tela chama a interface e não pergunta nada.
```

É a mesma ideia da [regra da dependência](/conceitos/a-regra-da-dependencia-no-flutter): o detalhe fica na borda.

## Recursos por plataforma

Uma figura que só o computador usa não precisa ir para o celular. O `pubspec.yaml` aceita a separação:

```yaml pubspec.yaml
flutter:
  assets:
    - assets/capas/
    - path: assets/fundo_grande.webp
      platforms: [windows, macos, linux, web]
```

- [ ] Nenhuma tela importa `dart:io`
- [ ] `kIsWeb` é testado antes do sistema
- [ ] O CI compila cada plataforma publicada
- [ ] A pergunta aparece em um lugar só

> [!sim] Quando usar
>
> Quando o recurso é mesmo diferente: arquivo, impressão, leitor de código, compra. E sempre atrás de uma interface.

> [!nao] Quando não usar
>
> Para acertar tamanho e posição. Isso é largura de janela, e perguntar o aparelho dá a resposta errada em tablet, dobrável e navegador.

> [!atencao] Resumindo
>
> A escola avisa a estação uma vez, e cada um veste o seu. Pergunte com o programa rodando quando os dois lados compilam, e antes de compilar quando não.
