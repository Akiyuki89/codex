> [!definicao]
>
> O **Media3** é o conjunto de bibliotecas do Android para áudio e vídeo. O **`ExoPlayer`** é o tocador: abre o arquivo ou a transmissão, decodifica e toca. A **`MediaSession`** conta ao sistema o que está tocando e recebe os comandos de fora, como o botão do fone.

> [!analogia] O projecionista
>
> No cinema, o **projecionista** fica na cabine, com o rolo, e cuida de tudo: começar, pausar, trocar de filme. A **tela** é só um pano branco. Se apagarem a luz do saguão, o filme continua. O gerente pede uma pausa pelo **interfone**, sem subir à cabine. E há **um** projecionista por sala: contratar um para cada poltrona seria uma confusão cara.

```animacao
projecionista-na-cabine-kt
```

## Tocar um vídeo na tela

O passeador grava um vídeo curto do Rex correndo, e o tutor assiste. As bibliotecas são `media3-exoplayer` e `media3-ui-compose-material3`, as duas na **mesma** versão, 1.11.2.

```kotlin VideoDoPasseio.kt
import androidx.annotation.OptIn
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.LifecycleStartEffect
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.compose.material3.Player

@OptIn(UnstableApi::class)
@Composable
fun VideoDoPasseio(endereco: String) {
    val contexto = LocalContext.current
    var player by remember { mutableStateOf<ExoPlayer?>(null) }

    LifecycleStartEffect(endereco) {
        val novo = ExoPlayer.Builder(contexto).build().apply {
            setMediaItem(MediaItem.fromUri(endereco))
            prepare()
        }
        player = novo
        onStopOrDispose {
            novo.release()
            player = null
        }
    }

    player?.let { Player(it, Modifier.fillMaxWidth().aspectRatio(16f / 9f)) }
}
```

- **`MediaItem`** é o rolo do filme: de onde vem.
- **`prepare()`** começa a carregar. Só depois disso faz sentido tocar.
- **`release()`** devolve o decodificador ao aparelho. São poucos por celular. Quem não solta impede até **outros** aplicativos de tocar.
- `LifecycleStartEffect` cria quando a tela aparece e solta quando some.
- As peças de Compose do Media3 ainda são marcadas como `UnstableApi`: podem mudar de uma versão para outra, e por isso o `@OptIn`.

Aqui, sair da tela e voltar recomeça o vídeo. Para continuar de onde parou, guarde `currentPosition` antes do `release`.

## Os estados do player

O tocador passa por fases, e avisa de cada uma a quem escuta:

| Estado | Quer dizer |
| --- | --- |
| `STATE_IDLE` | Parado, sem nada preparado |
| `STATE_BUFFERING` | Carregando |
| `STATE_READY` | Pronto para tocar |
| `STATE_ENDED` | Chegou ao fim |

```kotlin Ouvinte.kt
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player

class Relator(private val dizer: (String) -> Unit) : Player.Listener {
    override fun onPlaybackStateChanged(estado: Int) = dizer(
        when (estado) {
            Player.STATE_BUFFERING -> "carregando"
            Player.STATE_READY -> "pronto"
            Player.STATE_ENDED -> "acabou"
            else -> "parado"
        },
    )
    override fun onMediaItemTransition(item: MediaItem?, motivo: Int) {
        dizer("faixa: ${item?.mediaMetadata?.title}")
    }
    override fun onPlayerError(erro: PlaybackException) = dizer("erro: ${erro.errorCodeName}")
}
```


Num teste no computador, com o player de teste do Media3, pusemos na fila dois recados de voz do passeador. Depois, um arquivo que não existe mais:

```text
faixa: Recado de segunda
carregando
pronto
faixa: Recado de terça
acabou
---
faixa: Recado apagado
carregando
erro: ERROR_CODE_IO_FILE_NOT_FOUND
parado
```

Repare que a fila anda sozinha, sem voltar a “carregando” entre uma faixa e outra: o player prepara a próxima antes de a atual acabar. E o erro vem com nome. Mostre algo que ajude, como “o recado foi apagado”.

## Com a tela apagada

Áudio longo precisa seguir com o celular no bolso. O player sai da tela e vai morar num [serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin), que o Media3 já traz pronto:

```kotlin RecadosService.kt
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

class RecadosService : MediaSessionService() {
    private var sessao: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val fala = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_SPEECH)
            .build()
        val player = ExoPlayer.Builder(this)
            .setAudioAttributes(fala, true)
            .setHandleAudioBecomingNoisy(true)
            .build()
        sessao = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(quem: MediaSession.ControllerInfo): MediaSession? = sessao

    override fun onDestroy() {
        sessao?.run {
            player.release()
            release()
        }
        sessao = null
        super.onDestroy()
    }
}
```

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />

    <application>
        <service
            android:name=".RecadosService"
            android:exported="true"
            android:foregroundServiceType="mediaPlayback">
            <intent-filter>
                <action android:name="androidx.media3.session.MediaSessionService" />
            </intent-filter>
        </service>
    </application>
</manifest>
```

A notificação com título e botões aparece **sozinha**, tirada do `mediaMetadata`. O mesmo vale para a tela bloqueada, o fone e o relógio.

- O `true` de `setAudioAttributes` cuida do **foco de áudio**: se entra uma ligação, o recado pausa.
- `setHandleAudioBecomingNoisy` pausa quando o fone é arrancado, para o recado não sair no alto-falante do ônibus.

A tela conversa com o serviço por um **`MediaController`**, o interfone da cabine. Ele tem os mesmos comandos do player, e o composable `Player` o aceita no lugar.

## Formatos

Um MP4 num endereço comum começa rápido e tem **uma** qualidade. Para vídeos longos, use transmissão adaptativa (**HLS** ou **DASH**), em que o servidor guarda várias qualidades, e o player troca conforme a rede. Cada uma pede o seu módulo: `media3-exoplayer-hls` ou `media3-exoplayer-dash`.

> [!nao] Um player por item da lista
>
> Uma `LazyColumn` com vinte vídeos e vinte `ExoPlayer` trava: o aparelho não tem vinte decodificadores. Mostre a imagem de capa em todos e use **um** player, no item que está em foco.

> [!atencao] Android 17 e o som escondido
>
> Com o Android 17, tocar som em segundo plano sem um serviço adequado **falha calado**: nada toca, e nenhum erro aparece. Se o seu áudio parou depois de atualizar, a causa provável é um player fora do `MediaSessionService`.
