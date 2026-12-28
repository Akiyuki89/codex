> [!definicao]
>
> **Sincronizar** é fazer o servidor ficar com a mesma lista de pontos que o celular tem, com uma rede que falha no meio. O pedido pode sumir na ida. A **resposta** pode sumir na volta, e aí o celular não sabe se o servidor recebeu. Os dois casos parecem iguais para quem enviou.

> [!analogia] A novela contada por telefone
>
> Sua tia perdeu a novela e liga para você contar. A ligação cai toda hora. Se cada vez você recomeçasse do capítulo um, ninguém aguentaria. Se continuasse de onde **você** acha que parou, ela perderia um pedaço. O jeito é ela dizer: “parei no **capítulo 32**”. Repetiu um trecho? Ela diz “esse eu já sei” e pede o próximo.

```animacao
novela-por-telefone-kt
```

## O que viaja

```kotlin contrato/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
    alias(libs.plugins.kotlin.serialization)
}

dependencies { api(libs.serialization.json) }
```

```kotlin contrato/src/main/kotlin/Contrato.kt
package br.com.passeador.contrato

import kotlinx.serialization.Serializable

const val PONTOS_POR_LOTE = 500

/** Pontos em sequência. [desde] é o número do primeiro; [pontos] são os bytes compactos em Base64. */
@Serializable data class Lote(val desde: Int, val pontos: String)

/** O número do próximo ponto que a central espera. Vale como recibo de todos os anteriores. */
@Serializable data class Recibo(val proximo: Int)

@Serializable data class Fechamento(val cao: String, val total: Int)
@Serializable data class ContaFechada(val metros: Int, val minutos: Int, val centavos: Int)

@Serializable data class Entrada(val email: String, val senha: String)
@Serializable data class Renovacao(val renovacao: String)
@Serializable data class ParDeFichas(val acesso: String, val renovacao: String)

@Serializable data class Erro(val erro: String)
```

São mensagens pequenas. A que resolve tudo é o **`Recibo`**. Ele não diz “recebi este lote”. Diz “o próximo que eu espero é o 1.500”, e isso vale por todos os anteriores.

| O celular manda | O servidor tem | Resposta |
| --- | --- | --- |
| do 500 ao 999 | até o 499 | 200, próximo é o 1.000 |
| do 500 ao 999, **outra vez** | até o 999 | 200, próximo é o 1.000 |
| do 500 ao 999 | até o 699 | 200, próximo é o 1.000. Aproveitou do 700 em diante |
| do 1.000 ao 1.499 | até o 699 | **409**, próximo é o 700 |

O 409 quer dizer “falta um pedaço antes desse”. Não é uma falha: é a tia dizendo o capítulo.

## O carteiro

```kotlin aplicacao/src/main/kotlin/Carteiro.kt
package br.com.passeador.aplicacao

import java.io.IOException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

enum class Entrega { TUDO_CERTO, TENTAR_DEPOIS, PRECISA_ENTRAR, RECUSADA }

class Carteiro(
    private val diario: Diario,
    private val central: Central,
    private val pontosPorLote: Int,
) {
    private val vez = Mutex() // o serviço e o WorkManager podem chamar ao mesmo tempo

    suspend fun entregar(): Entrega = vez.withLock {
        var resultado = Entrega.TUDO_CERTO
        for (passeio in diario.aEnviar()) {
            try {
                entregar(passeio)
            } catch (_: IOException) {
                return Entrega.TENTAR_DEPOIS
            } catch (_: PrecisaEntrar) {
                return Entrega.PRECISA_ENTRAR
            } catch (_: Recusado) {
                resultado = Entrega.RECUSADA // este não vai, mas os outros não têm culpa
            }
        }
        resultado
    }

    private suspend fun entregar(passeio: Passeio) {
        var enviados = passeio.enviados
        var recuos = 0
        while (true) {
            val lote = diario.ler(passeio.id, enviados, pontosPorLote)
            if (lote.isEmpty() && !passeio.encerrado) return
            val proximo = if (lote.isNotEmpty()) {
                central.entregar(passeio.id, enviados, lote)
            } else when (val r = central.fechar(passeio, enviados)) {
                is Fechou.Certo -> return diario.guardarConta(passeio.id, r.conta)
                is Fechou.Falta -> r.proximo
            }
            if (proximo <= enviados && ++recuos > 3) throw Recusado("a central não sai do ponto $proximo")
            enviados = proximo // quem manda é o recibo, e não o que achamos ter enviado
            diario.confirmar(passeio.id, enviados)
        }
    }
}
```

