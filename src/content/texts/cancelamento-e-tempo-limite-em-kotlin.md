> [!definicao]
>
> **Cancelar** uma coroutine é **pedir** que ela pare. O pedido é atendido no próximo ponto em que ela pausa ou confere se ainda deve continuar. Um **tempo limite** (*timeout*) é um cancelamento com hora marcada.

> [!analogia] O apito do fim do treino
>
> O técnico apita. Ninguém some no ar: quem corre dá mais dois passos, **ouve** o apito e para. Depois guarda os cones e a bola. Quem está de fone de ouvido continua correndo, e o técnico pode apitar a tarde toda. Uma coroutine que nunca pausa está de fone.

```animacao
apito-do-fim-do-treino-kt
```

## Cancelar

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking {
    val rastreio = launch {
        try {
            while (true) {
                println("posição do Rex")
                delay(100)
            }
        } finally {
            println("GPS desligado")
        }
    }
    delay(250)
    rastreio.cancelAndJoin()
    println("fim")
}
```

```text
posição do Rex
posição do Rex
posição do Rex
GPS desligado
fim
```

- `cancel()` faz o pedido. `cancelAndJoin()` pede **e espera** a arrumação.
- O `delay` percebeu o pedido e lançou uma **`CancellationException`**. Ela saiu do laço e passou pelo `finally`.
- O programa não caiu. Essa exceção é um aviso interno, e a biblioteca a trata como fim normal.

No Android, você raramente chama `cancel`. Fechar a tela cancela o [escopo](/conceitos/coroutinescope-e-contexto-em-kotlin), e ele avisa todas.

## Quem está de fone

Um cálculo comprido, sem nenhuma pausa, não ouve o apito:

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking {
    for (educado in listOf(false, true)) {
        var voltas = 0
        val conta = launch(Dispatchers.Default) {
            while (voltas < 40) {
                if (educado) ensureActive()
                Thread.sleep(10)
                voltas++
            }
        }
        delay(100)
        conta.cancelAndJoin()
        println("educado=$educado, fez tudo: ${voltas == 40}")
    }
}
```

```text
educado=false, fez tudo: true
educado=true, fez tudo: false
```

O primeiro foi cancelado e fez as quarenta voltas mesmo assim. O segundo conferiu a cada volta e saiu cedo.

| Use | Quando |
| --- | --- |
| `ensureActive()` | Num laço de conta. Lança se foi cancelada |
| `isActive` | Quando você quer sair sozinho, com um `if` |
| `yield()` | Confere **e** dá a vez a outra coroutine |

## Não engula o apito

> [!nao] catch (e: Exception) em volta de tudo
>
> `CancellationException` também é uma `Exception`. Se o seu `catch` a captura e segue em frente, a coroutine cancelada **continua viva**. O mesmo vale para o [runCatching](/conceitos/runcatching-e-result-em-kotlin).

Se precisar mesmo de um `catch` geral, deixe o cancelamento passar antes:

```kotlin Sincronizacao.kt
import kotlinx.coroutines.*

suspend fun sincronizar(enviar: suspend () -> Unit) {
    try {
        enviar()
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        println("tentar mais tarde: ${e.message}")
    }
}
```

O melhor é capturar **só** o que você espera, como `IOException`. Aí o problema nem aparece.

## Tempo limite

```kotlin Main.kt
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.*

suspend fun buscarPrevisao(demora: Int): String {
    delay(demora.milliseconds)
    return "sol"
}

fun main() = runBlocking {
    println(withTimeoutOrNull(1.seconds) { buscarPrevisao(50) })
    println(withTimeoutOrNull(1.seconds) { buscarPrevisao(9_000) } ?: "sem previsão agora")
}
```

```text
sol
sem previsão agora
```

`withTimeoutOrNull` devolve `null` se o tempo acabar, e combina com o [Elvis](/conceitos/chamada-segura-e-operador-elvis-em-kotlin).

`withTimeout`, sem o `OrNull`, lança `TimeoutCancellationException`. Ela **é** uma `CancellationException`, e por isso pode passar despercebida como se fosse um cancelamento normal. Prefira a versão que devolve `null`.

## Arrumar a casa, até com pausa

Depois de cancelada, a coroutine não pode mais pausar: um `delay` no `finally` lançaria de novo. Se a arrumação **precisa** esperar, como avisar o servidor, proteja-a:

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking {
    val passeio = launch {
        try {
            delay(10_000)
        } finally {
            withContext(NonCancellable) {
                delay(50)
                println("servidor avisado")
            }
        }
    }
    delay(50)
    passeio.cancelAndJoin()
}
```

```text
servidor avisado
```

Use só para o encerramento, e curto. Uma coroutine que não pode ser cancelada é uma tela que não pode ser fechada.

> [!atencao] O resultado pode chegar e ser descartado
>
> Se a resposta fica pronta no mesmo instante do cancelamento, ela é **jogada fora**, e a coroutine não continua. É o que se quer numa tela fechada. Mas, se a resposta for um **recurso aberto**, como um arquivo, ele fica sem dono. Abra e use dentro do mesmo bloco, com [use](/conceitos/use-e-o-fechamento-de-recursos-em-kotlin).
