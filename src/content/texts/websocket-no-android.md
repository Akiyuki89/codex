> [!definicao]
>
> O **WebSocket** é uma conexão que começa como HTTP e depois **fica aberta**, com os dois lados podendo enviar mensagens a qualquer momento. O endereço começa com **`wss://`**. Serve para conversa, posição no mapa e placar: tudo o que muda **sem** a pessoa pedir.

> [!analogia] O walkie-talkie com a portaria
>
> Por telefone, para saber se a encomenda chegou, você liga de dez em dez minutos: “chegou?”, “não”, “chegou?”, “não”. Com o **walkie-talkie**, o canal fica aberto, e o porteiro fala quando ela chega. Só que ele gasta **bateria** ligado, e perde o sinal na garagem. Ao voltar do subsolo, você diz: “cheguei, perdi alguma coisa?”.

```animacao
walkie-talkie-com-portaria-kt
```

## A conexão vira um Flow

O OkHttp avisa por [callbacks](/conceitos/callbackflow-em-kotlin). O `callbackFlow` embrulha:

```kotlin Mensagens.kt
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import okhttp3.*

fun OkHttpClient.mensagens(endereco: String): Flow<String> = callbackFlow {
    val ouvinte = object : WebSocketListener() {
        override fun onMessage(webSocket: WebSocket, text: String) {
            trySend(text)
        }
        override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
            webSocket.close(code, null)
            close()
        }
        override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
            close(t)
        }
    }
    val conexao = newWebSocket(Request.Builder().url(endereco).build(), ouvinte)
    awaitClose { conexao.cancel() }
}
```

- `onMessage` entrega cada mensagem ao Flow.
- `onClosing` é a despedida educada: o servidor avisou que vai fechar.
- `onFailure` é a queda. O erro passa adiante, para quem coleta decidir.
- `awaitClose` desliga quando ninguém mais escuta. Saiu da tela, fechou a conexão.

Para enviar, use `conexao.send(texto)`.

## Cair e voltar

Elevador, garagem, troca de antena: a conexão de um celular **vai** cair. O operador `retryWhen` refaz, com uma espera que cresce:

```kotlin Reconecta.kt
import java.io.IOException
import kotlin.time.Duration.Companion.milliseconds
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.retryWhen

fun <T> Flow<T>.comReconexao(): Flow<T> = retryWhen { causa, tentativa ->
    if (causa !is IOException) return@retryWhen false
    val espera = (500L shl tentativa.toInt().coerceAtMost(5)).coerceAtMost(15_000)
    println("  caiu. volto em $espera ms")
    delay(espera.milliseconds)
    true
}
```

O servidor de teste conta dois passos do cachorro e **derruba** a ligação. Na segunda vez, conta o resto e se despede:

```kotlin Usa.kt
import kotlinx.coroutines.runBlocking
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import okhttp3.*

fun main() = runBlocking {
    val servidor = MockWebServer().apply { start() }
    fun conta(vararg textos: String) = object : WebSocketListener() {
        override fun onOpen(webSocket: WebSocket, response: Response) {
            textos.forEach { webSocket.send(it) }
            Thread.sleep(100)
            if ("chegou" in textos) webSocket.close(1000, "fim") else webSocket.cancel()
        }
    }
    servidor.enqueue(MockResponse.Builder().webSocketUpgrade(conta("Rex na praça", "Rex na ponte")).build())
    servidor.enqueue(MockResponse.Builder().webSocketUpgrade(conta("Rex na rua 7", "chegou")).build())

    OkHttpClient().mensagens(servidor.url("/posicao").toString())
        .comReconexao()
        .collect(::println)

    println("fim. conexões abertas: ${servidor.requestCount}")
    servidor.close()
}
```

```text
Rex na praça
Rex na ponte
  caiu. volto em 500 ms
Rex na rua 7
chegou
fim. conexões abertas: 2
```

Quem coleta viu quatro mensagens numa fila só, e nem soube das duas conexões. A contagem do `retryWhen` não volta a zero quando a ligação dá certo, e por isso existe o teto de 15 segundos.

## O que se perde no túnel

O WebSocket **não guarda** mensagens. O que o servidor disse enquanto a ligação estava caída não volta. Resolva em três passos:

1. Cada mensagem tem um número que cresce.
2. O aplicativo grava a última que recebeu.
3. Ao reconectar, primeiro pede por HTTP “o que veio depois da 41?”, e então escuta.

Grave o que chega no [banco](/conceitos/room), e deixe a tela olhar o banco. A mesma tela funciona com a ligação aberta, caída e no avião.

## Saber que caiu

Num túnel, a conexão pode **morrer calada**: nenhum dos lados percebe. Peça ao OkHttp um sinal de vida:

```kotlin Ping.kt
import java.time.Duration
import okhttp3.OkHttpClient

val cliente = OkHttpClient.Builder().pingInterval(Duration.ofSeconds(20)).build()
```

A cada 20 segundos vai um *ping*. Sem resposta até o seguinte, vira `onFailure`, e a reconexão entra em ação. O intervalo curto gasta mais bateria: cada sinal acorda o rádio do aparelho.

## Só enquanto olham

Colete com [`collectAsStateWithLifecycle`](/conceitos/viewmodel-em-kotlin): ao ir para o segundo plano, a coleta para e a ligação fecha. Tentar mantê-la aberta com o aplicativo escondido não funciona: o sistema corta a rede para poupar bateria. Para avisar com o aplicativo fechado, use [notificações push](/conceitos/notificacoes-push-com-firebase-em-kotlin).

| Preciso de | Use |
| --- | --- |
| Conversa, mapa ao vivo, com a tela aberta | WebSocket |
| Só o servidor fala, com a tela aberta | WebSocket, ou SSE, que é mais leve |
| Avisar com o aplicativo fechado | Push |
| Algo que muda a cada hora | Um `GET` ao abrir a tela |

> [!nao] Uma conexão por tela
>
> Se três telas chamam `mensagens()`, são três conexões, cada uma com a sua bateria. Abra uma no repositório e divida com `shareIn` e `WhileSubscribed`, como em [StateFlow e SharedFlow](/conceitos/stateflow-e-sharedflow-em-kotlin).

> [!atencao] O sorteio também vale aqui
>
> Quando o servidor reinicia, **todos** os aparelhos caem no mesmo instante. Se todos esperam exatos 500 ms, voltam juntos e o derrubam de novo. Some uma parte aleatória à espera, como em [novas tentativas](/conceitos/novas-tentativas-e-tempo-limite-em-kotlin).