O que olhar:

- **`enviados = proximo`.** O carteiro obedece ao recibo, mesmo que ele mande **voltar**. Se o servidor perdeu os dados e responde zero, tudo vai de novo.
- **`recuos`** é o freio. Um servidor com defeito que responda sempre zero prenderia o carteiro em um círculo.
- **O `Mutex`** deixa um entregar por vez. O serviço e o WorkManager podem chamar juntos, e isso não estraga nada, mas gastaria rede dobrada.
- **`Recusado` não para a fila.** Um passeio com problema não pode segurar os outros.

## A central

O servidor guarda os passeios em um **livro**:

```kotlin servidor/src/main/kotlin/Livro.kt
package br.com.passeador.servidor

import br.com.passeador.dominio.*
import java.util.concurrent.ConcurrentHashMap

const val PONTOS_POR_PASSEIO = 50_000 // umas catorze horas, a um ponto por segundo

/** Faltam pontos antes do que chegou. [proximo] diz de onde recomeçar. */
class Buraco(val proximo: Int) : Exception()
class NaoAchei : Exception()

/** Os passeios que a central já recebeu. Aqui ficam na memória; em produção, num banco. */
class Livro {
    private class Registro(val dono: String) {
        val pontos = ArrayList<Ponto>()
        var andamento = Andamento()
        var conta: Conta? = null
    }

    private val registros = ConcurrentHashMap<String, Registro>()

    fun receber(dono: String, id: String, desde: Int, pontos: List<Ponto>): Int {
        require(desde >= 0) { "número negativo" }
        val r = registros.computeIfAbsent(id) { Registro(dono) }
        if (r.dono != dono) throw NaoAchei()
        synchronized(r) { // dois lotes do mesmo passeio, um de cada vez
            if (desde > r.pontos.size) throw Buraco(r.pontos.size)
            val novos = pontos.drop(r.pontos.size - desde) // o que já temos é repetição
            if (novos.isEmpty()) return r.pontos.size
            require(r.conta == null) { "o passeio já foi fechado" }
            require(r.pontos.size + novos.size <= PONTOS_POR_PASSEIO) { "passeio longo demais" }
            for (p in novos) { r.pontos += p; r.andamento += p }
            return r.pontos.size
        }
    }

    fun fechar(dono: String, id: String, total: Int): Conta {
        val r = registros.computeIfAbsent(id) { Registro(dono) }
        if (r.dono != dono) throw NaoAchei()
        synchronized(r) {
            r.conta?.let { return it } // pedido repetido, mesma resposta
            if (r.pontos.size != total) throw Buraco(r.pontos.size)
            return r.andamento.conta().also { r.conta = it }
        }
    }

    fun pontos(id: String): List<Ponto> = registros[id]?.let { synchronized(it) { it.pontos.toList() } }.orEmpty()
}
```

- **`drop`** joga fora o que já está lá. É a frase “esse eu já sei”, em código.
- **`total`** protege a conta. O celular diz quantos pontos o passeio tem, e o servidor só fecha se tiver todos. Faltou? Responde com o buraco, e o carteiro completa.
- **O valor não vem do celular.** Um aplicativo pode ser adulterado. O servidor soma os pontos com o mesmo `Andamento` e chega ao preço sozinho.
- **Fechar duas vezes** devolve a mesma conta. Essa resposta também se perde.

As rotas, com o login, estão no [próximo artigo](/conceitos/pegadas-com-kotlin-seguranca).

## A rede, do lado do celular

