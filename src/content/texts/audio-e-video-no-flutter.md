> [!definicao]
>
> Para tocar mídia, o Flutter usa **o tocador do próprio celular**, por meio de pacotes: o ExoPlayer no Android e o AVPlayer no iPhone. O **`just_audio`** cuida do som, e o **`video_player`**, do vídeo. Tocar é a parte curta. A longa é **conviver**: com a ligação que chega, com o mapa que fala, com a tela que apaga.

> [!analogia] O rádio do carro
>
> Você ouve uma música no carro. O mapa avisa: “vire à direita”. O rádio **abaixa** sozinho, espera a frase e volta. Se fosse um noticiário, abaixar não serviria: você perderia a notícia. Melhor **pausar**. E, quando entra uma ligação, o rádio **para** e só volta depois. Ninguém mexeu em botão. É que os aparelhos do carro combinaram **de quem é a vez de falar**.

```animacao
radio-do-carro-fl
```

## Um trecho de audiolivro

O Sebinho oferece amostras de audiolivros. O tocador do `just_audio` entrega tudo em [streams](/conceitos/streams-em-dart), e a tela escuta:

```dart amostra.dart
import 'dart:async';

import 'package:just_audio/just_audio.dart';
import 'package:material_ui/material_ui.dart';

class Amostra extends StatefulWidget {
  const Amostra({super.key, required this.endereco});

  final Uri endereco;

  @override
  State<Amostra> createState() => _AmostraState();
}

class _AmostraState extends State<Amostra> {
  final _tocador = AudioPlayer();
  late final Future<Duration?> _carga = _tocador.setAudioSource(
    AudioSource.uri(widget.endereco),
  );

  @override
  void dispose() {
    unawaited(_tocador.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _carga,
    builder: (context, carga) {
      if (carga.hasError) return const Text('A amostra não carregou.');
      return Row(
        children: [
          StreamBuilder(
            stream: _tocador.playerStateStream,
            builder: (context, foto) {
              final estado = foto.data;
              final fim = estado?.processingState == ProcessingState.completed;
              final tocando = (estado?.playing ?? false) && !fim;
              return IconButton(
                tooltip: tocando ? 'Pausar' : 'Tocar',
                icon: Icon(tocando ? Icons.pause : Icons.play_arrow),
                onPressed: () async {
                  if (tocando) return _tocador.pause();
                  if (fim) await _tocador.seek(Duration.zero);
                  // Termina só quando o som para: não espere por ela.
                  unawaited(_tocador.play());
                },
              );
            },
          ),
          Expanded(
            child: StreamBuilder(
              stream: _tocador.positionStream,
              builder: (context, posicao) {
                final total = _tocador.duration ?? Duration.zero;
                final agora = posicao.data ?? Duration.zero;
                return Slider(
                  max: total.inMilliseconds.toDouble(),
                  value: agora.inMilliseconds.clamp(0, total.inMilliseconds).toDouble(),
                  onChanged: (v) => _tocador.seek(Duration(milliseconds: v.round())),
                );
              },
            ),
          ),
        ],
      );
    },
  );
}
```

- **`play()` só completa quando o áudio para.** Um `await` nela trava a função até o fim da faixa.
- **`completed` não desliga `playing`.** Sem a conta do `fim`, o botão continua em “Pausar” com o som acabado.
- **`setSpeed(1.5)`** muda a velocidade sem afinar a voz.

## De quem é a vez

O celular tem **um** alto-falante e vários aplicativos. Cada um declara o tipo do seu som, e o sistema avisa quando a vez muda. O pacote é o **`audio_session`**, do mesmo autor:

```dart vez_de_falar.dart
import 'package:audio_session/audio_session.dart';

/// Uma vez, na abertura. Audiolivro e podcast usam `speech`; música, `music`.
Future<void> declararSom() async {
  final sessao = await AudioSession.instance;
  await sessao.configure(const AudioSessionConfiguration.speech());
}
```

Só com isso, o `just_audio` já faz a parte dele:

