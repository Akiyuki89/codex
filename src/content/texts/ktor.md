> [!definicao]
>
> O **Ktor** é uma biblioteca da JetBrains para fazer **servidores** e clientes web em Kotlin. Do lado do servidor, você descreve os endereços que ele atende e instala só os recursos que quer: JSON, login, limite de pedidos. Tudo sobre [coroutines](/conceitos/o-que-sao-coroutines-em-kotlin).

> [!analogia] O food truck
>
> Um **food truck** sai da oficina só com rodas e balcão. Quem vende pastel pede uma **fritadeira**. Quem vende suco, uma **geladeira**. Nada vem de brinde, e nada ocupa espaço à toa. Em troca, é você quem lembra de pedir o extintor.

```animacao
food-truck-kt
```

## O que vamos servir

O Passeador precisa de uma API para guardar os passeios. A regra fica numa classe comum, sem nada de Ktor:

```kotlin Agenda.kt
import java.util.concurrent.ConcurrentSkipListMap
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.serialization.Serializable

@Serializable
data class NovoPasseio(val cao: String, val minutos: Int)

@Serializable
data class Passeio(val id: Int, val cao: String, val minutos: Int)

class Agenda {
    private val passeios = ConcurrentSkipListMap<Int, Passeio>()
    private val proximoId = AtomicInteger(1)

    fun todos(): List<Passeio> = passeios.values.toList()
    fun achar(id: Int): Passeio? = passeios[id]
    fun marcar(novo: NovoPasseio): Passeio {
        require(novo.cao.isNotBlank()) { "diga o nome do cão" }
        require(novo.minutos in 10..180) { "o passeio vai de 10 a 180 minutos" }
        val passeio = Passeio(proximoId.getAndIncrement(), novo.cao, novo.minutos)
        passeios[passeio.id] = passeio
        return passeio
    }
}
```

- **`@Serializable`** deixa o objeto virar JSON, e voltar.
- O mapa é **concorrente** e o contador é **atômico**, porque vários pedidos chegam ao mesmo tempo. Num projeto de verdade, aqui entra o [banco](/conceitos/banco-de-dados-com-exposed-em-kotlin).
- **`require`** recusa o que não faz sentido.

## O servidor

```kotlin Servidor.kt
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.*
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.BadRequestException
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.statuspages.StatusPages
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.*
import io.ktor.server.util.getValue
import kotlinx.serialization.Serializable

@Serializable
data class Aviso(val erro: String)

fun main() {
    val porta = System.getenv("PORT")?.toInt() ?: 8080
    embeddedServer(Netty, port = porta, host = "127.0.0.1") { passeador(Agenda()) }.start(wait = true)
}

fun Application.passeador(agenda: Agenda) {
    install(ContentNegotiation) { json() }
    install(StatusPages) {
        exception<IllegalArgumentException> { call, causa ->
            call.respond(HttpStatusCode.UnprocessableEntity, Aviso(causa.message ?: "dados inválidos"))
        }
        exception<BadRequestException> { call, _ ->
            call.respond(HttpStatusCode.BadRequest, Aviso("não entendi o pedido"))
        }
    }
    routing {
        route("/passeios") {
            get { call.respond(agenda.todos()) }
            post {
                val passeio = agenda.marcar(call.receive<NovoPasseio>())
                call.respond(HttpStatusCode.Created, passeio)
            }
            get("/{id}") {
                val id: Int by call.parameters
                val passeio = agenda.achar(id)
                if (passeio == null) call.respond(HttpStatusCode.NotFound, Aviso("não achei o passeio $id"))
                else call.respond(passeio)
            }
        }
    }
}
```

De cima para baixo:

- **`embeddedServer`** liga o servidor dentro do seu programa. O **Netty** é o motor, que cuida da rede. Há outros, como o CIO, todo em Kotlin.
- **`127.0.0.1`** aceita pedidos só deste computador. Num contêiner, use `0.0.0.0`.
- **`install`** é a encomenda da oficina. O `ContentNegotiation` traduz JSON. O `StatusPages` transforma erros em respostas.
- **`routing`** é o cardápio: endereço e verbo de um lado, o que fazer do outro.
- **`call`** é a conversa em andamento. `call.receive` lê o pedido, e `call.respond` devolve.

Repare que `Application.passeador` é uma [função de extensão](/conceitos/funcoes-de-extensao-em-kotlin), e a `Agenda` chega pronta por parâmetro. É isso que torna o teste fácil.

