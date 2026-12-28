> [!definicao]
>
> O **OkHttp** é o cliente que abre a conexão, envia o pedido e lê a resposta. O **Retrofit** fica por cima: você descreve o servidor numa **interface**, com anotações, e ele escreve o código que chama o OkHttp e converte o texto em objetos.

> [!analogia] O interfone do drive-thru
>
> Você fala no **interfone**: “um sanduíche e um suco”. Não entra na cozinha, não sabe quem frita. O pedido segue um **cardápio** com nomes combinados, e o que não está nele não existe. Na janela, sai o saco pronto. O cardápio é a interface do Retrofit. O cabo do interfone, que leva a voz e traz a resposta, é o OkHttp.

```animacao
interfone-do-drive-thru-kt
```

## O cardápio

```kotlin PasseadorApi.kt
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import retrofit2.http.*

@Serializable
data class CaoDto(val id: Int, val nome: String)

@Serializable
data class NovoPasseio(@SerialName("cao_id") val caoId: Int, val minutos: Int)

@Serializable
data class PasseioDto(val id: Int, @SerialName("cao_id") val caoId: Int, val minutos: Int)

interface PasseadorApi {
    @GET("caes")
    suspend fun caes(@Query("bairro") bairro: String? = null): List<CaoDto>

    @GET("caes/{id}")
    suspend fun cao(@Path("id") id: Int): CaoDto

    @POST("passeios")
    suspend fun marcar(@Body passeio: NovoPasseio): PasseioDto

    @DELETE("passeios/{id}")
    suspend fun cancelar(@Path("id") id: Int)
}
```

| Anotação | Põe o valor |
| --- | --- |
| `@Path` | No meio do endereço: `caes/7` |
| `@Query` | Depois do `?`: `caes?bairro=Centro`. Se for `null`, some |
| `@Body` | No corpo, como JSON |
| `@Header` | No cabeçalho |

Não há corpo nas funções. O Retrofit as escreve ao rodar.

## Montar

```kotlin Rede.kt
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.create

fun criarApi(endereco: String, cliente: OkHttpClient = OkHttpClient()): PasseadorApi {
    val json = Json { ignoreUnknownKeys = true }

    return Retrofit.Builder()
        .baseUrl(endereco)
        .client(cliente)
        .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
        .build()
        .create()
}
```

O endereço base **termina com barra**, e os das funções **não começam** com uma. É a regra que mais derruba quem está começando.

O [`Json`](/conceitos/kotlinx-serialization-em-kotlin) com `ignoreUnknownKeys` aceita um campo que o servidor passar a mandar amanhã.

## Usar

```kotlin Usa.kt
import kotlinx.coroutines.runBlocking
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import retrofit2.HttpException

fun main() = runBlocking {
    val servidor = MockWebServer().apply { start() }
    fun responde(codigo: Int, corpo: String = "") =
        servidor.enqueue(MockResponse.Builder().code(codigo).body(corpo).build())

    responde(200, """[{"id":7,"nome":"Rex","cor":"preto"}]""")
    responde(201, """{"id":31,"cao_id":7,"minutos":30}""")
    responde(404)

    val api = criarApi(servidor.url("/v1/").toString())

    println(api.caes(bairro = "Vila Nova"))
    println(api.marcar(NovoPasseio(caoId = 7, minutos = 30)))
    try {
        api.cao(99)
    } catch (e: HttpException) {
        println("falhou com ${e.code()}")
    }

    repeat(3) {
        val pedido = servidor.takeRequest()
        println("${pedido.method} ${pedido.target} ${pedido.body?.utf8().orEmpty()}")
    }
    servidor.close()
}
```

```text
[CaoDto(id=7, nome=Rex)]
PasseioDto(id=31, caoId=7, minutos=30)
falhou com 404
GET /v1/caes?bairro=Vila%20Nova 
POST /v1/passeios {"cao_id":7,"minutos":30}
GET /v1/caes/99 
```

As três últimas linhas são o que **chegou ao servidor**. O espaço de “Vila Nova” virou `%20`, sem você pensar nisso. O `MockWebServer` é um servidor de verdade, na sua máquina, feito para testes.

A função é [suspend](/conceitos/funcoes-suspend-em-kotlin): ela pausa a coroutine, e não a tela. O Retrofit já sai da linha principal. Se a coroutine for cancelada, a chamada também é.

## O que dá errado

| Aconteceu | Vira |
| --- | --- |
| O servidor respondeu 400, 404, 500 | `HttpException`, com `code()` |
| Sem internet, tempo esgotado | `IOException` |
| O JSON não é o combinado | `SerializationException` |

Quem trata é o repositório, como em [erros de ponta a ponta](/conceitos/erros-de-ponta-a-ponta-em-kotlin). Se precisa dos cabeçalhos da resposta, devolva `Response<CaoDto>`: aí o 404 não lança, e você confere `isSuccessful`.

## Antes do primeiro pedido

- No [manifesto](/conceitos/manifesto-e-permissoes-em-kotlin): `<uses-permission android:name="android.permission.INTERNET" />`.
- O Android **recusa** `http://` por padrão. Use `https://`, mesmo em teste.
- Do emulador, o seu computador é o `10.0.2.2`, e não `localhost`: lá dentro, `localhost` é o próprio emulador.

> [!nao] Um cliente por chamada
>
> Cada `OkHttpClient()` cria as próprias conexões e threads. Dez deles são dez conexões seguras abertas do zero, a parte mais lenta. Crie **um**, como `@Singleton`. Se uma chamada precisa de outro tempo limite, faça `cliente.newBuilder().readTimeout(...).build()`: o novo divide as conexões com o primeiro.

> [!atencao] Interface por assunto
>
> Quando a API passa de vinte funções, separe: `CaesApi`, `PasseiosApi`, `ContaApi`. O mesmo objeto `Retrofit` cria todas. Cada repositório recebe só a sua, e o teste fica menor.
