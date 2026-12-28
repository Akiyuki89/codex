> [!definicao]
>
> **`runBlocking`** roda coroutines a partir de código comum e **prende a thread atual** até todas terminarem. Ele existe para ser a **primeira porta**, na entrada do programa. É o contrário do que as coroutines fazem no resto do tempo.

> [!analogia] O motorista na porta
>
> O motorista leva você ao mercado e fica **parado na porta, motor ligado**, até você voltar. Nesse tempo, ele não leva mais ninguém. Se é o carro da família, tudo bem. Se é o **único ônibus da cidade**, trinta pessoas ficaram no ponto. Na tela do celular há um ônibus só.

```animacao
motorista-na-porta-kt
```

## A main de um programa

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() {
    runBlocking {
        launch { delay(100); println("relatório pronto") }
        println("gerando")
    }
    println("pode desligar")
}
```

```text
gerando
relatório pronto
pode desligar
```

Sem ele, a `main` acabaria e o programa se fecharia com o relatório pela metade. Aqui, prender a thread é justamente o que se quer.

Há uma escrita ainda mais curta. A própria `main` pode ser `suspend`:

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun main() = coroutineScope<Unit> {
    launch { delay(100); println("relatório pronto") }
    println("gerando")
}
```

```text
gerando
relatório pronto
```

## O estrago na tela

Esta é a cena que você quer evitar. A “tela” abaixo tem uma thread só, como a do Android, e precisa responder a um toque:

```kotlin Main.kt
import java.util.concurrent.Executors
import kotlin.time.TimeSource
import kotlinx.coroutines.*

suspend fun buscar() = delay(600)

fun main() = runBlocking {
    val tela = Executors.newSingleThreadExecutor().asCoroutineDispatcher()

    suspend fun testar(nome: String, aoAbrir: suspend () -> Unit) {
        val inicio = TimeSource.Monotonic.markNow()
        val abertura = launch(tela) { aoAbrir() }
        delay(50)
        launch(tela) {
            println("$nome: toque atendido na hora? ${inicio.elapsedNow().inWholeMilliseconds < 400}")
        }.join()
        abertura.join()
    }

    testar("suspendendo") { buscar() }
    testar("com runBlocking") { runBlocking { buscar() } }
    tela.close()
}
```

```text
suspendendo: toque atendido na hora? true
com runBlocking: toque atendido na hora? false
```

Com `runBlocking`, o toque ficou na fila até a busca acabar. No celular, é a tela **congelada**. Alguns segundos assim, e aparece o aviso de [aplicativo que não responde](/conceitos/anr-quando-o-aplicativo-trava-em-kotlin).

## Onde usar o quê

| Você está em | Use |
| --- | --- |
| `main` de um programa de terminal | `runBlocking`, ou `suspend fun main` |
| Função `suspend` | `coroutineScope { }` |
| Tela ou ViewModel do Android | `viewModelScope.launch { }` |
| Teste | `runTest { }` |
| Função comum que uma biblioteca Java exige, fora da tela | `runBlocking`, com um comentário dizendo por quê |

## No teste, o tempo voa

`runTest`, da biblioteca `kotlinx-coroutines-test`, parece um `runBlocking` com um relógio de mentira. Os `delay` são **pulados**:

```kotlin Main.kt
import kotlin.time.Duration.Companion.hours
import kotlin.time.Duration.Companion.seconds
import kotlin.time.measureTime
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest

@OptIn(ExperimentalCoroutinesApi::class)
fun main() {
    val real = measureTime {
        runTest {
            delay(3.hours)
            println("passaram ${currentTime / 3_600_000} horas no relógio do teste")
        }
    }
    println("na vida real, menos de 5 segundos: ${real < 5.seconds}")
}
```

```text
passaram 3 horas no relógio do teste
na vida real, menos de 5 segundos: true
```

> [!nao] Dentro de função suspend
>
> `suspend fun x() = runBlocking { ... }` pega uma função que sabia pausar e a obriga a prender a thread. Com o azar de estar num dispatcher de poucas threads, uma espera pela outra, e o programa **para de vez**. A troca certa é por `coroutineScope`.

> [!atencao] Um runBlocking esconde outro
>
> Alguém o põe “só para compilar”, no meio de uma classe. Funciona no teste e no celular rápido. O travamento aparece no aparelho antigo, com internet ruim. Se você procurar por `runBlocking` no projeto e achar algum fora da `main` e de uma ponte comentada, já sabe o que consertar primeiro.
