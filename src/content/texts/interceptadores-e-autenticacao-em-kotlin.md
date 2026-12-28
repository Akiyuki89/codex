> [!definicao]
>
> Um **interceptador** (*interceptor*) é uma função que fica no caminho de **toda** chamada do OkHttp: recebe o pedido, pode mudá-lo, manda seguir e recebe a resposta. O **`Authenticator`** é uma peça irmã, chamada só quando o servidor responde **401**, “não sei quem é você”. É onde se renova o crachá.

> [!analogia] A cabine de pedágio
>
> Todo carro passa pela **cabine**, e ninguém precisa lembrar de parar em outro lugar. Ali se cola o selo no para-brisa. Se o selo **venceu**, o carro volta, troca no guichê e passa de novo. E, quando chega uma excursão com dez ônibus vencidos, **um** motorista vai ao guichê, e os outros nove usam o selo novo.

```animacao
cabine-de-pedagio-kt
```

## O selo em todo pedido

```kotlin Sessao.kt
interface Sessao {
    val token: String?
    /** Troca o token vencido por um novo. Devolve null se não deu. */
    fun renovar(): String?
}
```

```kotlin PoeToken.kt
import okhttp3.Interceptor
import okhttp3.Request
import okhttp3.Response

fun Request.comToken(token: String) = newBuilder().header("Authorization", "Bearer $token").build()

class PoeToken(private val sessao: Sessao) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val pedido = chain.request()
        val token = sessao.token ?: return chain.proceed(pedido)
        return chain.proceed(pedido.comToken(token))
    }
}
```

- `chain.request()` é o pedido que chegou.
- `chain.proceed(...)` manda seguir e **espera** a resposta.
- `newBuilder()` cria uma cópia. O pedido em si não muda.

*Bearer* quer dizer portador: quem **tem** o token, entra. Por isso ele é tão secreto quanto uma senha.

## O selo vencido

Tokens duram pouco, de propósito. Quando vence, o servidor responde 401:

```kotlin RenovaToken.kt
import okhttp3.Authenticator
import okhttp3.Request
import okhttp3.Response
import okhttp3.Route

class RenovaToken(private val sessao: Sessao) : Authenticator {
    override fun authenticate(route: Route?, response: Response): Request? {
        if (response.priorResponse?.code == 401) return null

        val usado = response.request.header("Authorization")?.removePrefix("Bearer ")
        val novo = synchronized(this) {
            val atual = sessao.token
            if (atual != null && atual != usado) atual else sessao.renovar()
        } ?: return null

        return response.request.comToken(novo)
    }
}
```

Leia as três decisões:

1. **Já tentei uma vez?** `priorResponse` é a resposta anterior. Se ela também foi 401, este já é o segundo. Devolver `null` desiste. Sem isso, um servidor teimoso prende o aplicativo num laço.
2. **Alguém já renovou?** Enquanto este pedido esperava na fila do `synchronized`, outro pode ter trocado o token. Se o atual é diferente do que usei, uso o atual.
3. **Ninguém renovou.** Então sou eu quem vai ao guichê.

## Dez pedidos, uma renovação

```kotlin Usa.kt
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*
import mockwebserver3.*
import okhttp3.OkHttpClient

fun main() = runBlocking {
    val servidor = MockWebServer()
    servidor.dispatcher = object : Dispatcher() {
        override fun dispatch(request: RecordedRequest) =
            MockResponse.Builder().code(if (request.headers["Authorization"] == "Bearer novo") 200 else 401).build()
    }
    servidor.start()

    val renovacoes = AtomicInteger()
    val sessao = object : Sessao {
        @Volatile override var token: String? = "vencido"
        override fun renovar(): String {
            renovacoes.incrementAndGet()
            Thread.sleep(200)
            return "novo".also { token = it }
        }
    }
    val cliente = OkHttpClient.Builder()
        .addInterceptor(PoeToken(sessao))
        .authenticator(RenovaToken(sessao))
        .build()

    val codigos = (1..10).map {
        async(Dispatchers.IO) {
            cliente.newCall(okhttp3.Request.Builder().url(servidor.url("/caes")).build()).execute().use { it.code }
        }
    }.awaitAll()

    println("respostas: $codigos")
    println("renovações: ${renovacoes.get()}")
    servidor.close()
}
```

```text
respostas: [200, 200, 200, 200, 200, 200, 200, 200, 200, 200]
renovações: 1
```

Todos passaram, e quem chamou nem soube que o token tinha vencido. Isso importa mais do que parece: muitos servidores **cancelam** a sessão se o mesmo token de renovação for usado duas vezes, e a pessoa é jogada para a tela de entrada sem motivo.

A chamada de renovação deve usar **outro** cliente, sem este `Authenticator`. Senão, um 401 na renovação pede uma renovação.

## Dois lugares na fila

| | `addInterceptor` | `addNetworkInterceptor` |
| --- | --- | --- |
| Roda | Uma vez por chamada sua | Uma vez por ida à rede |
| Vê resposta do [cache](/conceitos/cache-http-em-kotlin) | Sim | Não |
| Vê redirecionamentos | Só o resultado | Cada um |
| Use para | Token, idioma, versão do aplicativo | Medir a rede, ver o que saiu de verdade |

Entre si, eles rodam na ordem em que foram acrescentados.

## No Ktor

O plugin `Auth` já faz a renovação única:

```kotlin KtorAuth.kt
import io.ktor.client.HttpClient
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.auth.Auth
import io.ktor.client.plugins.auth.providers.BearerTokens
import io.ktor.client.plugins.auth.providers.bearer

fun cliente(ler: suspend () -> BearerTokens?, renovar: suspend (String?) -> BearerTokens?) = HttpClient(OkHttp) {
    install(Auth) {
        bearer {
            loadTokens { ler() }
            refreshTokens { renovar(oldTokens?.refreshToken) }
        }
    }
}
```

> [!nao] Registrar tudo
>
> O `HttpLoggingInterceptor` no nível `BODY` escreve **token, senha e endereço** no Logcat. Ligue-o só na versão de depuração, e mesmo lá use `redactHeader("Authorization")`.

> [!atencao] Mandar o token para o endereço errado
>
> O interceptador atende **todo** pedido daquele cliente. Se o mesmo cliente baixa fotos de outro site, o seu token vai junto para lá. Confira `pedido.url.host` antes de pôr o cabeçalho, ou use um cliente para cada destino. E guarde o token como explica [armazenamento seguro](/conceitos/armazenamento-seguro-em-kotlin).
