> [!definicao]
>
> O **Ktor Client** é um cliente HTTP da JetBrains, escrito em Kotlin. Ele vem **quase vazio**: você instala *plugins* para JSON, tempo limite, autenticação e registro. Por baixo, um **motor** (*engine*) faz a conexão, e ele muda conforme a plataforma: OkHttp no Android, o da Apple no iPhone.

> [!analogia] A bicicleta montada peça a peça
>
> A bicicleta da loja vem pronta: bagageiro, campainha, para-lama. A outra, você **monta**: escolhe o quadro e põe só o que vai usar. Quem corre não leva bagageiro. Quem entrega, põe dois. E, para andar na areia, troca-se a **roda**, e o resto continua. No Ktor, os plugins são os acessórios, e o motor é a roda.

```animacao
bicicleta-montada-kt
```

## Montar o cliente

```kotlin Cliente.kt
import io.ktor.client.HttpClient
import io.ktor.client.engine.okhttp.OkHttp
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

fun criarCliente(endereco: String) = HttpClient(OkHttp) {
    expectSuccess = true

    install(ContentNegotiation) {
        json(Json { ignoreUnknownKeys = true })
    }
    install(HttpTimeout) {
        requestTimeoutMillis = 15_000
    }
    defaultRequest {
        url(endereco)
        contentType(ContentType.Application.Json)
    }
}
```

| Peça | Faz |
| --- | --- |
| `ContentNegotiation` | Converte JSON em objeto e de volta |
| `HttpTimeout` | Desiste depois de um tempo |
| `defaultRequest` | O que se repete em toda chamada |
| `Auth` | Põe e renova o token |
| `HttpRequestRetry` | [Tenta de novo](/conceitos/novas-tentativas-e-tempo-limite-em-kotlin) |
| `Logging` | Escreve os pedidos no registro |

## Chamar

Não há interface nem anotação. Cada chamada é uma função comum:

```kotlin CaesRemotos.kt
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.*
import kotlinx.serialization.Serializable

@Serializable
data class Cao(val id: Int, val nome: String)

class CaesRemotos(private val cliente: HttpClient) {
    suspend fun todos(bairro: String): List<Cao> =
        cliente.get("caes") { parameter("bairro", bairro) }.body()

    suspend fun um(id: Int): Cao = cliente.get("caes/$id").body()

    suspend fun criar(cao: Cao): Cao = cliente.post("caes") { setBody(cao) }.body()
}
```

`body()` descobre o tipo pelo que você pediu à esquerda: `List<Cao>`, `Cao`.

```kotlin Usa.kt
import io.ktor.client.plugins.ClientRequestException
import kotlinx.coroutines.runBlocking
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer

fun main() = runBlocking {
    val servidor = MockWebServer().apply { start() }
    fun responde(codigo: Int, corpo: String) = servidor.enqueue(
        MockResponse.Builder().code(codigo).body(corpo).addHeader("Content-Type", "application/json").build()
    )
    responde(200, """[{"id":7,"nome":"Rex"}]""")
    responde(201, """{"id":8,"nome":"Bia"}""")
    responde(404, """{"erro":"não existe"}""")

    val caes = CaesRemotos(criarCliente(servidor.url("/v1/").toString()))

    println(caes.todos("Centro"))
    println(caes.criar(Cao(0, "Bia")))
    try {
        caes.um(99)
    } catch (e: ClientRequestException) {
        println("falhou com ${e.response.status}")
    }
    servidor.close()
}
```

```text
[Cao(id=7, nome=Rex)]
Cao(id=8, nome=Bia)
falhou com 404 Client Error
```

## O silêncio do 404

Sem `expectSuccess = true`, o Ktor **não** lança nada num 404. O erro aparece uma linha depois, ao tentar ler o corpo como se fosse um cão:

```kotlin Silencio.kt
import io.ktor.client.HttpClient
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.http.*
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val motorDeMentira = MockEngine {
        respond(
            """{"erro":"não existe"}""",
            HttpStatusCode.NotFound,
            headersOf(HttpHeaders.ContentType, "application/json"),
        )
    }
    val cliente = HttpClient(motorDeMentira) { install(ContentNegotiation) { json() } }

    try {
        println(CaesRemotos(cliente).um(99))
    } catch (e: Exception) {
        println(e::class.simpleName)
    }
}
```

```text
JsonConvertException
```

Um erro de **conversão**, para um problema que era **não encontrado**. Quem lê o relatório procura no lugar errado. Ligue o `expectSuccess`, ou confira `response.status` sempre.

O `MockEngine` é outra vantagem: ele troca o motor inteiro por uma função, e o teste não abre conexão nenhuma.

## Ktor ou Retrofit?

| | Ktor | Retrofit |
| --- | --- | --- |
| Você descreve a API com | Funções comuns | Interface anotada |
| Roda em | Android, iPhone, servidor, navegador | Android e servidor |
| 404 | Só lança com `expectSuccess` | Lança |
| Exemplos e vagas | Menos | Muitos |

Os dois são ótimos. Se o código vai ser [compartilhado com o iPhone](/conceitos/kotlin-multiplatform), é o Ktor. Num aplicativo só de Android, com equipe que já conhece o Retrofit, não há por que trocar.

> [!nao] Criar e esquecer
>
> O cliente guarda conexões e threads. Crie **um** e mantenha pela vida do aplicativo. Num programa curto, feche com `cliente.close()`, ou use `cliente.use { }`. Sem isso, o programa pode não terminar.

> [!atencao] O mesmo Ktor do outro lado
>
> Ktor também é um servidor. Um projeto em Kotlin dos dois lados pode ter um módulo só com as classes `@Serializable`, usado pelo aplicativo **e** pelo servidor. Renomear um campo quebra a compilação dos dois ao mesmo tempo, que é o melhor momento para descobrir.
