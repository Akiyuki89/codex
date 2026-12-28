> [!definicao]
>
> O **AlarmManager** é o serviço do Android que guarda um pedido e o entrega numa hora marcada, mesmo com o seu aplicativo fechado. O alarme **aproximado** toca numa faixa de tempo. O **exato** toca no minuto.

> [!analogia] O galo e o despertador
>
> No sítio, o **galo** canta lá pelas cinco e pouco. Para quem vai cuidar da horta, está ótimo, e o galo não gasta pilha. No dia do **ônibus das seis**, você arma o **despertador**. Se cada pessoa da casa armar um para cada tarefa do dia, ninguém descansa mais: a casa inteira acorda a cada dez minutos.

```animacao
galo-e-despertador-kt
```

## Qual usar

| Preciso de | Use |
| --- | --- |
| Uma conta de tempo com a tela aberta | `delay`, numa [coroutine](/conceitos/funcoes-suspend-em-kotlin) |
| Enviar algo quando houver rede | [WorkManager](/conceitos/workmanager-em-kotlin) |
| Lembrar “daqui a pouco tem passeio” | Alarme **aproximado** |
| Tocar às 14h00 em ponto | Alarme **exato** |

O aproximado existe por causa da bateria. Se dez aplicativos pedem “por volta das três”, o Android acorda o aparelho **uma vez** e atende os dez.

## Marcar

```kotlin Lembretes.kt
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import java.time.Duration
import java.time.Instant

class Lembretes(private val context: Context) {
    private val alarmes = context.getSystemService(AlarmManager::class.java)

    fun porVoltaDe(passeioId: Int, quando: Instant) = alarmes.setWindow(
        AlarmManager.RTC_WAKEUP,
        quando.toEpochMilli(),
        Duration.ofMinutes(10).toMillis(),
        toque(passeioId),
    )

    fun emPonto(passeioId: Int, quando: Instant): Boolean {
        val pode = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarmes.canScheduleExactAlarms()
        if (pode) {
            alarmes.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, quando.toEpochMilli(), toque(passeioId))
        } else {
            porVoltaDe(passeioId, quando)
        }
        return pode
    }

    fun cancelar(passeioId: Int) = alarmes.cancel(toque(passeioId))

    private fun toque(passeioId: Int) = PendingIntent.getBroadcast(
        context, passeioId,
        Intent(context, HoraDoPasseio::class.java).putExtra("passeio", passeioId),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
}

class HoraDoPasseio : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        Log.d("Passeador", "hora do passeio ${intent.getIntExtra("passeio", -1)}")
    }
}
```

- **`setWindow`** toca dentro de uma faixa. Dez minutos é a menor aceita, na prática, do Android 12 em diante.
- **`RTC_WAKEUP`** quer dizer “hora do relógio, e pode acordar o aparelho”.
- **`passeioId`** no `PendingIntent` separa um alarme do outro. Com o mesmo número, o novo **substitui** o antigo, o que é ótimo para remarcar.
- O `onReceive` tem poucos segundos. Mostre a [notificação](/conceitos/notificacoes-em-kotlin) e saia.

```kotlin Marcar.kt
import android.app.AlarmManager
import android.app.Application
import androidx.test.core.app.ApplicationProvider
import java.time.Instant
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadows.ShadowAlarmManager

fun main() {
    val app: Application = ApplicationProvider.getApplicationContext()
    val lembretes = Lembretes(app)
    val sombra = shadowOf(app.getSystemService(AlarmManager::class.java))
    val tarde = Instant.parse("2027-01-11T17:00:00Z")

    ShadowAlarmManager.setCanScheduleExactAlarms(false)
    println("sem permissão, em ponto? ${lembretes.emPonto(7, tarde)}")
    ShadowAlarmManager.setCanScheduleExactAlarms(true)
    println("com permissão, em ponto? ${lembretes.emPonto(8, tarde)}")
    lembretes.porVoltaDe(7, tarde.plusSeconds(3600))
    println("alarmes marcados: ${sombra.scheduledAlarms.size}")
    lembretes.cancelar(8)
    println("depois de cancelar o 8: ${sombra.scheduledAlarms.size}")
}
```

```text
sem permissão, em ponto? false
com permissão, em ponto? true
alarmes marcados: 2
depois de cancelar o 8: 1
```

Marcamos três vezes e ficaram dois alarmes: o 7 foi remarcado, e não duplicado. Sem permissão, o código não quebrou. Caiu no aproximado.

## A permissão do exato

| Permissão | Quem dá | Para quem |
| --- | --- | --- |
| `SCHEDULE_EXACT_ALARM` | A **pessoa**, numa tela das configurações | Quem tem um recurso que pede hora certa |
| `USE_EXACT_ALARM` | O Android, na instalação | Só despertador e agenda. A Play confere |

Do Android 14 em diante, a primeira vem **desligada** em instalações novas. Leve a pessoa à tela certa com o Intent `Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM`, explicando o motivo antes.

E ela pode tirar depois. Quando tira, o aplicativo é encerrado, e **todos** os alarmes exatos somem.

## Reiniciou, sumiu

Os alarmes vivem na memória do sistema. Desligou o aparelho, acabaram. Quem quer mantê-los escuta o fim da inicialização:

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <application>
        <receiver android:name=".HoraDoPasseio" android:exported="false" />
        <receiver android:name=".AoReiniciar" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.TIMEZONE_CHANGED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>
```

O `AoReiniciar` lê os passeios do [banco](/conceitos/room) e marca tudo de novo. A lista de verdade é a do banco. O alarme é só o sino.

## Todo dia às 7h não é “daqui a 24 horas”

Somar 24 horas funciona quase sempre. Falha no dia em que o país muda o relógio, e falha para quem viaja. Calcule pelo **calendário**, com o fuso:

```kotlin ProximoToque.kt
import java.time.*

fun proximoToque(agora: Instant, hora: LocalTime, fuso: ZoneId): Instant {
    val hoje = agora.atZone(fuso)
    val alvo = hoje.toLocalDate().atTime(hora).atZone(fuso)
    val certo = if (alvo.isAfter(hoje)) alvo else hoje.toLocalDate().plusDays(1).atTime(hora).atZone(fuso)
    return certo.toInstant()
}

fun main() {
    val lisboa = ZoneId.of("Europe/Lisbon")
    val sabado = ZonedDateTime.of(2027, 3, 27, 7, 0, 0, 0, lisboa).toInstant()

    println("somando 24 horas: ${sabado.plusSeconds(24 * 3600).atZone(lisboa).toLocalTime()}")
    println("pelo calendário:  ${proximoToque(sabado, LocalTime.of(7, 0), lisboa).atZone(lisboa).toLocalTime()}")
}
```

```text
somando 24 horas: 08:00
pelo calendário:  07:00
```

Em Portugal, o relógio adianta uma hora na madrugada de 28 de março de 2027. Quem somou 24 horas acordou às oito.

> [!nao] Alarme exato para sincronizar
>
> Buscar dados do servidor às 3h em ponto, em cem mil aparelhos, derruba a bateria deles **e** o seu servidor. Sincronizar é do WorkManager, que espalha os horários sozinho.

> [!atencao] O fabricante pode atrapalhar
>
> Alguns aparelhos têm um economizador próprio, mais agressivo que o do Android, que segura alarmes de aplicativos pouco usados. Para o que não pode falhar, mande também um [push](/conceitos/notificacoes-push-com-firebase-em-kotlin) do servidor e mostre o horário com destaque na tela.