```kotlin dados/src/main/kotlin/CentralNaRede.kt
package br.com.passeador.dados

import br.com.passeador.aplicacao.*
import br.com.passeador.contrato.*
import br.com.passeador.dominio.*
import io.ktor.client.HttpClient
import io.ktor.client.HttpClientConfig
import io.ktor.client.call.NoTransformationFoundException
import io.ktor.client.call.body
import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.auth.Auth
import io.ktor.client.plugins.auth.authProvider
import io.ktor.client.plugins.auth.providers.*
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.client.statement.HttpResponse
import io.ktor.http.*
import io.ktor.serialization.ContentConvertException
import io.ktor.serialization.kotlinx.json.json
import java.io.IOException
import java.util.Base64

class CentralNaRede(private val http: HttpClient) : Central {
    override suspend fun entregar(id: String, desde: Int, pontos: List<Ponto>): Int {
        val resposta = http.post("passeios/$id/pontos") {
            setBody(Lote(desde, Base64.getEncoder().encodeToString(pontos.compactar())))
        }
        // 409 quer dizer "falta um pedaço antes desse", e traz o mesmo recibo
        if (resposta.status != HttpStatusCode.Conflict) resposta.conferir()
        return resposta.ler<Recibo>().proximo
    }

    override suspend fun fechar(passeio: Passeio, total: Int): Fechou {
        val resposta = http.post("passeios/${passeio.id}/fechar") { setBody(Fechamento(passeio.cao, total)) }
        if (resposta.status == HttpStatusCode.Conflict) return Fechou.Falta(resposta.ler<Recibo>().proximo)
        resposta.conferir()
        val conta = resposta.ler<ContaFechada>()
        return Fechou.Certo(Conta(conta.metros, conta.minutos, conta.centavos))
    }
}

class SessaoNaRede(private val http: HttpClient, private val cofre: Cofre) {
    suspend fun entrar(email: String, senha: String) {
        val resposta = http.post("entrar") { setBody(Entrada(email, senha)) }
        resposta.conferir()
        val par = resposta.ler<ParDeFichas>()
        cofre.guardar(Fichas(par.acesso, par.renovacao))
        http.authProvider<BearerAuthProvider>()?.clearToken() // esquece as fichas da sessão anterior
    }
}

/** Traduz o status para as três coisas que o aplicativo sabe tratar. */
private fun HttpResponse.conferir() {
    when {
        status.isSuccess() -> return
        status == HttpStatusCode.Unauthorized -> throw PrecisaEntrar()
        status == HttpStatusCode.TooManyRequests || status.value >= 500 -> throw IOException("a central respondeu $status")
        else -> throw Recusado("a central respondeu $status")
    }
}

/** O Wi-Fi do shopping responde 200 com uma página de "aceite os termos". Para nós, isso é falta de rede. */
private suspend inline fun <reified T> HttpResponse.ler(): T = try {
    body<T>()
} catch (e: ContentConvertException) {
    throw IOException("resposta estragada", e)
} catch (e: NoTransformationFoundException) {
    throw IOException("isto não veio da central", e)
}

fun clienteDaCentral(motor: HttpClientEngine, endereco: String, cofre: Cofre) =
    HttpClient(motor) { daCentral(endereco, cofre) }

fun HttpClientConfig<*>.daCentral(endereco: String, cofre: Cofre) {
    install(ContentNegotiation) { json() }
    install(HttpTimeout) {
        connectTimeoutMillis = 10_000
        requestTimeoutMillis = 30_000
    }
    defaultRequest {
        url("$endereco/")
        contentType(ContentType.Application.Json)
    }
    install(Auth) {
        bearer {
            loadTokens { cofre.ler()?.let { BearerTokens(it.acesso, it.renovacao) } }
            sendWithoutRequest { "passeios" in it.url.pathSegments } // sem isto, cada pedido iria duas vezes
            refreshTokens {
                val velha = cofre.ler()?.renovacao ?: return@refreshTokens null
                val resposta = client.post("renovar") {
                    markAsRefreshTokenRequest()
                    setBody(Renovacao(velha))
                }
                if (resposta.status == HttpStatusCode.Unauthorized) {
                    cofre.guardar(null) // a sessão acabou de vez: a tela vai pedir a senha
                    return@refreshTokens null
                }
                resposta.conferir()
                val par = resposta.ler<ParDeFichas>()
                cofre.guardar(Fichas(par.acesso, par.renovacao)) // no disco antes de usar
                BearerTokens(par.acesso, par.renovacao)
            }
        }
    }
}
```

O `conferir` traduz números de HTTP para as três falhas que a [porta](/conceitos/pegadas-com-kotlin-arquitetura) conhece. Daqui para dentro, ninguém mais fala em 503. O `ler` cuida de um caso traiçoeiro: o Wi-Fi do shopping, que responde “200, tudo certo” com a página de aceitar os termos. Sem ele, um erro desconhecido subiria até o serviço e derrubaria a gravação. O bloco `install(Auth)` também fica para o próximo artigo.

