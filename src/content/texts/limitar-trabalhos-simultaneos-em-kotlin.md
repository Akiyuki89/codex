> [!definicao]
>
> **Limitar a concorrência** é decidir quantas tarefas podem estar **em andamento** ao mesmo tempo. A ferramenta é o **`Semaphore`** (semáforo): ele tem um número de vagas. Quem chega sem vaga espera, sem prender a thread.

> [!analogia] Os carrinhos do supermercado
>
> Há **trinta carrinhos** na entrada. O trigésimo primeiro cliente espera alguém devolver um. Ninguém foi proibido de comprar, e os corredores continuam andando. Se o mercado deixasse entrar todos os carrinhos da cidade, ninguém se mexeria, e a compra de **todos** demoraria mais.

```animacao
carrinhos-do-mercado-kt
```

## Por que não soltar tudo

Mil fotos para baixar, mil `async`. As coroutines cabem na memória com folga. O problema é o resto:

- o servidor recebe mil pedidos no mesmo segundo e pode **bloquear** você;
- mil imagens abertas ocupam a memória do celular;
- a internet do celular é uma só, e todas ficam lentas juntas.

## Com semáforo

```kotlin Main.kt
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit

val agora = AtomicInteger()
val pico = AtomicInteger()

suspend fun baixar(foto: Int): String {
    pico.accumulateAndGet(agora.incrementAndGet(), ::maxOf)
    delay(20)
    agora.decrementAndGet()
    return "$foto.jpg"
}

suspend fun baixarTodas(fotos: List<Int>, limite: Int): List<String> = coroutineScope {
    val vagas = Semaphore(limite)
    fotos.map { foto ->
        async { vagas.withPermit { baixar(foto) } }
    }.awaitAll()
}

fun main() = runBlocking {
    val prontas = baixarTodas((1..20).toList(), limite = 4)
    println("${prontas.size} fotos, a última é ${prontas.last()}")
    println("no máximo ${pico.get()} ao mesmo tempo")
}
```

```text
20 fotos, a última é 20.jpg
no máximo 4 ao mesmo tempo
```

As vinte coroutines **existem** desde o começo. Só quatro têm vaga. **`withPermit`** devolve a vaga no fim, com ou sem erro.

Com uma vaga só, um `Semaphore` faz o papel de um [Mutex](/conceitos/mutex-e-estado-compartilhado-em-kotlin).

## Com Flow

Se os itens já vêm num [fluxo](/conceitos/flow-em-kotlin), o limite é um parâmetro:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun baixar(foto: Int): String { delay(20L * (5 - foto)); return "$foto.jpg" }

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val prontas = (1..4).asFlow()
        .flatMapMerge(concurrency = 2) { foto -> flow { emit(baixar(foto)) } }
        .toList()
    println(prontas.sorted())
    println("veio na ordem? ${prontas == prontas.sorted()}")
}
```

```text
[1.jpg, 2.jpg, 3.jpg, 4.jpg]
veio na ordem? false
```

Aqui a ordem é a de **chegada**: quem termina antes sai antes. Se a ordem importa, use o semáforo com `awaitAll`.

## Três limites diferentes

| Ferramenta | Limita | Serve para |
| --- | --- | --- |
| `Semaphore(4)` | Tarefas **em andamento**, até as que estão esperando resposta | Pedidos à rede |
| `limitedParallelism(4)` | **Threads** ocupadas | Chamadas que bloqueiam, contas |
| `chunked(4)` e um grupo por vez | Lotes | Enviar em pacotes |

> [!nao] O truque dos lotes
>
> `fotos.chunked(4).forEach { lote -> lote.map { async { ... } }.awaitAll() }` funciona, e desperdiça: três fotos prontas esperam a quarta, que é lenta, antes de o próximo lote começar. No semáforo, a vaga que se abre é ocupada na hora.

## Qual número escolher

- **Rede no celular**: comece com algo entre **4 e 8**. O OkHttp, a biblioteca de rede mais usada no Android, já limita a 5 por servidor quando você usa a fila dele.
- **Conta pesada**: o número de núcleos. O `Dispatchers.Default` já faz isso.
- **Servidor com regra própria**: o que a documentação dele disser.

Meça antes de aumentar. Passar de 4 para 40 pode deixar **mais lento**.

> [!atencao] Limite por segundo é outra coisa
>
> O semáforo controla quantos estão **ao mesmo tempo**. Se cada pedido leva 10 milésimos, quatro vagas ainda fazem centenas por segundo. Se o servidor diz “no máximo 10 por segundo”, você precisa controlar o **ritmo**, com uma espera entre as partidas.
