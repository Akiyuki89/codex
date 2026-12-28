> [!definicao]
>
> Uma **thread** é uma linha de execução do sistema operacional: um **trabalhador**. Uma **coroutine** é uma **tarefa** que algum trabalhador executa. Quando a tarefa pausa, o trabalhador vai cuidar de outra.

> [!analogia] Garçons e mesas
>
> O restaurante tem **quarenta mesas e quatro garçons**. O garçom anota o pedido da mesa 7 e, enquanto o prato não sai, atende a 8 e a 9. Ninguém contrata um garçom por mesa, para ele ficar em pé olhando o cliente ler o cardápio. As mesas são as coroutines. Os garçons são as threads.

```animacao
garcons-e-mesas-kt
```

## Dez mil tarefas, poucos trabalhadores

```kotlin Main.kt
import java.util.concurrent.ConcurrentHashMap
import kotlin.time.measureTime
import kotlinx.coroutines.*

fun main() {
    val usadas = ConcurrentHashMap.newKeySet<String>()
    val tempo = measureTime {
        runBlocking(Dispatchers.Default) {
            repeat(10_000) {
                launch {
                    delay(1000)
                    usadas.add(Thread.currentThread().name.substringBefore(" @"))
                }
            }
        }
    }
    println("menos de 5 segundos: ${tempo.inWholeSeconds < 5}")
    println("menos de 100 threads: ${usadas.size < 100}")
}
```

```text
menos de 5 segundos: true
menos de 100 threads: true
```

Dez mil esperas de um segundo, todas juntas, com um punhado de threads. Uma a uma, seriam quase três horas.

Com dez mil **threads** a história é outra. Cada uma reserva um pedaço de memória só para a sua pilha, por volta de **1 MB** na configuração mais comum da JVM, e o sistema operacional precisa revezar todas. Num celular, o aplicativo cairia antes.

## Lado a lado

| | Thread | Coroutine |
| --- | --- | --- |
| Quem gerencia | O sistema operacional | A biblioteca, dentro do programa |
| Memória | Pilha própria, grande | Um objeto pequeno |
| Quantas cabem | Centenas | Dezenas de milhares |
| Ao esperar | Fica **parada**, ocupando a vaga | **Solta** a thread |
| Cancelar | Delicado | Faz parte do desenho |

## Trocar de garçom no meio

A coroutine não pertence a uma thread. Ela pode pausar numa e continuar em outra:

```kotlin Main.kt
import kotlinx.coroutines.*

fun onde(passo: String) {
    println("$passo: ${Thread.currentThread().name.substringBefore("-worker")}")
}

fun main() = runBlocking {
    onde("antes")
    withContext(Dispatchers.Default) { onde("no meio") }
    onde("depois")
}
```

```text
antes: main
no meio: DefaultDispatcher
depois: main
```

Por isso, cuidado com o que é **preso à thread**, como um `ThreadLocal` ou um bloqueio `synchronized` com pausa no meio. Depois da pausa, o garçom pode ser outro.

## Bloquear ou suspender

Esta é a diferença que mais importa no dia a dia:

```kotlin Main.kt
import kotlin.time.measureTime
import kotlinx.coroutines.*

fun main() {
    val suspendendo = measureTime {
        runBlocking { repeat(3) { launch { delay(400) } } }
    }
    val bloqueando = measureTime {
        runBlocking { repeat(3) { launch { Thread.sleep(400) } } }
    }
    println("delay: menos de 1 s? ${suspendendo.inWholeMilliseconds < 1000}")
    println("sleep: menos de 1 s? ${bloqueando.inWholeMilliseconds < 1000}")
}
```

```text
delay: menos de 1 s? true
sleep: menos de 1 s? false
```

- `delay` **suspende**: as três esperaram juntas.
- `Thread.sleep` **bloqueia**: o garçom ficou parado ao lado da mesa, e as outras duas esperaram na fila.

> [!nao] Função bloqueante dentro de coroutine
>
> Estar dentro de um `launch` não torna nada mágico. Ler um arquivo do jeito tradicional ou usar uma biblioteca antiga de rede **prende a thread**. Leve essas chamadas para o [Dispatchers.IO](/conceitos/dispatchers-em-kotlin), que tem garçons de sobra para isso.

> [!atencao] E as threads virtuais do Java?
>
> O Java 21 trouxe threads leves, que também soltam o trabalhador ao esperar. Servem bem em servidores. Um aplicativo Android, que precisa rodar em aparelhos de várias idades, não pode contar com elas. E elas não trazem o que as coroutines trazem de fábrica: [escopo](/conceitos/concorrencia-estruturada-em-kotlin), cancelamento em cadeia e [Flow](/conceitos/flow-em-kotlin). Num servidor em Kotlin, dá até para rodar coroutines **em cima** delas.
