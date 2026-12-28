> [!definicao]
>
> Uma **notificação** é um recado que o Android mostra **fora** do seu aplicativo: na barra do alto, na tela bloqueada, no relógio. Você escreve o conteúdo, e o sistema desenha. O **canal** é a categoria do recado, com som e insistência próprios, e quem manda nele é a pessoa.

> [!analogia] Os sons da casa
>
> Numa casa há a **campainha**, o **interfone** e a **batida na porta** do quarto. Cada som diz de que se trata antes de você levantar. A campainha merece correr. A batidinha pode esperar. Se o interfone irrita, você baixa **só o volume dele**, e a campainha continua funcionando. Uma casa em que tudo toca a mesma sirene acaba com a sirene desligada.

```animacao
campainha-e-interfone-kt
```

## Criar os canais

```kotlin Canais.kt
import android.content.Context
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationManagerCompat

object Canais {
    const val PASSEIO = "passeio"
    const val NOVIDADES = "novidades"

    fun criar(context: Context) {
        val passeio = NotificationChannelCompat
            .Builder(PASSEIO, NotificationManagerCompat.IMPORTANCE_HIGH)
            .setName("Passeios de hoje")
            .setDescription("Saída, chegada e atraso")
            .build()
        val novidades = NotificationChannelCompat
            .Builder(NOVIDADES, NotificationManagerCompat.IMPORTANCE_LOW)
            .setName("Novidades")
            .build()
        NotificationManagerCompat.from(context)
            .createNotificationChannelsCompat(listOf(passeio, novidades))
    }
}
```

Chame `Canais.criar(this)` ao abrir o aplicativo. Criar de novo um canal que existe não faz nada.

| Importância | O que acontece |
| --- | --- |
| `HIGH` | Som, e um cartão salta por cima da tela |
| `DEFAULT` | Som |
| `LOW` | Aparece, calada |
| `MIN` | Só na lista, sem ícone na barra |

Pense bem antes de publicar: depois de criado, você só pode mudar o **nome** e a **descrição**. O som e a importância passam a ser da pessoa.

## Pedir a permissão

Do Android 13 em diante, um aplicativo recém-instalado começa **mudo**. Declare `android.permission.POST_NOTIFICATIONS` no manifesto e peça na hora em que faz sentido: a pessoa acabou de marcar um passeio, e você pergunta “quer ser avisada quando o Rex sair?”. O pedido é igual ao de [qualquer outra permissão](/conceitos/manifesto-e-permissoes-em-kotlin).

Se ela disser não, o `notify` abaixo não mostra nada, e o aplicativo segue. Ponha a informação também dentro dele.

## Montar e mostrar

```kotlin AvisosDePasseio.kt
import android.Manifest.permission.POST_NOTIFICATIONS
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.annotation.RequiresPermission
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.net.toUri
import br.com.passeador.R

class AvisosDePasseio(private val context: Context) {

    @RequiresPermission(POST_NOTIFICATIONS)
    fun mostrar(passeioId: Int, cao: String, texto: String) {
        val abrir = Intent(Intent.ACTION_VIEW, "passeador://passeio/$passeioId".toUri())
            .setPackage(context.packageName)
        val aoTocar = PendingIntent.getActivity(
            context, passeioId, abrir,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val aviso = NotificationCompat.Builder(context, Canais.PASSEIO)
            .setSmallIcon(R.drawable.pata)
            .setContentTitle(cao)
            .setContentText(texto)
            .setContentIntent(aoTocar)
            .setAutoCancel(true)
            .build()
        NotificationManagerCompat.from(context).notify(passeioId, aviso)
    }
}
```

- **`setSmallIcon`** é obrigatório. O sistema usa só o contorno dele, pintado de uma cor: um ícone colorido vira um quadrado branco.
- O **`PendingIntent`** é uma procuração para o Android abrir a sua tela [em seu nome](/conceitos/intents-em-kotlin).
- **`setAutoCancel(true)`** tira o aviso da lista depois do toque.
- O endereço `passeador://passeio/7` é um [deep link](/conceitos/deep-links-e-app-links-em-kotlin): leva direto ao passeio.