## Quando entregar

Durante o passeio, o serviço chama o carteiro a cada **cinco minutos**. Assim, se o celular cair no lago, quase tudo já está salvo. Depois do passeio, quem cuida é o [WorkManager](/conceitos/workmanager-em-kotlin):

```kotlin app/src/main/kotlin/EntregaWorker.kt
package br.com.passeador

import android.content.Context
import androidx.work.*
import br.com.passeador.aplicacao.Entrega
import java.util.concurrent.TimeUnit

class EntregaWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result =
        when ((applicationContext as Passeador).montagem.carteiro.entregar()) {
            Entrega.TUDO_CERTO -> Result.success()
            Entrega.TENTAR_DEPOIS -> Result.retry()
            Entrega.PRECISA_ENTRAR, Entrega.RECUSADA -> Result.failure()
        }

    companion object {
        /** REPLACE pode cortar uma entrega no meio. Tudo bem: a próxima começa pelo último recibo. */
        fun pedir(context: Context) {
            val pedido = OneTimeWorkRequestBuilder<EntregaWorker>()
                .setConstraints(Constraints(requiredNetworkType = NetworkType.CONNECTED))
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build()
            WorkManager.getInstance(context).enqueueUniqueWork("entrega", ExistingWorkPolicy.REPLACE, pedido)
        }
    }
}
```

- **`CONNECTED`** espera haver internet, mesmo que seja amanhã, mesmo com o aplicativo fechado.
- **`retry`** tenta de novo com espera crescente: trinta segundos, um minuto, dois.
- **`REPLACE`** cancela a entrega em andamento e começa outra. Em outro projeto, seria perigoso. Aqui, repetir não estraga nada.

## Provar

```kotlin aplicacao/src/test/kotlin/GravadorTest.kt
fun `resposta perdida não repete ponto`() = runTest {
    comPontos(12)
    val central = CentralDeTeste(perderResposta = 1)
    val carteiro = Carteiro(diario, central, pontosPorLote = 5)
    assertEquals(Entrega.TENTAR_DEPOIS, carteiro.entregar())
    assertEquals(Entrega.TUDO_CERTO, carteiro.entregar())
    assertEquals(List(12, ::ponto), central.pontos)
    assertEquals(listOf(0, 0, 5, 10), central.pedidos)
}
```

A última linha mostra o preço da dúvida: o lote zero foi **duas vezes**, e o servidor ficou com doze pontos, e não com dezessete.

```kotlin servidor/src/test/kotlin/CentralTest.kt
fun `lote repetido ou sobreposto não duplica, e buraco é avisado`() = prova { pedir ->
    val ana = portaria.entrar("ana@x.com", "segredo")!!.acesso
    assertEquals(5, pedir("/passeios/p/pontos", ana, lote(0, 5)).body<Recibo>().proximo)
    assertEquals(5, pedir("/passeios/p/pontos", ana, lote(0, 5)).body<Recibo>().proximo)
    assertEquals(8, pedir("/passeios/p/pontos", ana, lote(3, 5)).body<Recibo>().proximo)
    val buraco = pedir("/passeios/p/pontos", ana, lote(20, 5))
    assertEquals(HttpStatusCode.Conflict, buraco.status)
    assertEquals(8, buraco.body<Recibo>().proximo)
    assertEquals(List(8) { it * 1_000L }, livro.pontos("p").map { it.quando })
}
```

O teste pesado é o **caos**, que mistura tudo, no [último artigo](/conceitos/pegadas-com-kotlin-desempenho-e-entrega).

> [!nao] Marcar como enviado antes de mandar
>
> `diario.confirmar()` e depois `http.post()`. Se o aplicativo morrer entre as duas linhas, o diário diz que foi, e ninguém nunca mais manda. Primeiro o recibo, depois a marca. O contrário só custa uma repetição.

> [!atencao] Um celular por passeio
>
> O número do ponto só faz sentido porque **um** aparelho grava cada passeio. Se dois celulares gravassem o mesmo, haveria dois pontos número 40, e o servidor ficaria com o que chegou primeiro. Para isso, leia sobre [conflitos](/conceitos/sincronizacao-e-conflitos-em-kotlin).
