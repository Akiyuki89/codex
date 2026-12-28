> [!definicao]
>
> **Estado compartilhado** é um dado que mais de uma coroutine lê e muda. Se elas rodam em threads diferentes, acontece uma **condição de corrida** (*race condition*): o resultado depende de quem chegou primeiro. Um **`Mutex`** (*mutual exclusion*, exclusão mútua) deixa entrar **uma por vez**.

> [!analogia] A chave única do banheiro
>
> O posto de gasolina tem um banheiro e **uma chave**, pendurada no balcão. Quem quer usar pega a chave. Quem chega depois espera ela voltar. Ninguém entra com outro lá dentro. Se um cliente **leva a chave embora**, o banheiro nunca mais abre. Por isso, a chave tem de voltar sempre, aconteça o que acontecer.

```animacao
chave-do-banheiro-kt
```

## O contador que perde a conta

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() {
    var passos = 0
    runBlocking(Dispatchers.Default) {
        repeat(100) {
            launch { repeat(10_000) { passos++ } }
        }
    }
    println("contou tudo? ${passos == 1_000_000}")
}
```

```text
contou tudo? false
```

Deveria dar um milhão, e deu menos. `passos++` parece um passo, e são **três**: ler, somar, gravar. Duas coroutines leem 41, as duas somam, as duas gravam 42. Um passo sumiu.

O pior é que às vezes dá certo. Num celular com outro processador, dá errado.

## Mutex: um por vez

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

class Carteira(private var centavos: Int) {
    private val chave = Mutex()

    suspend fun gastar(valor: Int): Boolean = chave.withLock {
        if (centavos < valor) return@withLock false
        delay(10)
        centavos -= valor
        true
    }

    suspend fun saldo(): Int = chave.withLock { centavos }
}

fun main() {
    val carteira = Carteira(5_000)
    runBlocking(Dispatchers.Default) {
        repeat(3) { launch { carteira.gastar(4_000) } }
    }
    runBlocking { println("saldo: ${carteira.saldo()}") }
}
```

```text
saldo: 1000
```

**`withLock`** pega a chave, executa e **devolve sempre**, até se der erro. Sem ele, os três veriam cinquenta reais, e o saldo ficaria negativo.

Quem espera pela chave fica **suspenso**, e a thread vai trabalhar em outra coisa.

## As quatro saídas

| Situação | Saída |
| --- | --- |
| Um número ou uma bandeira | `AtomicInteger`, `AtomicBoolean` |
| Estado de uma tela | `MutableStateFlow` com [`update { }`](/conceitos/stateflow-e-sharedflow-em-kotlin) |
| Vários campos que mudam juntos, com pausa no meio | `Mutex` |
| Tudo passa por uma fila só | `Dispatchers.Default.limitedParallelism(1)` |

```kotlin Main.kt
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*

fun main() {
    val passos = AtomicInteger()
    runBlocking(Dispatchers.Default) {
        repeat(100) { launch { repeat(10_000) { passos.incrementAndGet() } } }
    }
    println(passos.get())
}
```

```text
1000000
```

`incrementAndGet` faz os três passos como se fossem **um**. Para contar, é menor e mais rápido que um `Mutex`.

## A quinta, e melhor: não compartilhar

Cada coroutine faz a sua conta, e no fim **alguém junta**:

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() = runBlocking(Dispatchers.Default) {
    val parciais = List(100) { async { (1..10_000).count() } }
    println(parciais.awaitAll().sum())
}
```

```text
1000000
```

Nenhum dado é dividido, então não há corrida. Prefira sempre este desenho.

> [!nao] synchronized com pausa no meio
>
> O `synchronized` do Java prende a **thread**, e a chave dele pertence a ela. Uma coroutine pode voltar em outra thread, com a chave na mão errada. O compilador proíbe pausar dentro dele. Sem pausa nenhuma, ele ainda serve.

> [!atencao] Mutex não aceita pegar duas vezes
>
> Se uma função que tem a chave chama outra que pede **a mesma** chave, ela espera por si mesma, para sempre. Isso é um *deadlock*. Com duas chaves, o risco é parecido: uma tarefa pega A e quer B, a outra pega B e quer A. Mantenha o trecho trancado **curto**, sem chamar função desconhecida lá de dentro, e pegue as chaves sempre na mesma ordem.
