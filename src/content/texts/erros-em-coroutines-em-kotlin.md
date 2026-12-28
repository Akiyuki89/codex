> [!definicao]
>
> Dentro de uma função `suspend`, exceção funciona como sempre: `try` e `catch`. A surpresa está nas **portas de entrada**: `launch` e `async` começam um trabalho **à parte**, e a exceção de lá não volta para a linha que os chamou. Ela **sobe para o pai**.

> [!analogia] O disjuntor da casa
>
> O chuveiro entra em curto. O **disjuntor daquele circuito** desarma, e a TV da sala continua ligada. Se não houver disjuntor no circuito, quem cai é a **chave geral**, e a casa inteira fica no escuro. O `try` dentro da coroutine é o disjuntor do circuito. Sem ele, o escopo inteiro desliga.

```animacao
disjuntor-da-casa-kt
```

## O try no lugar errado

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.*

fun main() {
    val escopo = CoroutineScope(Job() + Dispatchers.Default)
    val busca = try {
        escopo.launch { throw IOException("sem internet") }
    } catch (e: IOException) {
        println("peguei!")
        null
    }
    runBlocking { busca?.join() }
}
```

```text
Exception in thread "DefaultDispatcher-worker-1" java.io.IOException: sem internet
	at MainKt$main$busca$1.invokeSuspend(Main.kt:7)
...
```

O “peguei!” nunca apareceu. `launch` **começou** o trabalho e voltou na hora. O `try` já tinha acabado quando a exceção aconteceu, em outra thread. No Android, isso **fecha o aplicativo**.

## Os dois lugares certos

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.*

suspend fun buscar(): String {
    delay(50)
    throw IOException("sem internet")
}

fun main() = runBlocking<Unit> {
    launch {
        try {
            println(buscar())
        } catch (e: IOException) {
            println("dentro do launch: ${e.message}")
        }
    }.join()

    try {
        coroutineScope {
            val a = async { buscar() }
            println(a.await())
        }
    } catch (e: IOException) {
        println("em volta do grupo: ${e.message}")
    }
}
```

```text
dentro do launch: sem internet
em volta do grupo: sem internet
```

1. **Dentro** da coroutine, em volta da função `suspend`.
2. **Em volta de `coroutineScope`**, que relança a falha das filhas para quem chamou.

## async engana

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.*

fun main() = runBlocking {
    try {
        coroutineScope {
            val foto = async<String> { throw IOException("arquivo corrompido") }
            try {
                foto.await()
            } catch (e: IOException) {
                println("tratei no await")
            }
            delay(100)
            println("segui em frente")
        }
    } catch (e: IOException) {
        println("e mesmo assim o grupo caiu")
    }
}
```

```text
tratei no await
e mesmo assim o grupo caiu
```

Muita gente acredita que tratar no `await` basta. Não basta: a filha falhou, avisou **o pai**, e o pai cancelou o grupo. O “segui em frente” não apareceu. Ponha o `try` **dentro** do `async`, ou use [supervisorScope](/conceitos/supervisorscope-em-kotlin).

## A última rede

Um **`CoroutineExceptionHandler`** no contexto recebe o que ninguém tratou:

```kotlin Main.kt
import kotlinx.coroutines.*

fun main() {
    val rede = CoroutineExceptionHandler { _, erro -> println("registrado: ${erro.message}") }
    val escopo = CoroutineScope(SupervisorJob() + Dispatchers.Default + rede)

    val job = escopo.launch { error("peso negativo") }
    runBlocking { job.join() }
    println("o programa continua")
}
```

```text
registrado: peso negativo
o programa continua
```

Ele tem três limites:

- só vale na coroutine **de cima**, ou no escopo. Numa filha comum, é ignorado;
- não funciona com `async`;
- quando ele roda, o trabalho **já morreu**. Serve para registrar, e não para se recuperar.

## Quem trata o quê

| Camada | Faz |
| --- | --- |
| Repositório | Traduz `IOException` para algo do assunto, como `SemConexao` |
| ViewModel | Transforma a falha em [estado da tela](/conceitos/erros-com-sealed-class-em-kotlin) |
| Handler do escopo | Registra o defeito que ninguém previu |

> [!nao] Duas falhas ao mesmo tempo
>
> Se duas filhas falham, a **primeira** ganha e sobe. A segunda vai anexada a ela, como exceção suprimida. Se o relatório parece incompleto, procure por `Suppressed:`.

> [!atencao] Cancelamento não é erro
>
> A `CancellationException` não derruba o pai nem chega ao handler. Por isso, não a use para avisar de um problema seu: ela some sem deixar rastro. E lembre de [não engoli-la](/conceitos/cancelamento-e-tempo-limite-em-kotlin) num `catch` geral.
