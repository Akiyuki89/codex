> [!definicao]
>
> No pedido comum, o aplicativo pergunta e o servidor responde. Em um **WebSocket**, a conexão **fica aberta**, e qualquer um dos lados manda mensagem quando quiser. Serve para o que muda sem a pessoa tocar em nada: conversa, posição na fila, lance de leilão.

> [!analogia] A babá eletrônica
>
> Para saber se o bebê acordou, você pode ir até o quarto de cinco em cinco minutos. Ou pode deixar a **babá eletrônica ligada**: silêncio, silêncio, choro. Ela só presta se estiver **mesmo** ligada, e o perigo é a pilha acabar sem aviso, porque silêncio de bebê dormindo e silêncio de aparelho morto são iguais. Por isso as boas fazem um bipe de tempos em tempos. E, se ficou desligada meia hora, você vai ao quarto **olhar**.

```animacao
baba-eletronica-fl
```

## A conexão mais curta possível

```bash
flutter pub add web_socket_channel
```

```dart
import 'package:web_socket_channel/web_socket_channel.dart';

Future<void> main() async {
  final canal = WebSocketChannel.connect(
    Uri.parse('wss://api.sebinho.exemplo/avisos'),
  );
  await canal.ready;
  canal.sink.add('acompanhar:7');
  await for (final mensagem in canal.stream) {
    print(mensagem);
  }
}
```

- **`wss://`** é o WebSocket com criptografia, como o `https://`.
- **`ready`** termina quando a conexão abre, ou falha se não abrir.
- **`stream`** traz o que chega: é um [`Stream`](/conceitos/streams-em-dart) comum. **`sink`** é por onde você fala.

Isso basta para uma demonstração. No celular, a pessoa entra no elevador, e o laço acaba para sempre.

## Uma conexão que se levanta

```dart avisos.dart
import 'dart:async';
import 'dart:convert';
import 'dart:math';

import 'package:web_socket_channel/web_socket_channel.dart';

enum Ligacao { conectando, conectada, desligada }

class AvisosAoVivo {
  AvisosAoVivo({
    required this.conectar,
    required this.aoReconectar,
    this.espera = _esperaPadrao,
  });

  final WebSocketChannel Function() conectar;
  final Future<void> Function() aoReconectar;
  final Duration Function(int tentativa) espera;

  final _avisos = StreamController<Map<String, dynamic>>.broadcast();
  final _ligacao = StreamController<Ligacao>.broadcast();
  WebSocketChannel? _canal;
  bool _querLigada = false;
  int _vez = 0;

  Stream<Map<String, dynamic>> get avisos => _avisos.stream;
  Stream<Ligacao> get ligacao => _ligacao.stream;

  Future<void> ligar() async {
    if (_querLigada) return;
    _querLigada = true;
    final minhaVez = ++_vez;
    bool valendo() => _querLigada && minhaVez == _vez;
    var falhas = 0;
    var primeira = true;
    while (valendo()) {
      _ligacao.add(Ligacao.conectando);
      final canal = _canal = conectar();
      try {
        await canal.ready;
        falhas = 0;
        _ligacao.add(Ligacao.conectada);
        if (!primeira) unawaited(aoReconectar());
        primeira = false;
        await for (final texto in canal.stream) {
          _avisos.add(jsonDecode(texto as String) as Map<String, dynamic>);
        }
      } on Exception {
        falhas++;
      }
      if (valendo()) await Future<void>.delayed(espera(falhas));
    }
    if (!_querLigada) _ligacao.add(Ligacao.desligada);
  }

  Future<void> desligar() async {
    _querLigada = false;
    await _canal?.sink.close();
  }

  static Duration _esperaPadrao(int tentativa) {
    final teto = min(1000 * pow(2, tentativa).toInt(), 30000);
    return Duration(milliseconds: teto ~/ 2 + Random().nextInt(teto ~/ 2));
  }
}
```

