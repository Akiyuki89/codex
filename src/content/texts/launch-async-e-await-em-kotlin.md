> [!definicao]
>
> **`launch`** começa uma coroutine que **faz** algo. **`async`** começa uma que vai **devolver** algo. **`await`** espera esse resultado chegar.

> [!analogia] A senha da lanchonete
>
> Você pede o lanche e recebe uma **senha**. Não fica parado no balcão: pega a bebida, escolhe a mesa. Quando quer comer, apresenta a senha e leva o lanche. Se ainda não ficou pronto, aí sim espera. `async` entrega a senha, e `await` a troca pelo lanche. Já `launch` é pedir para limparem a mesa: você quer que aconteça, e não há nada a receber.

```animacao
senha-da-lanchonete-kt
```

## launch: faça isto

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking {
    val envio = launch {
        delay(100)
        println("foto enviada")
    }
    println("ativo? ${envio.isActive}")
    envio.join()
    println("terminou? ${envio.isCompleted}")
}
```

```text
ativo? true
foto enviada
terminou? true
```

`launch` devolve um **`Job`**, o controle daquele trabalho. `join()` espera ele acabar. `cancel()` [interrompe](/conceitos/cancelamento-e-tempo-limite-em-kotlin).

## async: me traga isto

```kotlin Main.kt
import kotlin.time.measureTimedValue
import kotlinx.coroutines.*

data class Painel(val caes: Int, val saldo: Int)

suspend fun contarCaes(): Int { delay(500); return 3 }
suspend fun buscarSaldo(): Int { delay(500); return 120 }

suspend fun montarPainel(): Painel = coroutineScope {
    val caes = async { contarCaes() }
    val saldo = async { buscarSaldo() }
    Painel(caes.await(), saldo.await())
}

fun main() = runBlocking {
    val (painel, tempo) = measureTimedValue { montarPainel() }
    println(painel)
    println("menos de 1 segundo: ${tempo.inWholeMilliseconds < 1000}")
}
```

```text
Painel(caes=3, saldo=120)
menos de 1 segundo: true
```

`async` devolve um **`Deferred<Int>`**: “um número que ainda vai chegar”. As duas buscas começaram juntas, e só depois vieram os dois `await`.

Se você conhece JavaScript, `Deferred` lembra uma [Promise](/conceitos/promises-e-async-await). A diferença é que em Kotlin a chamada comum de uma função `suspend` **já espera**, sem palavra nenhuma. O `await` só existe para quem usou `async`.

## O engano clássico

> [!nao] Pedir e esperar no balcão
>
> `val caes = async { contarCaes() }.await()` começa o trabalho e **para na mesma linha** até ele acabar. Leva o mesmo tempo que chamar `contarCaes()`, com uma coroutine a mais. Comece todos primeiro. Espere depois.

E só use `async` se há **duas ou mais** coisas independentes. Se a segunda precisa do resultado da primeira, chame uma embaixo da outra.

## Uma lista de trabalhos

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun buscarFoto(cao: String): String {
    delay(if (cao == "Rex") 200 else 50)
    return "$cao.jpg"
}

suspend fun fotos(caes: List<String>): List<String> = coroutineScope {
    caes.map { cao -> async { buscarFoto(cao) } }.awaitAll()
}

fun main() = runBlocking {
    println(fotos(listOf("Rex", "Bia", "Thor")))
}
```

```text
[Rex.jpg, Bia.jpg, Thor.jpg]
```

O Rex demorou mais, e mesmo assim saiu em primeiro: `awaitAll` devolve **na ordem da lista**, e não na ordem de chegada.

Com três cães está ótimo. Com três mil, seriam três mil pedidos ao servidor de uma vez. Veja [como limitar](/conceitos/limitar-trabalhos-simultaneos-em-kotlin).

## Escolha

| | `launch` | `async` |
| --- | --- | --- |
| Devolve | `Job` | `Deferred<T>` |
| Para esperar | `join()` | `await()` |
| Erro | Sobe na hora para o pai | Sobe para o pai **e** aparece no `await` |
| Uso | Salvar, enviar, observar | Juntar várias respostas |

## Começar só quando precisar

`async(start = CoroutineStart.LAZY) { }` prepara o trabalho e não o começa. O primeiro `await` dá a partida. É raro, e tem uma pegadinha: se você não chamar `start()` em cada um, eles rodam **em sequência**, um a cada `await`.

> [!atencao] Ninguém chamou o await
>
> Um `async` cujo resultado é ignorado parece funcionar. O compilador não avisa, e quem lê fica procurando onde a resposta é usada. Se o que você quer é só **fazer**, use `launch`: ele já diz que não há resposta a esperar.
