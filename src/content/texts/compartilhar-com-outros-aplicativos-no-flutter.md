> [!definicao]
>
> **Compartilhar** é entregar algo, um texto, um link, uma foto, a **outro aplicativo**, sem saber qual. O sistema abre uma folha com os destinos que a pessoa tem instalados, e ela escolhe. O caminho contrário também existe: o seu aplicativo pode aparecer **nessa lista** e receber o que vem dos outros.

> [!analogia] A bandeja de salgadinhos
>
> Na festa, o garçom passa com a bandeja. Ele não decide quem vai comer o quê: **oferece**, e cada um pega. Também não entra na cozinha do vizinho para guardar as sobras. O trabalho dele é deixar a bandeja bem-arrumada: salgadinho identificado, guardanapo por perto. Se ninguém quiser agora, ele não fica ofendido. Agradece e segue.

```animacao
bandeja-da-festa-fl
```

## Mandar

O pacote é o **`share_plus`**. No Sebinho, a pessoa indica um livro a um amigo:

```dart indicar.dart
import 'dart:ui';

import 'package:share_plus/share_plus.dart';

typedef Livro = ({int id, String titulo, String autor});

/// O texto que vai na mensagem. Separado, para poder ser testado.
String indicacao(Livro livro) =>
    '“${livro.titulo}”, de ${livro.autor}, está livre no Sebinho.\n'
    '${Uri.https('sebinho.exemplo.com', '/livros/${livro.id}', {'de': 'indicacao'})}';

Future<bool> indicar(Livro livro, {required Rect origem}) async {
  final resultado = await SharePlus.instance.share(
    ShareParams(
      text: indicacao(livro),
      subject: livro.titulo,
      sharePositionOrigin: origem,
    ),
  );
  return resultado.status == ShareResultStatus.success;
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'indicar.dart';

void main() {
  test('o texto', () => print(indicacao((id: 17, titulo: 'Dom Casmurro', autor: 'Machado de Assis'))));
}
```

```text
“Dom Casmurro”, de Machado de Assis, está livre no Sebinho.
https://sebinho.exemplo.com/livros/17?de=indicacao
```

- **O link é o que importa.** Quem recebe e tem o Sebinho cai direto no livro, por um [App Link](/conceitos/deep-links-no-flutter). Quem não tem vê a página na internet.
- **`subject`** vira o assunto, se a pessoa escolher o e-mail.
- **`sharePositionOrigin`**: no iPad, a folha é um balão que aponta para um botão. Passe o lugar dele.
- **O resultado diz pouco.** `success` significa que ela escolheu um destino, e não que mandou. `dismissed` é ter fechado. Não dê prêmio por compartilhamento com base nisso.

Para saber onde está o botão:

```dart botao_indicar.dart
import 'package:material_ui/material_ui.dart';

import 'indicar.dart';

class BotaoIndicar extends StatelessWidget {
  const BotaoIndicar(this.livro, {super.key});

  final Livro livro;

  @override
  Widget build(BuildContext context) => IconButton(
    tooltip: 'Indicar a um amigo',
    icon: Icon(Icons.adaptive.share),
    onPressed: () {
      final caixa = context.findRenderObject()! as RenderBox;
      indicar(livro, origem: caixa.localToGlobal(Offset.zero) & caixa.size);
    },
  );
}
```

`Icons.adaptive.share` troca o desenho conforme o sistema: são ícones diferentes no Android e no iPhone.

### Arquivos

Passe uma lista de `XFile`, a mesma classe da [câmera](/conceitos/camera-e-galeria-no-flutter). O arquivo pode nascer na hora:

```dart exportar.dart
import 'dart:convert';

import 'package:share_plus/share_plus.dart';

Future<ShareResult> exportarLidos(List<({String titulo, DateTime em})> lidos) {
  final linhas = [
    'titulo,data',
    for (final l in lidos)
      '"${l.titulo.replaceAll('"', '""')}",${l.em.toIso8601String().substring(0, 10)}',
  ];
  return SharePlus.instance.share(
    ShareParams(
      files: [XFile.fromData(utf8.encode(linhas.join('\r\n')), mimeType: 'text/csv')],
      // Sem isto, o arquivo chega com um nome embaralhado.
      fileNameOverrides: ['livros-lidos.csv'],
    ),
  );
}
```

Exportar pela folha dispensa pedir acesso aos arquivos: “Salvar em Arquivos” é um dos destinos.

> Imagem com texto junto nem sempre chega inteira. Alguns aplicativos aceitam só um dos dois. Se o link for indispensável, desenhe-o **na própria imagem**, ou mande só o texto.

## Abrir um aplicativo certo

Às vezes o destino já é conhecido: ligar para a biblioteca, abrir a conversa dela. Aí o pacote é o **`url_launcher`**:

```dart falar.dart
import 'package:url_launcher/url_launcher.dart';

Future<bool> ligar(String numero) => launchUrl(Uri(scheme: 'tel', path: numero));

Future<bool> conversar(String numero, String mensagem) => launchUrl(
  Uri.https('wa.me', '/$numero', {'text': mensagem}),
  mode: LaunchMode.externalApplication,
);
```