```kotlin build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
    application
}

dependencies {
    implementation(platform("io.ktor:ktor-bom:3.6.3"))
    implementation("io.ktor:ktor-server-netty")
    implementation("io.ktor:ktor-server-content-negotiation")
    implementation("io.ktor:ktor-serialization-kotlinx-json")
    implementation("io.ktor:ktor-server-status-pages")
    implementation("ch.qos.logback:logback-classic:1.6.10")
    testImplementation("io.ktor:ktor-server-test-host")
    testImplementation(kotlin("test"))
}
```

O **BOM** é a lista de versões que combinam: com ele, as outras linhas não precisam de número.

## Conversar com ele

```bash Terminal
curl -X POST localhost:8080/passeios -H 'Content-Type: application/json' -d '{"cao":"Rex","minutos":40}'
curl localhost:8080/passeios/1
curl localhost:8080/passeios/9
curl -X POST localhost:8080/passeios -H 'Content-Type: application/json' -d '{"cao":"Rex","minutos":400}'
curl localhost:8080/passeios/abc
```

Cada resposta, com o código HTTP no fim:

```text
{"id":1,"cao":"Rex","minutos":40} [201]
{"id":1,"cao":"Rex","minutos":40} [200]
{"erro":"não achei o passeio 9"} [404]
{"erro":"o passeio vai de 10 a 180 minutos"} [422]
{"erro":"não entendi o pedido"} [400]
```

O último é mérito de `val id: Int by call.parameters`: `abc` não vira número, o Ktor lança `BadRequestException`, e o `StatusPages` responde. Não há `if` para isso em rota nenhuma.

## Testar sem abrir porta

```kotlin PasseiosTest.kt
import io.ktor.client.request.*
import io.ktor.client.statement.bodyAsText
import io.ktor.http.*
import io.ktor.server.testing.testApplication
import kotlin.test.Test
import kotlin.test.assertEquals

class PasseiosTest {
    @Test
    fun `marca um passeio e devolve com id`() = testApplication {
        application { passeador(Agenda()) }

        val resposta = client.post("/passeios") {
            contentType(ContentType.Application.Json)
            setBody("""{"cao":"Rex","minutos":40}""")
        }

        assertEquals(HttpStatusCode.Created, resposta.status)
        assertEquals("""{"id":1,"cao":"Rex","minutos":40}""", resposta.bodyAsText())
    }

    @Test
    fun `passeio de tres horas e meia e recusado`() = testApplication {
        application { passeador(Agenda()) }

        val resposta = client.post("/passeios") {
            contentType(ContentType.Application.Json)
            setBody("""{"cao":"Rex","minutos":210}""")
        }

        assertEquals(HttpStatusCode.UnprocessableEntity, resposta.status)
    }
}
```

```text
PasseiosTest > marca um passeio e devolve com id() PASSED
PasseiosTest > passeio de tres horas e meia e recusado() PASSED
```

**`testApplication`** monta o servidor na memória e dá um `client` ligado nele. Cada teste começa com uma `Agenda` nova, e por isso um não suja o outro.

## Não prenda a coroutine

O Ktor atende muitos pedidos com **poucas threads**. Isso funciona enquanto ninguém fica parado segurando uma. Uma consulta de banco por JDBC, que é a forma comum em Java, **bloqueia**. Leve-a para outro lugar:

```kotlin Dentro de uma rota
get("/resumo") {
    val resumo = withContext(Dispatchers.IO) { agenda.resumoDoBanco() }
    call.respond(resumo)
}
```

Sem o [`withContext`](/conceitos/dispatchers-em-kotlin), algumas consultas lentas travam até as rotas que não usam o banco.

## O extintor

O food truck sai sem extintor. Antes de abrir para a rua, instale:

| Peça | Para quê |
| --- | --- |
| `Authentication` | Saber quem está pedindo |
| `RateLimit` | Limitar pedidos por pessoa ou por endereço |
| `RequestBodyLimit` | Recusar corpo grande demais |
| `CallLogging` | Registrar o que chegou, com um código por pedido |
| `CORS` | Dizer quais sites podem chamar a API pelo navegador |

> [!nao] Devolver a mensagem da exceção
>
> O nosso `StatusPages` devolve `causa.message`, e só faz isso para os `require` que **nós** escrevemos. Para uma exceção qualquer, a mensagem pode trazer o nome da tabela ou o caminho do servidor. Registre-a no log e responda “algo deu errado”.

> [!atencao] Ktor ou Spring Boot?
>
> Ktor quando se quer algo pequeno, que liga rápido, tudo em Kotlin e nas suas mãos. [Spring Boot](/conceitos/spring-boot-com-kotlin) quando se quer o caminho pronto, com integração para quase tudo e muita gente que já conhece. Os dois rodam bem em Kotlin, e a sua `Agenda` serve nos dois.