| O que acontece | Com `music` | Com `speech` |
| --- | --- | --- |
| O mapa fala por cima | Abaixa e volta | Pausa e volta |
| Entra uma ligação | Pausa e volta no fim | Pausa e volta no fim |
| Outro aplicativo começa a tocar | Pausa | Pausa |
| **O fone é desconectado** | Pausa | Pausa |

O último caso é o que constrange: sem ele, o audiolivro sai pelo alto-falante no meio do ônibus. Se você usar outro pacote de som, trate `sessao.becomingNoisyEventStream` à mão.

## Com a tela apagada

Quem ouve um livro inteiro bloqueia o celular. Para o som seguir, e para aparecerem os botões na tela de bloqueio, no relógio e no fone, entra o **`audio_service`**. O tocador passa a morar em um **`AudioHandler`**, que traduz os dois lados: os botões do sistema viram ordens ao tocador, e o estado do tocador vira o aviso na tela.

```dart leitor_de_audio.dart
import 'package:audio_service/audio_service.dart';
import 'package:just_audio/just_audio.dart';

class LeitorDeAudio extends BaseAudioHandler with SeekHandler {
  LeitorDeAudio() {
    _tocador.playbackEventStream.map(_traduzir).listen(playbackState.add);
  }

  final _tocador = AudioPlayer();

  Future<void> abrir(MediaItem capitulo) async {
    final duracao = await _tocador.setUrl(capitulo.id);
    mediaItem.add(capitulo.copyWith(duration: duracao));
  }

  @override
  Future<void> play() => _tocador.play();

  @override
  Future<void> pause() => _tocador.pause();

  @override
  Future<void> seek(Duration position) => _tocador.seek(position);

  @override
  Future<void> stop() async {
    await _tocador.stop();
    await super.stop();
  }

  PlaybackState _traduzir(PlaybackEvent evento) => PlaybackState(
    controls: [
      MediaControl.rewind,
      if (_tocador.playing) MediaControl.pause else MediaControl.play,
      MediaControl.fastForward,
    ],
    systemActions: const {MediaAction.seek},
    androidCompactActionIndices: const [0, 1, 2],
    processingState: switch (_tocador.processingState) {
      ProcessingState.idle => AudioProcessingState.idle,
      ProcessingState.loading => AudioProcessingState.loading,
      ProcessingState.buffering => AudioProcessingState.buffering,
      ProcessingState.ready => AudioProcessingState.ready,
      ProcessingState.completed => AudioProcessingState.completed,
    },
    playing: _tocador.playing,
    updatePosition: _tocador.position,
    bufferedPosition: _tocador.bufferedPosition,
    speed: _tocador.speed,
  );
}

Future<LeitorDeAudio> ligarLeitor() => AudioService.init(
  builder: LeitorDeAudio.new,
  config: const AudioServiceConfig(
    androidNotificationChannelId: 'br.com.exemplo.sebinho.audio',
    androidNotificationChannelName: 'Audiolivros',
    rewindInterval: Duration(seconds: 15),
    fastForwardInterval: Duration(seconds: 30),
  ),
);
```

E as declarações. No iPhone, uma linha no `Info.plist`:

```xml ios/Runner/Info.plist
<key>UIBackgroundModes</key>
<array>
  <string>audio</string>
</array>
```

No Android, o serviço com o seu **tipo**, exigido do Android 14 em diante:

```xml android/app/src/main/AndroidManifest.xml
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />

<application>
    <activity android:name="com.ryanheise.audioservice.AudioServiceActivity" />
    <service
        android:name="com.ryanheise.audioservice.AudioService"
        android:exported="true"
        android:foregroundServiceType="mediaPlayback">
        <intent-filter>
            <action android:name="android.media.browse.MediaBrowserService" />
        </intent-filter>
    </service>
    <receiver
        android:name="com.ryanheise.audioservice.MediaButtonReceiver"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.MEDIA_BUTTON" />
        </intent-filter>
    </receiver>
</application>
```

Na `activity`, troque **só o nome** da que já existe: os outros atributos ficam.

## Voltar de onde parou

Guarde a posição de tempos em tempos, e não só no fim: o aplicativo pode ser encerrado sem aviso. Ao retomar, quem parou há dias precisa de contexto. A regra é uma função pura:

