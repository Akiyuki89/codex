> [!definicao]
>
> **`select`** espera por **várias** coisas ao mesmo tempo e continua com **a primeira** que ficar pronta. É o contrário de `awaitAll`, que espera por todas.

> [!analogia] O primeiro táxi que chegar
>
> Você está com pressa e chama **dois táxis** de empresas diferentes. Entra no que chegar primeiro. E então faz a parte que todo mundo esquece: **liga e cancela o outro**. Se não ligar, ele chega, espera na porta e cobra a corrida.

```animacao
primeiro-taxi-kt
```

## A corrida

O Passeador guarda o mapa em dois servidores. Vale o que responder antes:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.selects.select

suspend fun baixarMapa(servidor: String, demora: Long): String {
    try {
        delay(demora)
        return "mapa vindo de $servidor"
    } finally {
        println("$servidor encerrado")
    }
}

suspend fun mapaMaisRapido(): String = coroutineScope {
    val sul = async { baixarMapa("sul", 300) }
    val norte = async { baixarMapa("norte", 50) }

    val vencedor = select {
        sul.onAwait { it }
        norte.onAwait { it }
    }
    currentCoroutineContext().cancelChildren()
    vencedor
}

fun main() = runBlocking {
    println(mapaMaisRapido())
}
```

```text
norte encerrado
sul encerrado
mapa vindo de norte
```

- Dentro do `select`, cada linha é uma **opção**: “quando isto ficar pronto, faça aquilo”.
- A versão `on` de cada função é a que o `select` entende: `await` vira **`onAwait`**, `receive` vira **`onReceive`**.
- **`cancelChildren`** dispensa o perdedor. Sem ele, o `coroutineScope` esperaria o servidor lento terminar, e a corrida não serviria para nada.

## Dois canais, um atendente

```kotlin Main.kt
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.*
import kotlinx.coroutines.selects.select

fun main() = runBlocking {
    val pedidos = Channel<String>()
    val urgentes = Channel<String>()

    launch { delay(100); pedidos.send("passeio do Rex") }
    launch { delay(50); urgentes.send("Bia fugiu") }

    repeat(2) {
        select {
            urgentes.onReceive { println("URGENTE: $it") }
            pedidos.onReceive { println("pedido: $it") }
        }
    }
}
```

```text
URGENTE: Bia fugiu
pedido: passeio do Rex
```

Se os dois canais têm algo na mesma hora, ganha a opção **escrita primeiro**. Por isso o urgente está em cima.

> [!nao] Prioridade pode virar fome
>
> Se os urgentes nunca param de chegar, os pedidos comuns nunca são atendidos. `selectUnbiased` sorteia entre os que estão prontos.

## Um prazo como opção

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.selects.onTimeout
import kotlinx.coroutines.selects.select

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val resposta = async { delay(5_000); "novo" }
    val texto = select {
        resposta.onAwait { "mapa $it" }
        onTimeout(100) { "mapa guardado" }
    }
    println(texto)
    currentCoroutineContext().cancelChildren()
}
```

```text
mapa guardado
```

Se o único motivo é o prazo, [withTimeoutOrNull](/conceitos/cancelamento-e-tempo-limite-em-kotlin) é mais claro.

## Vale a pena?

| Você quer | Mais curto que `select` |
| --- | --- |
| O primeiro valor de vários fluxos | `merge(a, b).first()` |
| Um prazo | `withTimeoutOrNull` |
| Todos os resultados | `awaitAll` |
| Reagir a várias fontes, sem parar | `merge` ou [combine](/conceitos/combine-zip-e-flatmaplatest-em-kotlin) |

O `select` aparece mais em bibliotecas do que em telas. Conhecê-lo ajuda a entender o que os operadores fazem por dentro.

> [!atencao] A primeira a terminar pode ter falhado
>
> Se o servidor rápido responde com **erro**, ele também “ficou pronto”, e o `onAwait` relança a exceção. Você perdeu a corrida que o outro ia ganhar. Para aceitar só sucesso, trate o erro dentro de cada `async` e continue esperando enquanto houver candidatos.
