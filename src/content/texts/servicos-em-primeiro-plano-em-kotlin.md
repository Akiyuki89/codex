> [!definicao]
>
> Um **serviço** é uma parte do aplicativo que trabalha sem tela. Um **serviço em primeiro plano** (*foreground service*) é o que a pessoa **sabe** que está rodando, porque há uma [notificação](/conceitos/notificacoes-em-kotlin) à vista. Em troca dessa transparência, o Android o deixa continuar com a tela apagada.

> [!analogia] Obra na rua
>
> Quem abre um buraco na calçada põe **cone e placa**: “obra em andamento, prefeitura, até as 17h”. Todo mundo vê, sabe quem é e a quem reclamar. Sem placa, o fiscal **manda parar**. Acabou o serviço? Recolhem-se os cones na hora. Placa esquecida numa rua sem obra irrita todo mundo.

```animacao
obra-com-placa-kt
```

## Precisa ser um serviço?

| Situação | Use |
| --- | --- |
| Carregar dados para a tela que está aberta | Uma [coroutine no ViewModel](/conceitos/viewmodel-em-kotlin) |
| Enviar algo, quando houver rede | [WorkManager](/conceitos/workmanager-em-kotlin) |
| Tocar música | A [MediaSessionService](/conceitos/audio-e-video-com-media3-em-kotlin), que já é um |
| Seguir a rota de um passeio com o celular no bolso | **Serviço em primeiro plano** |

## Declarar

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />

    <application>
        <service
            android:name=".PasseioService"
            android:exported="false"
            android:foregroundServiceType="location" />
    </application>
</manifest>
```

Do Android 14 em diante, o **tipo** é obrigatório, e cada tipo tem a sua permissão. Alguns:

| Tipo | Para | Pede também |
| --- | --- | --- |
| `location` | Rota, navegação | Localização concedida pela pessoa |
| `mediaPlayback` | Áudio e vídeo | Nada |
| `camera`, `microphone` | Chamada de vídeo | Câmera ou microfone concedidos |
| `connectedDevice` | Falar com uma coleira Bluetooth | Uma permissão de Bluetooth, por exemplo |
| `dataSync` | Enviar e baixar | Nada, mas com limite de **6 horas** por dia |

Na Play Console, você ainda explica à loja por que precisa de cada tipo.

## O serviço

```kotlin PasseioService.kt
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.IBinder
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import br.com.passeador.R
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.emptyFlow

object Rota { var metros: Flow<Int> = emptyFlow() }

class PasseioService : Service() {
    private val escopo = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var trabalho: Job? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == PARAR) {
            stopSelf()
            return START_NOT_STICKY
        }
        ServiceCompat.startForeground(
            this, AVISO, aviso("Procurando o sinal..."), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION,
        )
        if (trabalho == null) {
            trabalho = escopo.launch {
                Rota.metros.collect { atualizar("$it metros até agora") }
            }
        }
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        escopo.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun atualizar(texto: String) =
        getSystemService(NotificationManager::class.java).notify(AVISO, aviso(texto))

    private fun aviso(texto: String) = NotificationCompat.Builder(this, CANAL)
        .setSmallIcon(R.drawable.pata)
        .setContentTitle("Passeio em andamento")
        .setContentText(texto)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .addAction(0, "Terminar", PendingIntent.getService(this, 0, pedido(this, PARAR), PendingIntent.FLAG_IMMUTABLE))
        .build()

    companion object {
        private const val CANAL = "passeio-em-andamento"
        private const val AVISO = 1
        private const val PARAR = "parar"

        private fun pedido(context: Context, acao: String? = null) =
            Intent(context, PasseioService::class.java).setAction(acao)

        fun comecar(context: Context) {
            NotificationManagerCompat.from(context).createNotificationChannel(
                NotificationChannelCompat.Builder(CANAL, NotificationManagerCompat.IMPORTANCE_LOW)
                    .setName("Passeio em andamento").build(),
            )
            ContextCompat.startForegroundService(context, pedido(context))
        }

        fun terminar(context: Context) = context.stopService(pedido(context))
    }
}
```

A ordem das coisas:

1. A tela chama `PasseioService.comecar(this)`, com a permissão de localização já dada.
2. O Android cria o serviço e chama **`onStartCommand`**.
3. O serviço chama **`startForeground`** logo no começo. Demorou alguns segundos? O sistema derruba o aplicativo.
4. Uma [coroutine](/conceitos/coroutinescope-e-contexto-em-kotlin) soma a rota e atualiza o aviso. No aplicativo, ela vem do [Localizador](/conceitos/localizacao-e-mapas-em-kotlin).
5. `stopSelf` ou `stopService` encerra, e o **`onDestroy`** cancela tudo.

`START_NOT_STICKY` pede para o sistema **não** recriar o serviço sozinho, se precisar matá-lo. Recriado sem ninguém ter pedido, ele não poderia usar a localização.

## Do começo ao fim

```kotlin Passeio.kt
import android.app.Notification
import android.app.NotificationManager
import android.content.Intent
import androidx.test.core.app.ApplicationProvider
import android.app.Application
import kotlinx.coroutines.flow.MutableStateFlow
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf

fun main() {
    val app: Application = ApplicationProvider.getApplicationContext()
    val metros = MutableStateFlow(0)
    Rota.metros = metros
    fun aviso() = app.getSystemService(NotificationManager::class.java).activeNotifications
        .firstOrNull()?.notification?.extras?.getString(Notification.EXTRA_TEXT) ?: "nenhum"

    PasseioService.comecar(app)
    val servico = Robolectric.buildService(PasseioService::class.java, shadowOf(app).nextStartedService)
        .create().startCommand(0, 1)
    println("aviso: ${aviso()}")
    metros.value = 850
    println("aviso: ${aviso()}")

    servico.destroy()
    metros.value = 900
    println("depois do fim, ouvintes da rota: ${metros.subscriptionCount.value}")
}
```

```text
aviso: 0 metros até agora
aviso: 850 metros até agora
depois do fim, ouvintes da rota: 0
```

Encerrado o serviço, ninguém mais escuta a rota. É isso que desliga o GPS.

## Quando o Android diz não

| Exceção | Por quê |
| --- | --- |
| `ForegroundServiceStartNotAllowedException` | O aplicativo estava em segundo plano ao tentar começar |
| `SecurityException` | Falta a permissão do tipo, ou a pessoa não deu a localização |
| `MissingForegroundServiceTypeException` | O tipo não está no manifesto |

Do Android 12 em diante, só se começa um desses com o aplicativo **visível**, com exceções: a pessoa tocou numa notificação ou num widget, chegou um push de prioridade alta, disparou um alarme exato. Para localização, câmera e microfone é ainda mais rígido, porque essas permissões valem **enquanto em uso**.

E a pessoa pode encerrar o seu serviço pela barra de notificações, quando quiser. Guarde a rota no [banco](/conceitos/room) a cada ponto, e não só no fim.

> [!nao] Serviço para o aplicativo “não morrer”
>
> Um aviso fixo de “Passeador está ativo”, sem nada acontecendo, gasta bateria, irrita e é recusado na loja. Se nada está em andamento para a pessoa, não há obra, e a placa tem de sair.

> [!atencao] O limite de 6 horas do dataSync
>
> Desde o Android 15, um serviço `dataSync` tem 6 horas por dia em segundo plano. Depois, o sistema chama `onTimeout`, e você tem poucos segundos para parar. Para enviar arquivos, prefira o WorkManager: ele espera a rede, sobrevive a reinício e não precisa de placa.
