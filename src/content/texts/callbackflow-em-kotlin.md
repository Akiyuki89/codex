> [!definicao]
>
> Muitas bibliotecas avisam por **ouvinte** (*listener*): você registra um objeto, e elas o chamam a cada novidade. **`callbackFlow`** transforma isso num [Flow](/conceitos/flow-em-kotlin): registra o ouvinte quando alguém coleta e **retira** quando ninguém mais quer.

> [!analogia] A babá eletrônica
>
> Um aparelho fica no berço, e o outro com você. Sem ele, você teria de ficar no quarto, de ouvido na porta. Com ele, o som **chega até onde você está**, no meio das suas coisas. E tem um botão que muita gente esquece: ao ir dormir, **desligue o de lá também**, ou a pilha acaba.

```animacao
baba-eletronica-kt
```

## Do jeito antigo

Uma biblioteca de GPS imaginária, com a forma que quase todas têm:

```kotlin Gps.kt
import kotlin.concurrent.thread

fun interface OuvinteDePosicao { fun aoMudar(lugar: String) }

class Gps {
    private val ouvintes = java.util.concurrent.CopyOnWriteArrayList<OuvinteDePosicao>()
    val ligado get() = ouvintes.isNotEmpty()

    fun registrar(ouvinte: OuvinteDePosicao) {
        ouvintes += ouvinte
        thread(isDaemon = true) {
            for (lugar in listOf("Praça", "Parque", "Lago", "Praia")) {
                Thread.sleep(50)
                if (ouvinte in ouvintes) ouvinte.aoMudar(lugar)
            }
        }
    }

    fun retirar(ouvinte: OuvinteDePosicao) { ouvintes -= ouvinte }
}
```

O perigo é o `retirar`. Se a tela fecha e ninguém o chama, o GPS segue ligado e segura a tela [na memória](/conceitos/vazamentos-com-leakcanary-em-kotlin).

## Com callbackFlow

```kotlin Main.kt
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun Gps.posicoes(): Flow<String> = callbackFlow {
    val ouvinte = OuvinteDePosicao { lugar -> trySend(lugar) }
    registrar(ouvinte)
    awaitClose {
        retirar(ouvinte)
        println("ouvinte retirado")
    }
}

fun main() = runBlocking {
    val gps = Gps()
    gps.posicoes().take(2).collect { println("Rex: $it") }
    println("GPS ligado? ${gps.ligado}")
}
```

```text
Rex: Praça
Rex: Parque
ouvinte retirado
GPS ligado? false
```

Três partes, sempre nesta ordem:

1. **Criar o ouvinte.** Ele chama `trySend` a cada novidade.
2. **Registrar.**
3. **`awaitClose`.** Segura o fluxo aberto e, quando ele acaba, faz a limpeza.

Bastaram duas posições, o `take(2)` encerrou, e o ouvinte saiu **sozinho**. O mesmo acontece quando a tela fecha e a coroutine é cancelada.

## trySend ou send

O ouvinte é uma função comum, chamada pela biblioteca. Ela não pode pausar, e por isso não pode usar `send`. **`trySend`** tenta e volta na hora, dizendo se coube.

Se a fila de 64 lugares encher, o valor é **perdido**, sem aviso. Para posições, junte `.conflate()`: assim sobra sempre a mais nova. Veja [contrapressão](/conceitos/contrapressao-buffer-e-conflate-em-kotlin).

## Erro e fim

```kotlin Main.kt
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.runBlocking

interface OuvinteDeEnvio {
    fun aoAvancar(porcento: Int)
    fun aoTerminar()
    fun aoFalhar(motivo: String)
}

fun enviar(ouvinte: OuvinteDeEnvio) {
    ouvinte.aoAvancar(50)
    ouvinte.aoFalhar("bateria fraca")
}

fun progresso() = callbackFlow {
    enviar(object : OuvinteDeEnvio {
        override fun aoAvancar(porcento: Int) { trySend(porcento) }
        override fun aoTerminar() { close() }
        override fun aoFalhar(motivo: String) { close(IllegalStateException(motivo)) }
    })
    awaitClose()
}

fun main() = runBlocking {
    progresso()
        .catch { println("parou: ${it.message}") }
        .collect { println("$it%") }
}
```

```text
50%
parou: bateria fraca
```

`close()` encerra bem. `close(erro)` encerra com falha, e ela chega ao `catch` de quem coleta.

> [!nao] Esquecer o awaitClose
>
> Sem ele, o bloco termina logo depois de registrar, e o fluxo fecharia na hora. A biblioteca percebe e lança `IllegalStateException`, com a explicação. É melhor assim: antes, isso virava um ouvinte esquecido.

## Qual ponte usar

| A biblioteca responde | Use |
| --- | --- |
| Uma vez | [`suspendCancellableCoroutine`](/conceitos/funcoes-suspend-em-kotlin) |
| Várias vezes, por ouvinte | `callbackFlow` |
| Não há ouvinte: você quer emitir de várias coroutines | `channelFlow` |

> [!atencao] Um ouvinte por coletor
>
> O `callbackFlow` é [frio](/conceitos/flow-frio-e-quente-em-kotlin). Se três partes da tela coletam, são três ouvintes no GPS. Esquente uma vez, com `shareIn` ou `stateIn`, e deixe as três ouvirem a mesma transmissão.
