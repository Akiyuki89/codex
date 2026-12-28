> [!definicao]
>
> **Notificação push** é um aviso que sai do **seu servidor** e aparece no celular mesmo com o aplicativo fechado. O **Firebase Cloud Messaging**, ou **FCM**, é o serviço gratuito do Google que faz a entrega no Android, no iPhone e na web. No Flutter, o pacote é o **`firebase_messaging`**.

> [!analogia] O recado com o porteiro
>
> Quem quer falar com você não precisa esperar no seu sofá. Deixa um **recado com o porteiro**, que conhece todos os apartamentos. Se você está em casa, ele interfona. Se está dormindo, coloca o bilhete por baixo da porta. Se você se mudou, avisa a quem mandou que ali não mora mais ninguém. O porteiro só precisa saber **o número do seu apartamento**, e é você quem informa quando muda.

```animacao
recado-com-o-porteiro-fl
```

## Os quatro participantes

**Do sebo ao bolso**

```fluxo
O aplicativo se registra no FCM e recebe um endereço
O aplicativo manda esse endereço ao servidor do Sebinho
O livro chega, e o servidor escreve ao FCM
O FCM entrega ao celular, que mostra o aviso
```

Manter uma conexão própria aberta o dia inteiro, como um [WebSocket](/conceitos/websocket-no-flutter), gastaria bateria, e o sistema a derrubaria. O push usa **uma conexão só**, do próprio sistema, dividida por todos os aplicativos.

## Preparar

Com o [Firebase já ligado](/conceitos/firebase-no-flutter):

```bash
flutter pub add firebase_messaging
flutterfire configure
```

No **iPhone** há trabalho a mais. É preciso ter uma conta de desenvolvedor da Apple, criar uma chave do serviço de push dela (o arquivo `.p8`) e enviá-la ao painel do Firebase. No Xcode, ligue as capacidades **Push Notifications** e **Background Modes**, com _Background fetch_ e _Remote notifications_.

## O endereço mudou de nome

Quase todo tutorial ensina `getToken()`. No `firebase_messaging` 17 ele está **obsoleto**, junto com `onTokenRefresh`. O endereço passou a ser o **FID**, o identificador da instalação do Firebase. Por enquanto, é preciso ligar o novo modo em cada plataforma:

```xml android/app/src/main/AndroidManifest.xml
<application>
  <meta-data
      android:name="firebase_messaging_installation_id_enabled"
      android:value="true" />
</application>
```

```xml ios/Runner/Info.plist
<key>FirebaseMessagingInstallationIdEnabled</key>
<true/>
```

Escolha um dos dois modos e fique nele: misturar as chamadas antigas com as novas dá resultado errado.

```dart registro_de_push.dart
import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';

class RegistroDePush {
  RegistroDePush(this._mensagens, this._mandarAoServidor);

  final FirebaseMessaging _mensagens;
  final Future<void> Function(String fid) _mandarAoServidor;
  StreamSubscription<String>? _escuta;

  /// Chame só depois de a pessoa dizer que quer avisos.
  Future<bool> ligar() async {
    final resposta = await _mensagens.requestPermission();
    final pode = switch (resposta.authorizationStatus) {
      AuthorizationStatus.authorized || AuthorizationStatus.provisional => true,
      _ => false,
    };
    if (!pode) return false;

    // Primeiro escuta, depois registra: na outra ordem, o aviso se perde.
    _escuta ??= _mensagens.onRegistered.listen(_mandarAoServidor);
    await _mensagens.register();
    return true;
  }

  Future<void> desligar() async {
    await _escuta?.cancel();
    _escuta = null;
    await _mensagens.unregister();
  }
}
```

- **A permissão é da pessoa.** No iPhone, na web e no Android 13 ou mais novo, sem o “sim” dela nada aparece. Peça depois de um gesto que faça sentido, como tocar em “Avise-me quando chegar”. No Android, a resposta `denied` também aparece quando **ainda não se perguntou**.
- **O endereço muda** ao reinstalar ou limpar os dados. Por isso ele é escutado, e não lido uma vez.
- **Guarde a data** junto do FID no servidor e renove-a de tempos em tempos. O Firebase trata como parada a instalação sem contato por um mês e, no Android, a encerra com 270 dias.
- **Ao sair da conta, desligue.** Senão, os avisos da Helena chegam a quem usar o aparelho depois.

## O que o servidor manda

```json
{
  "message": {
    "fid": "endereço-da-instalação",
    "notification": {
      "title": "Seu livro chegou",
      "body": "Dom Casmurro espera por você até sexta."
    },
    "data": { "tipo": "reserva", "id": "31" }
  }
}
```

Há duas partes, e a diferença explica quase toda dúvida:

- **`notification`** é o aviso pronto. Com o aplicativo no fundo ou fechado, **o sistema** o mostra, sem acordar o seu código.
- **`data`** é para o seu código. São pares de texto: até o número vai entre aspas.

O tamanho máximo é de 4.096 bytes. Mande o suficiente para saber **o que buscar**, e não o conteúdo inteiro. E não ponha nada íntimo no texto: ele aparece na tela bloqueada.

## Os três momentos da chegada

