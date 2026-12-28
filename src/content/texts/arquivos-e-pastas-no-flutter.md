> [!definicao]
>
> O aplicativo tem um **pedaço do armazenamento só dele**, dividido em pastas com regras diferentes. O pacote **`path_provider`** diz onde elas ficam em cada sistema. A biblioteca **`dart:io`**, que já vem com o Dart, lê e escreve.

> [!analogia] Os cômodos da casa
>
> No **quarto** ficam as suas coisas, e ninguém mexe. Na **varanda**, você deixa o que pode molhar: se chover, perdeu, e tudo bem. A **lixeira** é esvaziada sem perguntar. O erro clássico é deixar o álbum de família na varanda, porque era só por um minutinho. E, para dar um livro ao vizinho, você não o chama para o quarto: entrega **na porta**.

```animacao
comodos-da-casa-fl
```

## Qual pasta

```bash
flutter pub add path_provider path
```

| Função | O sistema apaga? | Para |
| --- | --- | --- |
| `getTemporaryDirectory` | Sim, sem avisar | Cache, arquivo pela metade |
| `getApplicationSupportDirectory` | Não | O que é seu, e a pessoa não vê: banco, índices |
| `getApplicationDocumentsDirectory` | Não | O que a **pessoa** criou ou baixou |
| `getDownloadsDirectory` | Não | Downloads. No celular, prefira a janela de salvar |

Desinstalou, foi tudo embora, exceto o que passou para fora. No iPhone, as pastas de suporte e de documentos entram na **cópia de segurança** da pessoa. Um cache de 2 GB ali gasta o espaço dela na nuvem.

## Gravar e ler

```dart anotacoes.dart
import 'dart:convert';
import 'dart:io';

import 'package:path/path.dart' as p;

class Anotacoes {
  Anotacoes(this._pasta);

  final Directory _pasta;

  File _arquivo(int livro) => File(p.join(_pasta.path, 'notas', '$livro.json'));

  Future<List<String>> ler(int livro) async {
    final arquivo = _arquivo(livro);
    if (!await arquivo.exists()) return [];
    return (jsonDecode(await arquivo.readAsString()) as List).cast<String>();
  }

  Future<void> gravar(int livro, List<String> notas) async {
    final arquivo = _arquivo(livro);
    await arquivo.parent.create(recursive: true);
    final provisorio = File('${arquivo.path}.novo');
    await provisorio.writeAsString(jsonEncode(notas), flush: true);
    await provisorio.rename(arquivo.path);
  }
}
```

- **`p.join`** junta pedaços de caminho com a barra certa de cada sistema. Não cole com `'$a/$b'`.
- **`create(recursive: true)`** faz a pasta, se ainda não houver.
- **A pasta chega pelo construtor.** O teste passa uma pasta qualquer, e a classe não sabe que existe celular.

O `gravar` faz algo que parece exagero. Se escrevesse direto no arquivo e a bateria acabasse no meio, sobraria **metade de um JSON**, e a versão antiga já teria sumido. Renomear é uma operação única para o sistema: ou vale o antigo, ou vale o novo.

```text
Sem arquivo:   []
Depois:        [Reler o capítulo 3]
Na pasta:      [notas/7.json]
```

No aplicativo, a pasta de verdade entra na abertura:

```dart
import 'package:path_provider/path_provider.dart';

import 'anotacoes.dart';

Future<Anotacoes> abrirAnotacoes() async =>
    Anotacoes(await getApplicationDocumentsDirectory());
```

## O caminho que muda

No iPhone, o endereço completo da pasta contém um código que **pode mudar** quando o aplicativo é atualizado ou restaurado. Quem gravou no banco `/var/mobile/.../ABC-123/Documents/capas/7.jpg` acorda, um dia, com todas as capas “perdidas”. Os arquivos estão lá; o endereço é que envelheceu.

Guarde só o final, `capas/7.jpg`, e monte o resto **na hora de abrir**:

```dart caminho.dart
import 'package:path/path.dart' as p;

String paraGuardar(String completo, String pasta) =>
    p.relative(completo, from: pasta);

String paraAbrir(String guardado, String pasta) => p.join(pasta, guardado);

void main() {
  final guardado = paraGuardar('/apps/ABC/Documents/capas/7.jpg', '/apps/ABC/Documents');
  print(guardado);
  print(paraAbrir(guardado, '/apps/XYZ/Documents'));
}
```

```text
capas/7.jpg
/apps/XYZ/Documents/capas/7.jpg
```

## Dar um arquivo à pessoa

O que está nas suas pastas **não aparece** para ela no aplicativo de arquivos. Há dois jeitos de entregar:

- **Compartilhar**: abre a folha do sistema, com WhatsApp, e-mail e “Salvar”. Veja [compartilhar com outros aplicativos](/conceitos/compartilhar-com-outros-aplicativos-no-flutter).
- **Janela de salvar**: a pessoa escolhe o lugar. No computador, com o `file_selector`. No Android, escrever em pastas de todos passa pelo sistema, e não por um caminho digitado no código.

Tutoriais antigos pedem a permissão de armazenamento e escrevem em `/storage/emulated/0/Download`. Nas versões atuais do Android, essa permissão não dá mais esse poder. Para as **suas** pastas, nenhuma permissão é necessária.

## Arquivos grandes

`readAsString` e `readAsBytes` trazem **tudo** para a memória. Para um arquivo de muitos megabytes, leia aos pedaços:

```dart contar.dart
import 'dart:convert';
import 'dart:io';

Future<int> contarLinhas(File arquivo) => arquivo
    .openRead()
    .transform(utf8.decoder)
    .transform(const LineSplitter())
    .length;
```

`openRead` devolve um [`Stream`](/conceitos/streams-em-dart) de pedaços. Só um deles está na memória por vez.

> [!sim] Versões com e sem espera
>
> `readAsStringSync` para a tela enquanto lê. Em uma ferramenta de terminal, tudo bem. No aplicativo, use a versão com `await`.

> [!nao] Arquivo onde caberia um banco
>
> Um JSON com todos os empréstimos precisa ser regravado inteiro a cada mudança. Se você procura, ordena ou muda um item por vez, use o [banco local](/conceitos/banco-local-com-drift).

> [!atencao] Na web não há pastas
>
> `dart:io` não funciona no navegador, e nem o `path_provider`. Se o aplicativo também vai para a web, esconda os arquivos atrás de uma classe sua, como `Anotacoes`, e faça outra versão dela para lá. O caminho está em [código por plataforma](/conceitos/codigo-por-plataforma-no-flutter).