Um endereço `https` funciona até quando o aplicativo não está instalado: abre a página. Com esquemas próprios, como `whatsapp://`, é preciso declarar antes o que se pretende consultar: em `queries`, no manifesto do Android, e em `LSApplicationQueriesSchemes`, no iPhone. Sem isso, `canLaunchUrl` responde `false` mesmo com o aplicativo instalado.

## Receber

Um leitor vê a foto de um livro na conversa da família e quer cadastrá-lo. Se o Sebinho estiver na lista, são dois toques. O pacote é o `receive_sharing_intent`.

No **Android**, declare **o que você aceita**, dentro da `activity`:

```xml android/app/src/main/AndroidManifest.xml
<activity
    android:name=".MainActivity"
    android:launchMode="singleTask">
    <intent-filter>
        <action android:name="android.intent.action.SEND" />
        <category android:name="android.intent.category.DEFAULT" />
        <data android:mimeType="image/*" />
    </intent-filter>
    <intent-filter>
        <action android:name="android.intent.action.SEND" />
        <category android:name="android.intent.category.DEFAULT" />
        <data android:mimeType="text/plain" />
    </intent-filter>
</activity>
```

O modelo do Flutter usa `singleTop`. Com `singleTask`, o que chega de fora aproveita a janela aberta, em vez de criar outra por cima do aplicativo de origem.

No **iPhone**, dá mais trabalho. Quem aparece na folha é uma **extensão**: um miniprograma separado, criado no Xcode (File, New, Target, Share Extension), que divide uma pasta com o aplicativo por um **App Group**. A página do pacote traz o passo a passo.

No Dart, há duas portas, e é preciso atender as duas:

```dart chegada.dart
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

sealed class Chegada {
  const Chegada();
}

final class FotoDeLivro extends Chegada {
  const FotoDeLivro(this.caminho);
  final String caminho;
}

final class TextoSolto extends Chegada {
  const TextoSolto(this.texto);
  final String texto;
}

Chegada? entender(List<SharedMediaFile> itens) => switch (itens.firstOrNull) {
  SharedMediaFile(type: SharedMediaType.image, :final path) => FotoDeLivro(path),
  SharedMediaFile(type: SharedMediaType.text || SharedMediaType.url, :final path)
      when path.trim().isNotEmpty =>
    TextoSolto(path.trim()),
  _ => null,
};

Stream<Chegada> chegadas(ReceiveSharingIntent porta) async* {
  // 1. O compartilhamento que abriu o aplicativo.
  if (entender(await porta.getInitialMedia()) case final primeira?) yield primeira;
  await porta.reset();
  // 2. Os que chegam com ele já aberto.
  yield* porta
      .getMediaStream()
      .map(entender)
      .where((c) => c != null)
      .cast<Chegada>();
}
```

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:receive_sharing_intent/receive_sharing_intent.dart';

import 'chegada.dart';

void main() {
  test('entende o que chega', () {
    for (final itens in [
      [SharedMediaFile(path: '/tmp/capa.jpg', type: SharedMediaType.image)],
      [SharedMediaFile(path: '  Dom Casmurro \n', type: SharedMediaType.text)],
      [SharedMediaFile(path: '/tmp/aula.mp4', type: SharedMediaType.video)],
      <SharedMediaFile>[],
    ]) {
      print(switch (entender(itens)) {
        FotoDeLivro(:final caminho) => 'foto em $caminho',
        TextoSolto(:final texto) => 'texto [$texto]',
        null => 'não é para nós',
      });
    }
  });
}
```

```text
foto em /tmp/capa.jpg
texto [Dom Casmurro]
não é para nós
não é para nós
```

- **`reset()`** depois do primeiro. Sem ele, a mesma foto volta a cada abertura.
- **O arquivo é uma cópia temporária.** Se for guardar, [copie para a sua pasta](/conceitos/arquivos-e-pastas-no-flutter).
- **O que chega é de fora.** Confira tamanho e formato antes de usar, e nunca monte um caminho de arquivo com o nome recebido.
- **Não cadastre sozinho.** Abra a tela preenchida, e a pessoa confirma. Ela pode ter tocado no ícone errado.

## Cuidados

- **Aceite só o que sabe tratar.** Um filtro `*/*` põe o Sebinho na lista de quem compartilha uma planilha, e a pessoa toca para nada.
- **Login no meio do caminho.** Se ela não estiver conectada, guarde a chegada, leve ao [login](/conceitos/rotas-protegidas-por-login-no-flutter) e retome depois.
- **Na web e no computador**, a folha pode não existir. O `share_plus` cai para e-mail ou para baixar o arquivo, conforme o caso.

> [!sim] Texto curto com link
>
> Uma frase que faz sentido sozinha e um endereço que abre no lugar certo. Funciona em qualquer aplicativo, inclusive no papel.

> [!nao] Botões de cada rede
>
> Uma fila de ícones de redes sociais na sua tela. Você mantém todos, e ainda falta justamente o que a pessoa usa. A folha do sistema já traz os favoritos dela.

> [!atencao] Conte a chegada, não o envio
>
> O `de=indicacao` no link mostra, no servidor, quantas pessoas vieram de uma indicação. É o número que interessa, e o único que dá para confiar.