```dart retomar.dart
import 'package:flutter_test/flutter_test.dart';

/// Volta um pouco, conforme o tempo longe.
Duration retomarEm(Duration parou, {required Duration longe}) {
  final recuo = switch (longe) {
    < const Duration(minutes: 1) => Duration.zero,
    < const Duration(hours: 1) => const Duration(seconds: 5),
    < const Duration(days: 1) => const Duration(seconds: 15),
    _ => const Duration(seconds: 30),
  };
  final alvo = parou - recuo;
  return alvo.isNegative ? Duration.zero : alvo;
}

void main() {
  test('recuo', () {
    const parou = Duration(minutes: 12, seconds: 10);
    for (final longe in const [Duration(seconds: 20), Duration(hours: 3), Duration(days: 4)]) {
      print('longe por $longe: volta em ${retomarEm(parou, longe: longe)}');
    }
  });
}
```

```text
longe por 0:00:20.000000: volta em 0:12:10.000000
longe por 3:00:00.000000: volta em 0:11:55.000000
longe por 96:00:00.000000: volta em 0:11:40.000000
```

## Vídeo

O `video_player` entrega **só a imagem**. Botões, barra e tela cheia são seus, ou de um pacote por cima dele, como o `chewie`.

```dart video_do_acervo.dart
import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:video_player/video_player.dart';

class VideoDoAcervo extends StatefulWidget {
  const VideoDoAcervo({super.key, required this.endereco});

  final Uri endereco;

  @override
  State<VideoDoAcervo> createState() => _VideoDoAcervoState();
}

class _VideoDoAcervoState extends State<VideoDoAcervo> {
  late final _video = VideoPlayerController.networkUrl(widget.endereco);
  late final Future<void> _carga = _video.initialize();

  @override
  void dispose() {
    unawaited(_video.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _carga,
    builder: (context, carga) {
      if (carga.hasError) return const Text('O vídeo não carregou.');
      if (carga.connectionState != ConnectionState.done) {
        return const AspectRatio(
          aspectRatio: 16 / 9,
          child: Center(child: CircularProgressIndicator()),
        );
      }
      return AspectRatio(
        aspectRatio: _video.value.aspectRatio,
        child: Stack(
          alignment: Alignment.bottomCenter,
          children: [
            VideoPlayer(_video),
            VideoProgressIndicator(_video, allowScrubbing: true),
            Center(
              child: ValueListenableBuilder(
                valueListenable: _video,
                builder: (context, v, _) => IconButton.filled(
                  tooltip: v.isPlaying ? 'Pausar' : 'Tocar',
                  icon: Icon(v.isPlaying ? Icons.pause : Icons.play_arrow),
                  onPressed: v.isPlaying ? _video.pause : _video.play,
                ),
              ),
            ),
          ],
        ),
      );
    },
  );
}
```

- **Reserve o espaço** antes de carregar. Aqui, 16 por 9. Sem isso, a tela pula.
- **Vídeo em lista** pede cuidado: cada tocador usa um decodificador do aparelho, e eles são poucos. Crie só o do item visível e solte os outros.
- **Para filmes longos, prefira HLS** (`.m3u8`): o vídeo vem em pedaços, e a qualidade acompanha a internet. Um MP4 único obriga todo mundo à mesma qualidade.

## Cuidados

- **Só `https`.** Endereço `http` é bloqueado nos dois sistemas por padrão.
- **Nunca comece com som sozinho.** Vídeo que toca ao abrir a tela começa mudo.
- **Legenda.** O `video_player` aceita legendas com `closedCaptionFile`. Quem não ouve, e quem está sem fone, depende dela.

> [!sim] Declarar o tipo do som
>
> Uma linha com `speech` ou `music` na abertura, e o aplicativo pausa na ligação, cede ao mapa e cala quando o fone sai.

> [!nao] Tocador sem dispose
>
> A pessoa volta para a lista e a voz continua, sem tela e sem botão para parar.

> [!atencao] O emulador ouve diferente
>
> Interrupção, fone e tela de bloqueio só se conferem em aparelho. Faça o teste do ônibus: toque, bloqueie a tela, receba uma ligação e puxe o fone.
