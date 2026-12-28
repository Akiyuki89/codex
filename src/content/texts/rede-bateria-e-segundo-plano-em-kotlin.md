> [!definicao]
>
> Bateria não se gasta por função chamada. Gasta-se por **acordar** partes do aparelho: a tela, o rádio, o GPS, o processador. Cada uma demora a dormir de novo. Por isso, a regra do **segundo plano** é juntar o trabalho e fazê-lo de uma vez, na hora em que o aparelho **já** está acordado.

> [!analogia] Juntar a roupa numa lavagem só
>
> Lavar **uma** meia por vez usa a máquina inteira: enche, bate, enxágua, centrifuga. Vinte meias, vinte ciclos. Quem junta a semana faz **um** ciclo, com a mesma água de uma meia só. E, se der para esperar a hora em que a máquina já ia ligar, melhor ainda. Só o uniforme do jogo de **hoje** não pode esperar.

```animacao
lavagem-so-kt
```

## O rádio que não desliga

O **rádio** é a peça que fala com a antena da operadora. Ele não liga e desliga num estalo. Depois do último dado, fica um tempo em alerta, caso venha mais.

A documentação do Android dá um exemplo típico de 3G: **5 segundos** em força total e mais **12** em força média, depois de cada transferência. No 4G e no 5G os tempos são outros, mas a lógica é a mesma. Com esses números, comparamos dois jeitos de mandar a posição do cão:

```kotlin Radio.kt
data class Envio(val comeca: Int, val dura: Int)

const val CAUDA = 5 + 12

fun segundosLigado(envios: List<Envio>): Int {
    var total = 0
    var desligaEm = 0
    for (e in envios) {
        val fim = e.comeca + e.dura + CAUDA
        total += fim - maxOf(e.comeca, desligaEm)
        desligaEm = fim
    }
    return total
}

fun main() {
    val aosPoucos = List(3) { Envio(comeca = it * 20, dura = 1) }
    val juntos = listOf(Envio(comeca = 0, dura = 3))
    println("3 envios de 1 s: ${segundosLigado(aosPoucos)} s de rádio por minuto")
    println("1 envio de 3 s:  ${segundosLigado(juntos)} s de rádio por minuto")
}
```

```text
3 envios de 1 s: 54 s de rádio por minuto
1 envio de 3 s:  20 s de rádio por minuto
```

Os dados são os mesmos. O que mudou foi quantas vezes pagamos a espera do final.

O Passeador precisa mesmo da posição a cada 20 segundos? O dono que está **olhando** o mapa, sim. Se ninguém está olhando, guarde os pontos no [Room](/conceitos/room) e mande um pacote a cada poucos minutos.

## Quando não é urgente

Diga ao [WorkManager](/conceitos/workmanager-em-kotlin) do que o trabalho **precisa**, e não a que horas fazer:

```kotlin EnviarHistorico.kt
import android.content.Context
import androidx.work.*
import java.util.concurrent.TimeUnit

class EnviarHistorico(contexto: Context, parametros: WorkerParameters) :
    CoroutineWorker(contexto, parametros) {
    override suspend fun doWork(): Result = Result.success()
}

fun agendarEnvio(contexto: Context) {
    val precisa = Constraints.Builder()
        .setRequiredNetworkType(NetworkType.UNMETERED)
        .setRequiresBatteryNotLow(true)
        .build()

    val pedido = PeriodicWorkRequestBuilder<EnviarHistorico>(12, TimeUnit.HOURS)
        .setConstraints(precisa)
        .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 1, TimeUnit.MINUTES)
        .build()

    WorkManager.getInstance(contexto)
        .enqueueUniquePeriodicWork("historico", ExistingPeriodicWorkPolicy.KEEP, pedido)
}
```

**`UNMETERED`** é rede sem cobrança por uso, em geral o Wi-Fi. O sistema junta esse trabalho com o de **outros** aplicativos que também esperavam, e acorda uma vez para todos. É a lavagem coletiva do prédio.

O `KEEP` importa: sem um nome único, cada abertura agendaria mais uma cópia.

## O aparelho parado na gaveta

- **Doze** é o sono do aparelho. Sem carregador, parado e de tela apagada por um tempo, ele **suspende a rede** e adia tarefas e alarmes comuns. De vez em quando abre uma **janela**, curta, em que tudo o que esperava roda. As janelas vão ficando mais raras.
- **App Standby** é o sono do **aplicativo**. O Android separa os aplicativos por uso, em grupos. Quem está em uso roda quase livre. Quem é aberto raramente tem, por dia, cerca de 10 minutos de tarefas.

Não tente escapar. Escreva supondo que o trabalho vai rodar **mais tarde**, talvez horas depois. Se algo precisa chegar já, como “o passeador está na porta”, quem acorda o aparelho é uma [notificação push](/conceitos/notificacoes-push-com-firebase-em-kotlin).

## Segurar o aparelho acordado

O **wake lock** parcial impede o processador de dormir com a tela apagada. É a ferramenta que mais estraga bateria, porque esquecê-la **ligada** não dá sinal nenhum. Se precisar, ponha sempre um prazo:

```kotlin Acordado.kt
import android.content.Context
import android.os.PowerManager
import kotlin.time.Duration.Companion.minutes

fun <T> Context.acordado(trabalho: () -> T): T {
    val trava = getSystemService(PowerManager::class.java)
        .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "passeador:fechar-passeio")
    trava.acquire(2.minutes.inWholeMilliseconds)
    try {
        return trabalho()
    } finally {
        if (trava.isHeld) trava.release()
    }
}
```

O Android vitals chama de **excessivo** quando os wake locks do aplicativo somam **2 horas ou mais** em 24. Se isso acontece em mais de **5%** das sessões, a loja pode mostrá-lo menos.

Na maioria das vezes você não precisa de um. O WorkManager mantém o aparelho acordado durante a tarefa, e o [serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin) resolve o passeio em andamento.

**Antes de trabalhar em segundo plano**

```fluxo
A pessoa perceberia se isso não rodasse?
Dá para esperar o Wi-Fi ou o carregador?
Dá para juntar com o que já vai rodar?
Dá para o servidor avisar, em vez de o aplicativo perguntar?
Só então escolha a ferramenta
```

> [!nao] Economizar também na tela aberta
>
> Pare de pedir a [localização](/conceitos/localizacao-e-mapas-em-kotlin) quando o mapa some, colete os fluxos com `collectAsStateWithLifecycle` e use o [cache HTTP](/conceitos/cache-http-em-kotlin). Um pedido que não saiu é o mais barato de todos.

> [!atencao] Perguntar a cada 15 segundos
>
> Um laço de “tem novidade?” mantém o rádio ligado **o tempo todo**, mesmo quando a resposta é sempre não. Com o aplicativo aberto, use um [WebSocket](/conceitos/websocket-no-android). Fechado, use push.