O laço é a ideia inteira: conecta, escuta até cair, espera, começa outra vez. Repare em quatro pontos:

- O **`await for`** termina quando a conexão fecha. Não é preciso um ouvinte de “caiu”.
- A espera cresce a cada falha e zera quando dá certo, com um [sorteio](/conceitos/erros-novas-tentativas-e-tempo-limite-no-flutter) para os aparelhos não voltarem todos juntos.
- **`minhaVez`** aposenta o laço antigo quando alguém desliga e religa depressa. Sem isso, os dois continuariam, cada um com a sua conexão.
- **`aoReconectar`** é a ida ao quarto: um pedido HTTP comum que busca o estado atual.

Um servidor de teste manda um aviso, derruba a conexão, recusa a seguinte e volta:

```text
conectando
conectada
  posição 3
conectando
conectando
conectada
  buscou o que perdeu
  posição 1
desligada
```

Entre as duas posições, a fila andou de 3 para 1. Quem só escutasse não saberia do 2. Por isso, mande no aviso o **estado** (“posição 1”), e não a diferença (“andou um”).

## O silêncio de aparelho morto

Quando o Wi-Fi some, ninguém manda “tchau”. A conexão parece aberta por **minutos**. A cura é o bipe: perguntar de tempos em tempos e considerar morta se não houver resposta.

Fora da web, a própria biblioteca faz isso, com a versão de `dart:io`:

```dart
import 'package:web_socket_channel/io.dart';
import 'package:web_socket_channel/web_socket_channel.dart';

WebSocketChannel conectar(String acesso) => IOWebSocketChannel.connect(
  Uri.parse('wss://api.sebinho.exemplo/avisos'),
  headers: {'Authorization': 'Bearer $acesso'},
  pingInterval: const Duration(seconds: 20),
  connectTimeout: const Duration(seconds: 10),
);
```

Aqui também entra a **credencial**, no cabeçalho. O navegador não deixa pôr cabeçalhos em um WebSocket: na web, mande a credencial na primeira mensagem ou use um bilhete de uso único. Não a escreva no endereço, porque endereços ficam em registros.

## Dentro do aplicativo

Com o aplicativo fora da frente, o sistema congela o código e corta a rede. Não lute contra isso: **feche ao sair e reabra ao voltar**.

```dart ouvinte.dart
import 'dart:async';

import 'package:flutter/widgets.dart';

import 'avisos.dart';

class LigaDesliga {
  LigaDesliga(AvisosAoVivo avisos) {
    _ciclo = AppLifecycleListener(
      onHide: () => unawaited(avisos.desligar()),
      onShow: () => unawaited(avisos.ligar()),
    );
  }

  late final AppLifecycleListener _ciclo;

  void dispose() => _ciclo.dispose();
}
```

Para avisar quem está com o aplicativo **fechado**, WebSocket não serve. Isso é papel das [notificações push](/conceitos/notificacoes-push-com-firebase-no-flutter).

Na tela, um [`StreamBuilder`](/conceitos/builder-futurebuilder-e-streambuilder-no-flutter) mostra os avisos. Mostre também a ligação: uma faixa discreta “reconectando” explica por que os números pararam.

> [!sim] Uma conexão para o aplicativo todo
>
> Abra uma e separe os assuntos por um campo na mensagem. Uma conexão por tela gasta bateria e faz o servidor segurar várias por pessoa.

> [!nao] WebSocket para o que muda de hora em hora
>
> Manter a linha aberta custa. Para uma lista de novidades, [puxar para atualizar](/conceitos/puxar-para-atualizar-no-flutter) resolve.

> [!atencao] Mensagem enviada não é mensagem recebida
>
> `sink.add` não falha nem avisa: se a conexão morreu, o texto vai para o nada. Para algo que importa, mande um número junto e espere o servidor devolvê-lo. Ou envie por HTTP, que tem resposta, e use o WebSocket só para **ouvir**.
