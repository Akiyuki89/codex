> [!definicao]
>
> Um **`Flow`** (fluxo) é uma sequência de valores que chegam **ao longo do tempo**. Quem produz usa **`emit`**. Quem recebe usa **`collect`**, e pode esperar entre um valor e outro sem prender a thread.

> [!analogia] A mangueira do jardim
>
> Uma função `suspend` é um **copo d'água**: você pede, e ele vem, uma vez. O `Flow` é a **mangueira**: a água vai chegando. Enquanto ninguém abre a torneira, não sai nada. Quando você fecha, para. E dá para pôr um filtro ou um esguicho **no caminho**, sem mexer na caixa d'água.

```animacao
mangueira-do-jardim-kt
```

## Quando um valor só não basta

| Precisa de | Tipo |
| --- | --- |
| Um valor, na hora | `String` |
| Um valor, daqui a pouco | `suspend fun ...: String` |
| Vários, já prontos | `List<String>` |
| Vários, **chegando com o tempo** | `Flow<String>` |

A posição do cão, o texto que a pessoa digita, o progresso de um envio, uma tabela do banco que muda: tudo isso é fluxo.

## Produzir e receber

```kotlin Main.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.runBlocking

fun posicoes(): Flow<String> = flow {
    println("(GPS ligado)")
    for (lugar in listOf("Praça", "Parque", "Lago")) {
        delay(100)
        emit(lugar)
    }
}

fun main() = runBlocking {
    val rota = posicoes()
    println("ainda não aconteceu nada")
    rota.collect { lugar -> println("Rex está no: $lugar") }
    println("fim do passeio")
}
```

```text
ainda não aconteceu nada
(GPS ligado)
Rex está no: Praça
Rex está no: Parque
Rex está no: Lago
fim do passeio
```

- `posicoes()` **não é** `suspend`. Ela só descreve o fluxo.
- O bloco `flow { }` começou quando alguém chamou `collect`. Isso se chama fluxo [frio](/conceitos/flow-frio-e-quente-em-kotlin).
- `collect` é `suspend`: a linha “fim do passeio” esperou o fluxo acabar.

## Desligar

Não existe um “cancelar inscrição”. O fluxo vive dentro da coroutine que o coleta. [Cancelou](/conceitos/cancelamento-e-tempo-limite-em-kotlin) a coroutine, parou o fluxo:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.onCompletion

fun main() = runBlocking {
    val passos = flow {
        var n = 0
        while (true) {
            emit(++n)
            delay(100)
        }
    }

    val tela = launch {
        passos.onCompletion { println("sensor desligado") }.collect { println("passo $it") }
    }
    delay(250)
    tela.cancelAndJoin()
}
```

```text
passo 1
passo 2
passo 3
sensor desligado
```

Um fluxo sem fim, e nada vazou.

## Erros

`catch` pega o que falhou **acima dele**, e pode emitir um valor no lugar:

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    flow {
        emit(3)
        throw IOException("sinal perdido")
    }
        .map { "$it km" }
        .catch { erro -> emit("última posição (${erro.message})") }
        .collect { println(it) }
}
```

```text
3 km
última posição (sinal perdido)
```

Depois do erro, o fluxo **acaba**. `catch` troca o fim ruim por um fim decente. Para tentar de novo, use `retry`.

## Em que thread

```kotlin Main.kt
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.runBlocking

fun thread() = Thread.currentThread().name.substringBefore("-worker")

fun main() = runBlocking {
    flow {
        println("produz em ${thread()}")
        emit(1)
    }
        .flowOn(Dispatchers.IO)
        .collect { println("recebe em ${thread()}") }
}
```

```text
produz em DefaultDispatcher
recebe em main
```

**`flowOn`** vale para o que está **acima** dele. Quem recebe continua na sua thread, que no Android é a da tela.

> [!nao] withContext dentro de flow
>
> Emitir de outra thread, com `flow { withContext(Dispatchers.IO) { emit(1) } }`, lança `IllegalStateException`. O fluxo promete entregar no contexto de quem coleta. A troca se faz com `flowOn`.

## No Android

O [Room](/conceitos/room) devolve `Flow<List<Cao>>`: a cada mudança na tabela, chega uma lista nova. O [DataStore](/conceitos/datastore-em-kotlin) faz o mesmo com as preferências. A tela só coleta. Ninguém precisa avisar ninguém de que “algo mudou, recarregue”.

> [!atencao] collect não volta
>
> Se o fluxo não tem fim, a linha **depois** do `collect` nunca roda. Para coletar dois fluxos na mesma tela, ponha cada um no seu `launch`. É um engano muito comum: o segundo `collect`, escrito embaixo do primeiro, simplesmente não acontece.
