> [!definicao]
>
> Uma **coroutine** não acelera uma conta. Ela organiza quem trabalha enquanto outro espera. O **dispatcher** decide em quais threads ela roda. Usar os dois na medida é responder a duas perguntas: **quantas** tarefas ao mesmo tempo, e **quantas vezes** vale trocar de thread.

> [!analogia] Quatro pás para oito pedreiros
>
> Há **quatro** pás na obra. Com quatro pedreiros, o buraco anda depressa. Chegam mais quatro, e o buraco **não anda mais**: eles se revezam, e cada troca de mão gasta um tempinho. Agora mude a tarefa: esperar o caminhão de areia. Para **esperar**, ninguém precisa de pá. Oito podem esperar oito caminhões.

```animacao
pas-e-pedreiros-kt
```

## Conta e espera

O processador tem um número fixo de **núcleos**, que são as pás. A pergunta que decide tudo é: a tarefa **usa** a pá, ou **espera** alguém?

Medimos 64 tarefas de cada tipo num computador com Linux de 16 núcleos lógicos:

```kotlin Despachar.kt
for (n in listOf(1, 2, 4, 8, 16, 64)) {
    val d = Dispatchers.IO.limitedParallelism(n)
    val ms = mediana { coroutineScope { repeat(64) { launch(d) { ralo = conta(2_000_000) } } } }
    println("  até %2d ao mesmo tempo: %6.1f ms".format(n, ms))
}
```

| Ao mesmo tempo | 64 tarefas de conta |
| --- | --- |
| 1 | 84,6 ms |
| 2 | 42,4 ms |
| 4 | 22,4 ms |
| 8 | 11,8 ms |
| 16 | 8,9 ms |
| 64 | 10,2 ms |

Até 8, dobrar as tarefas quase corta o tempo pela metade. De 8 para 16, já rende pouco. De 16 para 64, **piora**: não há mais pás, só revezamento.

Com 64 tarefas que só dormem 20 ms cada, a história é outra. Quatro por vez levaram 322 ms. As 64 juntas, 21 ms.

## Qual dispatcher

- **`Dispatchers.Default`** é para **conta**: ordenar, filtrar listas grandes, tratar imagem. Tem tantas threads quantos são os núcleos, com o mínimo de 2.
- **`Dispatchers.IO`** é para **espera que prende a thread**: arquivo, banco sem suporte a coroutines. Vai até 64, ou o número de núcleos, se for maior.
- **`Dispatchers.Main`** é só para a tela.

O Room e o Retrofit já trocam de thread nas funções `suspend` deles. Embrulhar uma dessas em `withContext(Dispatchers.IO)` não faz mal, mas também não faz nada.

Um celular tem núcleos rápidos e lentos, e esquenta. Trinta tarefas de conta em `IO` ocupam **todos** e deixam a thread principal sem vez. O trabalho saiu dela, e a tela engasga assim mesmo.

## A troca tem preço

Somar 10.000 números, de dois jeitos:

```kotlin Somar.kt
import kotlinx.coroutines.*

suspend fun certo(minutos: List<Int>): Int =
    withContext(Dispatchers.Default) { minutos.sum() }

suspend fun picado(minutos: List<Int>): Int {
    var total = 0
    for (m in minutos) total += withContext(Dispatchers.Default) { m }
    return total
}

fun main() = runBlocking {
    val minutos = List(10_000) { it % 90 }
    println(certo(minutos) == picado(minutos))
}
```

```text
true
```

O resultado é igual. O tempo, não. No mesmo computador, uma ida só a outro grupo de threads levou **0,07 ms**. Uma ida **por número** levou **292 ms**. São uns 0,03 ms por viagem, que ninguém nota até fazer dez mil.

Logo, troque **em volta do trabalho inteiro**. Se um laço chama uma função que troca de thread, suba o `withContext` para fora do laço.

## Quando dividir

Dividir uma conta entre núcleos só vale se cada **pedaço** for bem maior que a troca. Corte em blocos, e não item a item:

```kotlin Dividir.kt
import kotlinx.coroutines.*

class Passeio(val minutos: Int, val preco: Int)

suspend fun faturamento(passeios: List<Passeio>, partes: Int): Long = coroutineScope {
    val tamanho = (passeios.size + partes - 1) / partes
    passeios.chunked(tamanho.coerceAtLeast(1))
        .map { bloco -> async(Dispatchers.Default) { bloco.sumOf { it.minutos.toLong() * it.preco } } }
        .awaitAll()
        .sum()
}

fun main() = runBlocking {
    val passeios = List(100_000) { Passeio(minutos = 20 + it % 70, preco = 2) }
    println(faturamento(passeios, partes = 4))
    println(faturamento(passeios, partes = 1))
}
```

```text
10898800
10898800
```

Para uma soma simples como essa, uma parte só já é instantânea. Divida quando a **medida** mandar.

## Pôr um teto

Exportar 200 fotos de passeio não pode ocupar o aparelho todo. Crie uma fatia com limite:

```kotlin Fotos.kt
import kotlinx.coroutines.*
import java.util.concurrent.atomic.AtomicInteger

@OptIn(ExperimentalCoroutinesApi::class)
val fotos = Dispatchers.Default.limitedParallelism(2, "fotos")

val agora = AtomicInteger()
val pico = AtomicInteger()

fun reduzir() {
    pico.accumulateAndGet(agora.incrementAndGet(), ::maxOf)
    Thread.sleep(2)
    agora.decrementAndGet()
}

fun main() = runBlocking {
    repeat(200) { launch(fotos) { reduzir() } }
    coroutineContext.job.children.forEach { it.join() }
    println("no máximo ${pico.get()} por vez")
}
```

```text
no máximo 2 por vez
```

O **`limitedParallelism`** não cria threads: reserva uma parte das que já existem. Para limitar funções `suspend`, que soltam a thread enquanto esperam, use um [`Semaphore`](/conceitos/limitar-trabalhos-simultaneos-em-kotlin). As duas ferramentas contam coisas diferentes: threads ocupadas, e trabalhos começados.

> [!nao] Largue o que ninguém espera mais
>
> O trabalho mais barato é o que não foi feito. Se a pessoa saiu da tela, cancele. Numa conta longa, chame `ensureActive()` de vez em quando, porque sem ponto de pausa a coroutine [não percebe o cancelamento](/conceitos/cancelamento-e-tempo-limite-em-kotlin).

> [!atencao] `async` seguido de `await`
>
> `async { a() }.await()` e, na linha de baixo, `async { b() }.await()` roda em **fila**, com enfeite. Para andar junto, comece os dois e só **depois** espere. Se um não depende do outro, veja [launch, async e await](/conceitos/launch-async-e-await-em-kotlin).
