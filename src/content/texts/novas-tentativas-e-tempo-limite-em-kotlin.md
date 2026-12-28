> [!definicao]
>
> Rede de celular falha o tempo todo: elevador, túnel, troca de antena. O **tempo limite** (*timeout*) decide **quando desistir**. A **nova tentativa** (*retry*) decide **se e quando** pedir de novo. Mal feitas, elas travam a tela, derrubam o servidor ou cobram duas vezes.

> [!analogia] O telefone ocupado
>
> Deu ocupado. Você não rediscava cem vezes por minuto: espera um pouco, tenta, espera **mais**, tenta. Se cem pessoas ouviram “ocupado” e todas religam **exatamente** em um minuto, dá ocupado de novo, então cada uma espera um tanto diferente. E, se a ligação **caiu no meio** de uma encomenda, antes de repetir você pergunta: “o meu pedido chegou a entrar?”.

```animacao
telefone-ocupado-kt
```

## Os limites do OkHttp

```kotlin Limites.kt
import java.time.Duration
import okhttp3.OkHttpClient

val cliente = OkHttpClient.Builder()
    .connectTimeout(Duration.ofSeconds(10))
    .readTimeout(Duration.ofSeconds(20))
    .callTimeout(Duration.ofSeconds(30))
    .build()
```

| Limite | Conta o tempo de | Padrão |
| --- | --- | --- |
| `connectTimeout` | Abrir a conexão | 10 s |
| `readTimeout` | Silêncio **entre** dois pedaços da resposta | 10 s |
| `writeTimeout` | Silêncio ao enviar | 10 s |
| `callTimeout` | A chamada **inteira** | Sem limite |

A pegadinha é a última linha. Um servidor que manda um byte a cada nove segundos nunca passa do `readTimeout`, e a pessoa espera para sempre. Defina o `callTimeout`.

## O que vale repetir

| Falha | Repetir? |
| --- | --- |
| Sem conexão, tempo esgotado | Sim |
| 500, 502, 503, 504 | Sim. O servidor tropeçou |
| 429, “pedidos demais” | Sim, **depois** do que o cabeçalho `Retry-After` manda |
| 400, 403, 404, 422 | Não. Vai dar o mesmo |
| 401 | Não aqui. É [renovar o token](/conceitos/interceptadores-e-autenticacao-em-kotlin) |

## Esperar cada vez mais

```kotlin Tentar.kt
import java.io.IOException
import kotlin.random.Random
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.delay
import retrofit2.HttpException

private fun Exception.valeRepetir() =
    this is IOException || (this is HttpException && code() in setOf(429, 500, 502, 503, 504))

suspend fun <T> comTentativas(
    vezes: Int = 4,
    inicial: Duration = 500.milliseconds,
    teto: Duration = 8.seconds,
    sorteio: Random = Random,
    bloco: suspend (tentativa: Int) -> T,
): T {
    var espera = inicial
    for (tentativa in 1 until vezes) {
        try {
            return bloco(tentativa)
        } catch (e: Exception) {
            if (!e.valeRepetir()) throw e
        }
        delay(espera * sorteio.nextDouble(0.5, 1.0))
        espera = (espera * 2).coerceAtMost(teto)
    }
    return bloco(vezes)
}
```

- Meio segundo, um, dois, quatro: cada espera **dobra**, até um teto. É o *backoff* exponencial.
- `nextDouble(0.5, 1.0)` tira uma parte sorteada, o ***jitter***. Sem ele, todos os aparelhos que caíram juntos voltam juntos, e derrubam o servidor outra vez.
- A última tentativa fica **fora** do `try`: se falhar, a exceção sobe para quem chamou.
- A `CancellationException` não vale repetir, então é relançada. Se a pessoa saiu da tela, o laço para.

Com o relógio de teste, sem esperar de verdade:

```kotlin Mede.kt
import java.io.IOException
import kotlin.random.Random
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runTest {
    val r = comTentativas(sorteio = Random(7)) { tentativa ->
        println("tentativa $tentativa aos $currentTime ms")
        if (tentativa < 4) throw IOException("caiu") else "chegou"
    }
    println(r)

    try {
        comTentativas { println("pedido inválido, tentativa $it"); throw IllegalArgumentException() }
    } catch (e: IllegalArgumentException) {
        println("desistiu na hora")
    }
}
```

```text
tentativa 1 aos 0 ms
tentativa 2 aos 490 ms
tentativa 3 aos 1264 ms
tentativa 4 aos 2628 ms
chegou
pedido inválido, tentativa 1
desistiu na hora
```

## Repetir sem fazer duas vezes

Buscar a lista dez vezes não muda nada. **Marcar** um passeio, muda. E há um caso cruel: o servidor marcou, e a **resposta** se perdeu no túnel. Para o aplicativo, falhou. Ele tenta de novo, e ficam dois passeios.

A saída é um código único, criado **uma vez** por ação e mandado em **todas** as tentativas. O servidor que já o viu devolve a resposta de antes:

```kotlin Chave.kt
import java.util.UUID
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST

interface PasseiosApi {
    @POST("passeios")
    suspend fun marcar(@Header("Idempotency-Key") chave: String, @Body minutos: Map<String, Int>)
}

suspend fun marcar(api: PasseiosApi, tentar: suspend (suspend () -> Unit) -> Unit) {
    val chave = UUID.randomUUID().toString()
    tentar { api.marcar(chave, mapOf("cao_id" to 7, "minutos" to 30)) }
}
```

A chave nasce **fora** do bloco repetido. Dentro, cada tentativa teria a sua, e não serviria para nada. O servidor precisa colaborar: combine com quem cuida dele.

Operação que dá no mesmo repetida se chama **idempotente**. `GET`, `PUT` e `DELETE` deveriam ser. `POST` não é.

## Quem espera?

- **A pessoa está olhando.** Duas tentativas, uns dez segundos no total, e um botão “Tentar de novo”.
- **Ninguém está olhando.** Entregue ao [WorkManager](/conceitos/workmanager-em-kotlin), que espera a internet voltar, até amanhã se for preciso.

> [!nao] Tentativa em cima de tentativa
>
> O repositório tenta 3 vezes, o ViewModel tenta 3, e o Ktor está com o plugin de repetição ligado em 3. São **27** pedidos por toque. Escolha **uma** camada para repetir. A de dados é a mais indicada.

> [!atencao] Internet lenta não é sem internet
>
> Para a pessoa, vinte segundos olhando um girinho é pior que uma mensagem. Mostre primeiro o que há [guardado no aparelho](/conceitos/aplicativo-offline-primeiro-em-kotlin), e atualize por trás. O tempo limite deixa de ser um susto.
