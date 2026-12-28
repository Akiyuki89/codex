> [!definicao]
>
> **`supervisorScope`** abre um grupo de coroutines, espera todas e cancela todas junto, como o `coroutineScope`. A diferença está na falha: se uma filha quebra, **as irmãs continuam**.

> [!analogia] As luzes de Natal
>
> No pisca-pisca antigo, as lâmpadas eram ligadas **em fila**: queimava uma, e apagava tudo. No moderno, cada uma tem a sua ligação. Uma queima, e as outras noventa e nove seguem acesas. E, se você **tirar da tomada**, apagam todas. O supervisor é o pisca-pisca moderno.

```animacao
luzes-de-natal-kt
```

## Os dois lado a lado

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.*

suspend fun CoroutineScope.montar(): String {
    val clima = async<String> { delay(50); throw IOException("clima fora do ar") }
    val agenda = async { delay(100); "3 passeios" }

    val textoDoClima = try { clima.await() } catch (e: IOException) { "sem clima" }
    return "$textoDoClima, ${agenda.await()}"
}

fun main() = runBlocking {
    println("supervisor: " + supervisorScope { montar() })
    println("comum: " + try { coroutineScope { montar() } } catch (e: IOException) { "caiu tudo" })
}
```

```text
supervisor: sem clima, 3 passeios
comum: caiu tudo
```

O mesmo trabalho, dentro de dois grupos. No primeiro, a previsão do tempo falhou e a agenda apareceu. No segundo, a agenda foi cancelada por causa do clima.

## Qual usar

| As tarefas são | Use | Exemplo |
| --- | --- | --- |
| Partes de **uma** resposta | `coroutineScope` | Cão + fotos = ficha |
| **Independentes** entre si | `supervisorScope` | Cartões da tela inicial |

Pergunte: “se esta falhar, as outras ainda servem para alguma coisa?”.

## Cada uma cuida do seu erro

No supervisor, a falha **não sobe** para o `supervisorScope`. Num `launch`, então, ela fica sem dono e vai para o tratador de última hora. No Android, isso ainda fecha o aplicativo. Ponha o `try` dentro:

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun enviarFoto(numero: Int) {
    delay(20L * numero)
    check(numero != 2) { "arquivo grande demais" }
    println("foto $numero enviada")
}

fun main() = runBlocking {
    supervisorScope {
        for (numero in 1..3) {
            launch {
                try {
                    enviarFoto(numero)
                } catch (e: CancellationException) {
                    throw e
                } catch (e: IllegalStateException) {
                    println("foto $numero falhou: ${e.message}")
                }
            }
        }
    }
    println("fim do envio")
}
```

```text
foto 1 enviada
foto 2 falhou: arquivo grande demais
foto 3 enviada
fim do envio
```

O `catch` da `CancellationException` vem primeiro porque, na JVM, ela é uma `IllegalStateException`. Sem ele, um [cancelamento](/conceitos/cancelamento-e-tempo-limite-em-kotlin) seria tratado como foto com defeito.

E repare: com o `try` dentro de cada uma, nenhuma falha chega ao grupo. O supervisor vira uma **segunda** proteção, para o erro que você não previu.

## SupervisorJob, para escopos que duram

`supervisorScope` é para dentro de uma função. Para um escopo que vive bastante, a peça é o **`SupervisorJob`**:

```kotlin Escopos.kt
import kotlinx.coroutines.*

val escopoDoAplicativo = CoroutineScope(SupervisorJob() + Dispatchers.Default)
```

O `viewModelScope` do Android é feito assim. É por isso que uma busca que falha não impede as próximas. Com um `Job()` comum, a **primeira** falha cancelaria o escopo para sempre: nada mais rodaria nele, e sem aviso nenhum.

> [!nao] SupervisorJob dentro do launch
>
> `launch(SupervisorJob()) { launch { A } ; launch { B } }` parece proteger A e B. **Não protege.** O supervisor virou o pai do `launch` de fora, e A e B são netas dele: entre elas, a regra comum continua. Além disso, a ligação com o escopo de verdade foi cortada. Use `supervisorScope { }` ali.

> [!atencao] Só vale para as filhas diretas
>
> A proteção não desce a árvore. Se uma filha do supervisor abre um `launch` por conta própria e ele falha, **ela** cai, com tudo o que tem dentro. As irmãs dela é que se salvam.