## O número é a identidade

O primeiro argumento do `notify` é o **id**. Repetir o id **troca** o conteúdo. Mostramos três recados, dois deles com o mesmo número:

```kotlin Mostrar.kt
import android.Manifest
import android.app.Application
import android.app.NotificationManager
import androidx.test.core.app.ApplicationProvider
import org.robolectric.Shadows.shadowOf

fun main() {
    val app: Application = ApplicationProvider.getApplicationContext()
    shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
    Canais.criar(app)

    val avisos = AvisosDePasseio(app)
    avisos.mostrar(7, "Rex", "Saiu para o passeio")
    avisos.mostrar(8, "Bia", "Passeio às 15h")
    avisos.mostrar(7, "Rex", "Voltou, 42 minutos")

    app.getSystemService(NotificationManager::class.java).activeNotifications.forEach {
        val extras = it.notification.extras
        println("${it.id}: ${extras.getString("android.title")}, ${extras.getString("android.text")}")
    }
}
```

```text
7: Rex, Voltou, 42 minutos
8: Bia, Passeio às 15h
```

O “Saiu” deu lugar ao “Voltou”, no mesmo cartão. Sem isso, um dia de passeios encheria a barra.

Um cuidado: ao atualizar muitas vezes, use `setOnlyAlertOnce(true)`, para tocar só na primeira.

## Botões

Até três ações cabem no cartão. A do Passeador confirma sem abrir o aplicativo:

```kotlin Confirmar.kt
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

class ConfirmarPasseio : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.getIntExtra("passeio", -1)
        NotificationManagerCompat.from(context).cancel(id)
    }
}

fun NotificationCompat.Builder.comBotaoConfirmar(context: Context, passeioId: Int) = addAction(
    0,
    "Confirmar",
    PendingIntent.getBroadcast(
        context, passeioId,
        Intent(context, ConfirmarPasseio::class.java).putExtra("passeio", passeioId),
        PendingIntent.FLAG_IMMUTABLE,
    ),
)
```

O **`BroadcastReceiver`** é uma classe que o Android acorda para um recado curto. Declare-a no manifesto com `exported="false"`. Ela tem poucos segundos: o trabalho longo vai para o [WorkManager](/conceitos/workmanager-em-kotlin).

Repare no `passeioId` como segundo argumento do `PendingIntent`. Se todos usassem `0`, o Android acharia que são o **mesmo** pedido, e o botão da Bia confirmaria o Rex.

## Texto longo, grupo e aviso ao vivo

| Quero | Uso |
| --- | --- |
| Texto de várias linhas | `setStyle(NotificationCompat.BigTextStyle().bigText(...))` |
| Uma conversa | `NotificationCompat.MessagingStyle` |
| Juntar vários avisos num só | `setGroup(...)` e uma notificação de resumo |
| Acompanhar algo em andamento | *Live update*, a partir do Android 16 |

O **aviso ao vivo** (*live update*) fica em destaque no alto da lista, na tela bloqueada e na barra, com um contador. Serve para o que está acontecendo **agora** e que a pessoa começou: um passeio em curso. Ele pede a permissão `POST_PROMOTED_NOTIFICATIONS` no manifesto, `setOngoing(true)` e `setRequestPromotedOngoing(true)`. Propaganda e conversa não valem.

> [!nao] Notificação de saudade
>
> “Sentimos sua falta!” no canal dos passeios faz a pessoa desligar **os passeios**. Recado de divulgação vai em outro canal, calado, ou em lugar nenhum.

> [!atencao] O título é lido em um segundo
>
> “Você tem uma nova atualização” obriga a abrir para saber. “Rex voltou, 42 minutos” já resolveu. Se a pessoa entendeu sem tocar, a notificação foi boa.
