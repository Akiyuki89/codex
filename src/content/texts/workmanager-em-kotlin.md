> [!definicao]
>
> O **WorkManager** é a biblioteca para trabalho **garantido** em segundo plano. Você descreve a tarefa num **`Worker`**, diz em que condições ela pode rodar e a entrega. Ela fica gravada num banco do aparelho, e roda **quando der**, mesmo depois de o aplicativo fechar.

> [!analogia] O carteiro que volta amanhã
>
> Você entrega a carta no balcão e vai embora. Não fica olhando. Se a ponte caiu, o carteiro **espera** abrir. Se não há ninguém em casa, **volta amanhã**, e depois de amanhã, com mais folga a cada vez. Pode ser que a mesma carta seja entregue duas vezes, por excesso de zelo. O que ele não promete é a **hora exata**.

```animacao
carteiro-volta-amanha-kt
```

## A tarefa

A biblioteca é a `androidx.work:work-runtime:2.12.0`.

```kotlin EnviarPasseios.kt
import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import java.io.IOException

object Rede { var enviar: suspend () -> Int = { 0 } }

class EnviarPasseios(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result = try {
        val enviados = Rede.enviar()
        println("  tentativa ${runAttemptCount + 1}: $enviados enviados")
        Result.success()
    } catch (e: IOException) {
        println("  tentativa ${runAttemptCount + 1}: ${e.message}")
        if (runAttemptCount < 4) Result.retry() else Result.failure()
    }
}
```

| Devolver | Quer dizer |
| --- | --- |
| `Result.success()` | Pronto |
| `Result.retry()` | Tente de novo, com espera crescente |
| `Result.failure()` | Desista. Repetir não adianta |

O `object Rede` é só deste exemplo. No aplicativo, o repositório chega por injeção, com `@HiltWorker`.

## Entregar

```kotlin Agendar.kt
import android.content.Context
import androidx.work.*
import java.util.concurrent.TimeUnit

fun enviarQuandoDer(context: Context) {
    val pedido = OneTimeWorkRequestBuilder<EnviarPasseios>()
        .setConstraints(Constraints(requiredNetworkType = NetworkType.CONNECTED))
        .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
        .build()

    WorkManager.getInstance(context)
        .enqueueUniqueWork("enviar-passeios", ExistingWorkPolicy.APPEND_OR_REPLACE, pedido)
}
```

- **`Constraints`** são as condições: ter rede, estar carregando, Wi-Fi sem cobrança, bateria boa.
- **`enqueueUniqueWork`** dá um **nome** à tarefa. Sem ele, dez passeios marcados viram dez tarefas ao mesmo tempo, brigando pelas mesmas linhas.

| Já existe uma com esse nome | Acontece |
| --- | --- |
| `KEEP` | Fica a que está. A nova é ignorada |
| `REPLACE` | Cancela a que está, e entra a nova |
| `APPEND_OR_REPLACE` | A nova espera a que está terminar |

Por que não `KEEP`? Se a tarefa em andamento **já leu** a lista de pendentes, o passeio marcado agora ficaria de fora, sem ninguém para levá-lo.

## Ver funcionar

A biblioteca `work-testing` deixa abrir as condições à mão. Simulamos uma rede ausente e um servidor que falha na primeira:

```kotlin Rodar.kt
import android.content.Context
import android.util.Log
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.WorkManager
import androidx.work.testing.SynchronousExecutor
import androidx.work.testing.WorkManagerTestInitHelper
import java.io.IOException
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    WorkManagerTestInitHelper.initializeTestWorkManager(
        context,
        Configuration.Builder().setMinimumLoggingLevel(Log.ASSERT).setExecutor(SynchronousExecutor()).build(),
    )
    val gerente = WorkManager.getInstance(context)
    val teste = WorkManagerTestInitHelper.getTestDriver(context)!!
    fun info() = gerente.getWorkInfosForUniqueWork("enviar-passeios").get().single()

    var falhas = 1
    Rede.enviar = { if (falhas-- > 0) throw IOException("servidor fora") else 3 }

    enviarQuandoDer(context)
    println("sem rede: ${info().state}")

    teste.setAllConstraintsMet(info().id)
    Thread.sleep(500)
    println("a rede voltou: ${info().state}")

    teste.setInitialDelayMet(info().id)
    teste.setAllConstraintsMet(info().id)
    Thread.sleep(500)
    println("depois da espera: ${info().state}")
}
```

```text
sem rede: ENQUEUED
  tentativa 1: servidor fora
a rede voltou: ENQUEUED
  tentativa 2: 3 enviados
depois da espera: SUCCEEDED
```

Entre as duas tentativas, a tarefa voltou para a fila (`ENQUEUED`), e não ficou ocupando memória.

## De tempos em tempos

```kotlin Periodico.kt
import android.content.Context
import androidx.work.*
import java.util.concurrent.TimeUnit

fun sincronizarDeNoite(context: Context) {
    val pedido = PeriodicWorkRequestBuilder<EnviarPasseios>(12, TimeUnit.HOURS)
        .setConstraints(Constraints(requiredNetworkType = NetworkType.UNMETERED, requiresCharging = true))
        .build()
    WorkManager.getInstance(context)
        .enqueueUniquePeriodicWork("sincronizar", ExistingPeriodicWorkPolicy.UPDATE, pedido)
}
```

O menor intervalo é **15 minutos**. Pedir menos não dá erro: ele usa 15. E o horário é aproximado, porque o sistema junta tarefas de vários aplicativos para acordar o aparelho uma vez só.

## O que não prometer

- **Hora exata.** Um lembrete às 8h em ponto é [alarme](/conceitos/alarmes-e-tarefas-exatas-em-kotlin).
- **Já.** Com pouca bateria, ou num aplicativo pouco usado, pode levar horas.
- **Tempo sem fim.** Uma tarefa comum tem cerca de **10 minutos**. Depois disso é interrompida, e volta mais tarde.
- **Uma vez só.** Se o aparelho desliga no último segundo, ela roda **de novo**. Repetir tem de dar no mesmo.
- **Depois de um “Forçar parada”.** Nada roda até a pessoa abrir o aplicativo outra vez.

| Preciso | Use |
| --- | --- |
| Enquanto a tela está aberta | `viewModelScope` |
| Tem de acontecer, pode esperar | WorkManager |
| A pessoa está acompanhando: rota, música | [Serviço em primeiro plano](/conceitos/servicos-em-primeiro-plano-em-kotlin) |
| Numa hora exata | Alarme |

> [!nao] Mandar a lista dentro da tarefa
>
> `inputData` aceita só valores pequenos, até 10 KB. E a lista congelada ali envelhece. Mande o **código**, ou nada, e leia do banco quando rodar.

> [!atencao] Dizer que o usuário está olhando
>
> Para algo que ele acabou de pedir, como enviar uma foto, use `.setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)`. O sistema a põe na frente, dentro de uma cota. Se a cota acabou, ela roda como as outras.
