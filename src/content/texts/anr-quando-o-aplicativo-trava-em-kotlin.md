> [!definicao]
>
> **ANR** vem de *Application Not Responding*, “o aplicativo não está respondendo”. É o aviso que o Android mostra quando a pessoa toca na tela e, por **5 segundos**, ninguém atende. O aplicativo não quebrou. A **thread principal**, que desenha e recebe os toques, está ocupada ou presa.

> [!analogia] O balconista ao telefone
>
> A loja tem **um** balconista. Ele atende o telefone e fica quarenta minutos resolvendo um problema do estoque. A fila cresce. Os clientes não veem um problema de estoque: veem alguém que **não olha** para eles. Um pergunta “tem alguém aí?”, espera um pouco e vai embora. A ligação podia ter sido feita no **escritório** dos fundos.

```animacao
balconista-ao-telefone-kt
```

## Uma fila só

A thread principal pega um recado, resolve, pega o próximo. Toques, desenhos e o seu código estão na **mesma** fila. Este programa imita essa fila, com tempos inventados:

```kotlin Fila.kt
class Recado(val nome: String, val chegou: Int, val demora: Int)

fun main() {
    val recados = listOf(
        Recado("exportar o histórico", chegou = 0, demora = 6_500),
        Recado("toque em Iniciar", chegou = 900, demora = 10),
        Recado("toque em Voltar", chegou = 2_000, demora = 10),
    )
    var relogio = 0
    for (r in recados) {
        relogio = maxOf(relogio, r.chegou)
        val espera = relogio - r.chegou
        println("${r.nome}: esperou $espera ms" + if (espera >= 5_000) ", ANR" else "")
        relogio += r.demora
    }
}
```

```text
exportar o histórico: esperou 0 ms
toque em Iniciar: esperou 5600 ms, ANR
toque em Voltar: esperou 4510 ms
```

O defeito está na exportação, mas quem estoura o prazo é o **toque**. Guarde isto: o ANR aponta a vítima, e você precisa achar o culpado, que veio **antes**.

## Os prazos

| O que esperou | Prazo |
| --- | --- |
| Um toque ou uma tecla | 5 s |
| `startForeground()`, depois de iniciar um [serviço](/conceitos/servicos-em-primeiro-plano-em-kotlin) desse tipo | 5 s |
| Um `BroadcastReceiver`, com o aplicativo aberto | 5 s |

São os valores da documentação do Android. Outros casos, como a criação de um serviço comum e um aviso recebido em segundo plano, têm prazos maiores. O fabricante do aparelho pode mudar qualquer um.

Só o primeiro conta como **percebido pela pessoa**. É ele que pesa na loja: o [Android vitals](/conceitos/android-vitals) considera ruim quando **0,47%** das pessoas ativas no dia sofrem pelo menos um.

## Trabalhando demais, ou parada esperando

**Trabalhando.** Ler arquivo, consultar banco, decodificar foto, percorrer lista gigante. Tudo isso sai para outro [dispatcher](/conceitos/dispatchers-em-kotlin):

```kotlin HistoricoViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.CoroutineDispatcher
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

class HistoricoViewModel(
    private val io: CoroutineDispatcher = Dispatchers.IO,
) : ViewModel() {

    fun exportar(linhas: List<String>, destino: File) {
        viewModelScope.launch {
            withContext(io) { destino.writeText(linhas.joinToString("\n")) }
        }
    }
}
```

**Esperando.** É o caso traiçoeiro, porque a principal não faz nada. Outra thread segura uma tranca, e a principal quer a mesma:

```kotlin Tranca.kt
import java.util.concurrent.CountDownLatch
import java.util.concurrent.locks.ReentrantLock
import kotlin.concurrent.thread
import kotlin.concurrent.withLock
import kotlin.time.measureTime

val tranca = ReentrantLock()

fun main() {
    val pegou = CountDownLatch(1)
    thread {
        tranca.withLock { pegou.countDown(); Thread.sleep(620) }
    }
    pegou.await()

    val espera = measureTime { tranca.withLock { } }
    println("esperou mais de ${espera.inWholeMilliseconds / 100 * 100} ms para não fazer nada")
}
```

```text
esperou mais de 600 ms para não fazer nada
```

O mesmo acontece com `synchronized`, `runBlocking`, `Future.get()` e com a primeira leitura de `SharedPreferences`. Se duas threads esperam **uma pela outra**, é um *deadlock*: não acaba nunca.

A saída é a principal nunca esperar. Ela **pede** e segue. A resposta chega por um [StateFlow](/conceitos/stateflow-e-sharedflow-em-kotlin). E, dentro da tranca, só o mínimo: nada de rede ou disco com a chave na mão.

## Achar antes da pessoa

O **StrictMode** é um fiscal que você liga durante o desenvolvimento. Ele acusa disco e rede na thread principal, mesmo quando foi rápido demais para notar:

```kotlin PasseadorApp.kt
import android.app.Application
import android.content.pm.ApplicationInfo
import android.os.StrictMode

class PasseadorApp : Application() {
    override fun onCreate() {
        super.onCreate()
        val depuravel = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0
        if (depuravel) {
            StrictMode.setThreadPolicy(
                StrictMode.ThreadPolicy.Builder()
                    .detectDiskReads()
                    .detectDiskWrites()
                    .detectNetwork()
                    .penaltyLog()
                    .build(),
            )
        }
    }
}
```

O `penaltyLog()` só escreve no [Logcat](/conceitos/logcat-e-depuracao-em-kotlin), com a linha culpada. Há também `penaltyDeath()`, que derruba o aplicativo. É bom em testes automáticos, e irritante no dia a dia.

## Achar depois

A partir do Android 11, o sistema guarda por que o seu processo morreu nas últimas vezes. Na próxima abertura, pergunte:

```kotlin Travadas.kt
import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build

fun Context.travadas(): List<ApplicationExitInfo> {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return emptyList()
    return getSystemService(ActivityManager::class.java)
        .getHistoricalProcessExitReasons(packageName, 0, 20)
        .filter { it.reason == ApplicationExitInfo.REASON_ANR }
}
```


Num ANR, o `traceInputStream` de cada item traz as **pilhas** de todas as threads: a lista das funções em que cada uma estava. Na [Play Console](/conceitos/android-vitals), os casos parecidos já vêm agrupados.

**Ler as pilhas**

```fluxo
Ache a thread chamada main
Se há função sua no topo, ela trabalhava demais
Se está Blocked ou Waiting, veja por qual tranca espera
Ache a thread que segura essa tranca
O culpado é o que ela está fazendo
```

> [!nao] A pilha que não diz nada
>
> Muitas mostram `nativePollOnce`, que é a principal **parada, sem recado**. Em ANR de toque, em geral o retrato chegou atrasado, ou o aparelho inteiro estava lento. A documentação recomenda ignorar esses grupos e olhar os outros.

> [!atencao] “Ponho um aviso de carregando”
>
> Se o trabalho está na thread principal, o aviso também não aparece: quem o desenharia é justamente quem está ocupado. A bolinha que congela no meio do giro é o retrato de um ANR a caminho.