| Aplicativo | Quem mostra | Quem avisa o toque |
| --- | --- | --- |
| Aberto na frente | Ninguém: chega em `onMessage` | Você |
| No fundo | O sistema | `onMessageOpenedApp` |
| Fechado | O sistema | `getInitialMessage()` |

A primeira linha é a queixa mais comum: “a notificação não aparece com o aplicativo aberto”. É o comportamento esperado. O costume é mostrar uma faixa discreta dentro da tela, ou criar uma [notificação local](/conceitos/notificacoes-no-flutter).

## Do toque à tela certa

O `data` vem de fora, e texto de fora se confere. A decisão fica em uma função pura, que não conhece o Firebase:

```dart rota_da_mensagem.dart
String rotaDaMensagem(Map<String, dynamic> dados) {
  final id = int.tryParse('${dados['id']}');
  return switch (dados['tipo']) {
    'reserva' when id != null => '/reservas/$id',
    'livro' when id != null => '/livros/$id',
    'multa' => '/multas',
    _ => '/',
  };
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'rota_da_mensagem.dart';

void main() {
  test('cada mensagem leva a uma tela que existe', () {
    final casos = [
      {'tipo': 'reserva', 'id': '31'},
      {'tipo': 'multa'},
      {'tipo': 'reserva', 'id': '../apagar'},
      {'tipo': 'algo-de-2028', 'id': '1'},
      <String, String>{},
    ];
    for (final dados in casos) {
      print('$dados  ->  ${rotaDaMensagem(dados)}');
    }
    expect(rotaDaMensagem({'tipo': 'reserva', 'id': '31'}), '/reservas/31');
    expect(rotaDaMensagem({'tipo': 'reserva', 'id': '../apagar'}), '/');
  });
}
```

```text
{tipo: reserva, id: 31}  ->  /reservas/31
{tipo: multa}  ->  /multas
{tipo: reserva, id: ../apagar}  ->  /
{tipo: algo-de-2028, id: 1}  ->  /
{}  ->  /
```

O tipo desconhecido vai para o início. Isso importa: o servidor muda hoje, e há celulares com a versão do ano passado.

Agora, a ligação com os três momentos:

```dart ouvinte_de_push.dart
import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';

import 'rota_da_mensagem.dart';

class OuvinteDePush {
  OuvinteDePush(this._mensagens, {required this.abrir, required this.mostrarFaixa});

  final FirebaseMessaging _mensagens;
  final void Function(String rota) abrir;
  final void Function(String titulo, String rota) mostrarFaixa;
  final _escutas = <StreamSubscription<RemoteMessage>>[];

  Future<void> comecar() async {
    _escutas
      ..add(
        FirebaseMessaging.onMessage.listen((m) {
          final titulo = m.notification?.title;
          if (titulo != null) mostrarFaixa(titulo, rotaDaMensagem(m.data));
        }),
      )
      ..add(
        FirebaseMessaging.onMessageOpenedApp.listen(
          (m) => abrir(rotaDaMensagem(m.data)),
        ),
      );
    final primeira = await _mensagens.getInitialMessage();
    if (primeira != null) abrir(rotaDaMensagem(primeira.data));
  }

  Future<void> parar() async {
    for (final e in _escutas) {
      await e.cancel();
    }
  }
}
```

Chame `comecar()` depois que o [roteador](/conceitos/go-router-no-flutter) existir. O `abrir` costuma ser o `go` dele.

## Código com o aplicativo fechado

Uma mensagem só com `data` pode acordar o seu código no fundo, por exemplo para atualizar o banco local. A função precisa ficar **fora de qualquer classe** e levar uma marca:

```dart no_fundo.dart
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

@pragma('vm:entry-point')
Future<void> aoChegarNoFundo(RemoteMessage mensagem) async {
  await Firebase.initializeApp();
  // Trabalho curto: gravar no banco local, e sair.
}

void prepararFundo() {
  FirebaseMessaging.onBackgroundMessage(aoChegarNoFundo);
}
```

O `@pragma` impede o compilador de jogar a função fora por parecer sem uso. No Android ela roda em **outro [isolate](/conceitos/isolates-em-dart)**: não enxerga as variáveis, nem os providers, nem a tela do aplicativo aberto. E o tempo é curto, cerca de 30 segundos.

## O que o push não promete

O FCM faz o possível, sem garantia. A mensagem pode chegar tarde, e pode não chegar. No iPhone, se a pessoa **arrasta o aplicativo para fora**, as mensagens de fundo param até ela abrir de novo. No Android, o mesmo vale para o “forçar parada” dos ajustes.

Por isso o push é o **aviso**, e não a informação. A reserva existe no servidor. Ao abrir, o aplicativo busca a lista, tenha ou não recebido o recado.

> [!sim] Mande pouco, e deixe escolher
>
> Separe os avisos por assunto (reserva, multa, novidade) e dê uma chave para cada um. Quem recebe demais desliga tudo.

> [!nao] Pedir permissão na primeira abertura
>
> A pessoa ainda não sabe para que serve, e nega. No iPhone, depois do “não”, a pergunta não volta: só pelos ajustes.

> [!atencao] Endereço morto se apaga
>
> Quando o FCM responde que o registro não existe mais (`UNREGISTERED`, erro 404), apague aquele FID do servidor. Insistir só enche a lista de instalações que já se foram.
