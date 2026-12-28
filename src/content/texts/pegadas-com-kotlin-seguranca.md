> [!definicao]
>
> Um **login** troca a senha por **fichas** (*tokens*). A **ficha de acesso** vai em cada pedido e vence logo. A **ficha de renovação** serve só para pedir outra de acesso. Assim, a senha não fica no celular, e uma ficha roubada tem vida curta.

> [!analogia] A senha da ronda
>
> No quartel, a sentinela pergunta a senha, e ela **muda a cada ronda**. Quem chega com a senha de ontem não é só alguém distraído. Pode ser alguém que ouviu a conversa. A sentinela não discute: **toca o alarme**, e todas as senhas são trocadas. Só há um cuidado: se o soldado não ouviu a senha nova, porque ventava, deixam-no perguntar de novo.

```animacao
senha-da-ronda-kt
```

## A portaria

```kotlin servidor/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
    application
}

dependencies {
    implementation(project(":dominio"))
    implementation(project(":contrato"))
    api(libs.ktor.server.netty)
    implementation(libs.ktor.server.auth)
    implementation(libs.ktor.server.content)
    implementation(libs.ktor.server.status)
    implementation(libs.ktor.json)
    runtimeOnly(libs.logback)
    testImplementation(libs.ktor.server.test)
    testImplementation(libs.ktor.client.content)
}

application { mainClass = "br.com.passeador.servidor.MainKt" }
```

```kotlin servidor/src/main/kotlin/Portaria.kt
package br.com.passeador.servidor

import br.com.passeador.contrato.ParDeFichas
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import java.util.concurrent.ConcurrentHashMap
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

private const val MINUTO = 60_000L
private const val ACESSO = 15 * MINUTO
private const val RENOVACAO = 30 * 24 * 60 * MINUTO

class Portaria(private val voltas: Int = 600_000, private val agora: () -> Long = System::currentTimeMillis) {
    private class Senha(val sal: ByteArray, val resumo: ByteArray)

    /** Uma entrada num aparelho. Guarda o resumo das fichas, nunca as fichas. */
    private class Sessao(val dono: String) {
        var acesso = ByteArray(0)
        var acessoVence = 0L
        var renovacao = ByteArray(0)
        var renovacaoVence = 0L
        var anterior: ByteArray? = null // vale até a primeira vez que a nova aparecer
    }

    private val sorte = SecureRandom()
    private val senhas = ConcurrentHashMap<String, Senha>()
    private val sessoes = ConcurrentHashMap<String, Sessao>()
    private val ninguem = novaSenha(texto(16))

    fun cadastrar(email: String, senha: String) { senhas[email] = novaSenha(senha) }

    fun entrar(email: String, senha: String): ParDeFichas? {
        val guardada = senhas[email] ?: ninguem // quem não existe custa o mesmo tempo
        val confere = MessageDigest.isEqual(guardada.resumo, moer(senha, guardada.sal))
        if (!confere || guardada === ninguem) return null
        val id = texto(16)
        val sessao = Sessao(email)
        sessoes[id] = sessao
        return synchronized(sessao) { novoPar(id, sessao) }
    }

    fun quemE(ficha: String): String? {
        val (_, sessao) = achar(ficha) ?: return null
        synchronized(sessao) {
            if (!ficha.bate(sessao.acesso) || agora() > sessao.acessoVence) return null
            sessao.anterior = null // o par novo chegou ao aparelho
            return sessao.dono
        }
    }

    fun renovar(ficha: String): ParDeFichas? {
        val (id, sessao) = achar(ficha) ?: return null
        synchronized(sessao) {
            if (agora() > sessao.renovacaoVence) { sessoes.remove(id); return null }
            when {
                ficha.bate(sessao.renovacao) -> sessao.anterior = sessao.renovacao
                ficha.bate(sessao.anterior) -> Unit // a resposta de antes se perdeu: troca outra vez
                else -> { sessoes.remove(id); return null } // ficha já gasta: alguém tem uma cópia
            }
            return novoPar(id, sessao)
        }
    }

    private fun achar(ficha: String): Pair<String, Sessao>? {
        val id = ficha.substringBefore('.')
        return sessoes[id]?.let { id to it }
    }

    private fun novoPar(id: String, s: Sessao): ParDeFichas {
        val par = ParDeFichas(acesso = "$id.${texto(32)}", renovacao = "$id.${texto(32)}")
        s.acesso = resumo(par.acesso); s.acessoVence = agora() + ACESSO
        s.renovacao = resumo(par.renovacao); s.renovacaoVence = agora() + RENOVACAO
        return par
    }

    private fun texto(bytes: Int) =
        Base64.getUrlEncoder().withoutPadding().encodeToString(ByteArray(bytes).also(sorte::nextBytes))

    private fun resumo(ficha: String) = MessageDigest.getInstance("SHA-256").digest(ficha.toByteArray())
    private fun String.bate(guardado: ByteArray?) = guardado != null && MessageDigest.isEqual(resumo(this), guardado)

    private fun novaSenha(senha: String): Senha {
        val sal = ByteArray(16).also(sorte::nextBytes)
        return Senha(sal, moer(senha, sal))
    }

    /** Lento de propósito: quem roubar o banco paga este preço a cada palpite. */
    private fun moer(senha: String, sal: ByteArray): ByteArray {
        val receita = PBEKeySpec(senha.toCharArray(), sal, voltas, 256)
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(receita).encoded
    }
}
```

### A senha

**`moer`** transforma a senha em um resumo sem volta, com 600 mil voltas de PBKDF2. É o mínimo que a [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) pede para esse algoritmo. Ela prefere o **Argon2id**, que não vem com o Java. O **sal**, sorteado para cada pessoa, faz duas senhas iguais darem resumos diferentes.

E quem digita um e-mail que não existe? Moemos a senha contra **`ninguem`**, um cadastro falso. Sem isso, a resposta viria rápido demais, e um curioso descobriria quem é cliente só pelo relógio.

### As fichas

São sorteadas, e não calculadas. O servidor guarda só o **SHA-256** delas. Aqui um resumo rápido basta: ninguém adivinha 32 bytes sorteados.

### A rotação

Cada renovação entrega um par novo, e a ficha velha morre. Se ela aparecer de novo, há **duas cópias** por aí, e a sessão inteira cai. É o alarme do quartel.

Falta o vento. O servidor trocou as fichas, e a resposta se perdeu no túnel. O celular só tem a ficha velha. Tratado como ladrão, o passeador seria desconectado no meio da rua. Por isso existe **`anterior`**:

```ramos
Chegou uma ficha de renovação
> é a atual | Troca, e guarda esta como anterior
> é a anterior, e a nova nunca foi usada | A resposta se perdeu: troca outra vez
> é a anterior, e a nova já apareceu | Alguém tem uma cópia: derruba a sessão
```

O teste conta essa história inteira:

```kotlin servidor/src/test/kotlin/CentralTest.kt
val perdido = portaria.renovar(um.renovacao)!!        // esta resposta não chegou ao celular
val dois = portaria.renovar(um.renovacao)!!           // então ele repete, e funciona
assertNotEquals(perdido, dois)
assertEquals("ana@x.com", portaria.quemE(dois.acesso)) // o par novo apareceu: o velho morreu

assertNull(portaria.renovar(um.renovacao))            // alguém usou a cópia velha
assertNull(portaria.quemE(dois.acesso))               // e a sessão inteira caiu
```

## As rotas

```kotlin servidor/src/main/kotlin/Main.kt
package br.com.passeador.servidor

import br.com.passeador.contrato.*
import br.com.passeador.dominio.descompactar
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.BadRequestException
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.statuspages.StatusPages
import io.ktor.server.request.contentLength
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.*
import io.ktor.server.util.getOrFail
import java.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private const val CORPO_MAXIMO = 32 * 1_024L

fun main() {
    val portaria = Portaria()
    val email = System.getenv("PASSEADOR_EMAIL")
    val senha = System.getenv("PASSEADOR_SENHA")
    if (email != null && senha != null) portaria.cadastrar(email, senha)
    embeddedServer(Netty, port = 8080, host = "127.0.0.1") { central(Livro(), portaria) }.start(wait = true)
}

fun Application.central(livro: Livro, portaria: Portaria) {
    install(ContentNegotiation) { json() }
    install(StatusPages) {
        exception<Buraco> { call, e -> call.respond(HttpStatusCode.Conflict, Recibo(e.proximo)) }
        exception<NaoAchei> { call, _ -> call.respond(HttpStatusCode.NotFound, Erro("não achei esse passeio")) }
        exception<BadRequestException> { call, _ -> call.respond(HttpStatusCode.BadRequest, Erro("não entendi o pedido")) }
        exception<IllegalArgumentException> { call, e ->
            call.respond(HttpStatusCode.UnprocessableEntity, Erro(e.message ?: "dados inválidos"))
        }
    }
    install(Authentication) {
        bearer { authenticate { ficha -> portaria.quemE(ficha.token)?.let(::UserIdPrincipal) } }
    }
    intercept(ApplicationCallPipeline.Plugins) {
        val tamanho = call.request.contentLength()
        if (call.request.local.method.value == "POST" && (tamanho == null || tamanho > CORPO_MAXIMO)) {
            call.respond(HttpStatusCode.PayloadTooLarge, Erro("pedido grande demais"))
            finish()
        }
    }
    routing {
        post("/entrar") {
            val e = call.receive<Entrada>()
            responder(withContext(Dispatchers.Default) { portaria.entrar(e.email, e.senha) })
        }
        post("/renovar") { responder(portaria.renovar(call.receive<Renovacao>().renovacao)) }
        authenticate {
            post("/passeios/{id}/pontos") {
                val lote = call.receive<Lote>()
                val pontos = Base64.getDecoder().decode(lote.pontos).descompactar(PONTOS_POR_LOTE)
                call.respond(Recibo(livro.receber(quem(), passeio(), lote.desde, pontos)))
            }
            post("/passeios/{id}/fechar") {
                val conta = livro.fechar(quem(), passeio(), call.receive<Fechamento>().total)
                call.respond(ContaFechada(conta.metros, conta.minutos, conta.centavos))
            }
        }
    }
}

private suspend fun RoutingContext.responder(par: ParDeFichas?) =
    if (par == null) call.respond(HttpStatusCode.Unauthorized, Erro("não foi possível entrar")) else call.respond(par)

private fun RoutingContext.quem() = call.principal<UserIdPrincipal>()!!.name
private fun RoutingContext.passeio() =
    call.parameters.getOrFail("id").also { require(it.length in 1..40) { "código de passeio inválido" } }
```

O que olhar:

- **`authenticate`** envolve as rotas de passeio. Fora dele, só entram `/entrar` e `/renovar`.
- **`quem()`** vem da ficha, e nunca do corpo do pedido. O `Livro` compara com o dono e responde **404** a quem não é. Um 403 confirmaria que o passeio existe.
- **`CORPO_MAXIMO`** recusa pedido gigante antes de ler. Um lote cheio tem uns 3 KB.
- **`withContext(Dispatchers.Default)`** tira a conta pesada da senha das threads que atendem a rede.
- **`127.0.0.1`** só aceita pedidos deste computador. Em produção, quem fica na frente é um servidor com HTTPS.

O registro de mensagens é curto, e não escreve fichas nem posições:

```xml servidor/src/main/resources/logback.xml
<configuration>
  <appender name="TELA" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%-5level %logger{0} | %msg%n%ex{2}</pattern>
    </encoder>
  </appender>
  <root level="WARN">
    <appender-ref ref="TELA" />
  </root>
</configuration>
```

## No celular

O [Ktor Client](/conceitos/ktor-client) cuida da renovação, no bloco que ficou pendente:

```kotlin dados/src/main/kotlin/CentralNaRede.kt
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
```

- **`loadTokens`** lê o cofre uma vez e guarda na memória.
- **`refreshTokens`** roda quando chega um 401. O par novo vai para o **disco antes** de ser usado. Se o aplicativo morresse no meio, sobraria a ficha velha, e ela ainda valeria.
- **`sendWithoutRequest`** manda a ficha já no primeiro pedido. Sem essa linha, o Ktor espera o servidor reclamar, e **cada pedido vai duas vezes**. Tropeçamos nisso, e a história está no [último artigo](/conceitos/pegadas-com-kotlin-desempenho-e-entrega).

Vinte pedidos com a ficha vencida fazem uma renovação só:

```kotlin provas/src/test/kotlin/RenovacaoTest.kt
fun `vinte pedidos com a ficha vencida fazem uma renovação só`() = testApplication {
    var hora = 0L
    val portaria = Portaria(voltas = 10) { hora }.apply { cadastrar("ana@x.com", "segredo") }
    application { central(Livro(), portaria) }
    val cofre = CofreDeTeste()
    val renovacoes = AtomicInteger()
    val http = createClient {
        daCentral("", cofre)
        install(createClientPlugin("Conta") {
            on(Send) { if ("renovar" in it.url.pathSegments) renovacoes.incrementAndGet(); proceed(it) }
        })
    }
    SessaoNaRede(http, cofre).entrar("ana@x.com", "segredo")
    hora += 16 * 60_000
    coroutineScope {
        List(20) { i -> async { CentralNaRede(http).entregar("p$i", 0, listOf(Ponto(1, 1, 1, 5))) } }.awaitAll()
    }
    assertEquals(1, renovacoes.get())
}
```

### O cofre

```kotlin app/src/main/kotlin/CofreNoAparelho.kt
package br.com.passeador

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import br.com.passeador.aplicacao.Cofre
import br.com.passeador.aplicacao.Fichas
import java.io.File
import java.io.IOException
import java.security.GeneralSecurityException
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

class CofreNoAparelho(arquivo: File, private val chave: () -> SecretKey) : Cofre {
    private val papel = AtomicFile(arquivo) // troca o arquivo inteiro de uma vez, ou não troca
    private val vez = Mutex()
    private val dentro = MutableStateFlow<Boolean?>(null)

    /** Nulo até a primeira leitura; depois, se há alguém com a sessão aberta. */
    val sessaoAberta = dentro.asStateFlow()

    override suspend fun ler(): Fichas? = trancado {
        try {
            val bytes = papel.readFully()
            val cifra = Cipher.getInstance("AES/GCM/NoPadding")
            cifra.init(Cipher.DECRYPT_MODE, chave(), GCMParameterSpec(128, bytes, 0, 12))
            val (acesso, renovacao) = cifra.doFinal(bytes, 12, bytes.size - 12).decodeToString().split('\n')
            Fichas(acesso, renovacao)
        } catch (_: IOException) {
            null // ainda não há arquivo
        } catch (_: GeneralSecurityException) {
            null // a chave mudou ou alguém mexeu: melhor pedir a senha
        } catch (_: RuntimeException) {
            null // arquivo cortado
        }.also { dentro.value = it != null }
    }

    override suspend fun guardar(fichas: Fichas?) = trancado {
        if (fichas == null) papel.delete() else {
            val cifra = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, chave()) }
            val bytes = cifra.iv + cifra.doFinal("${fichas.acesso}\n${fichas.renovacao}".encodeToByteArray())
            val saida = papel.startWrite()
            try {
                saida.write(bytes)
                papel.finishWrite(saida)
            } catch (e: IOException) {
                papel.failWrite(saida)
                throw e
            }
        }
        dentro.value = fichas != null
    }

    private suspend fun <T> trancado(bloco: () -> T): T = withContext(Dispatchers.IO) { vez.withLock { bloco() } }
}

/** A chave nasce dentro do Keystore do aparelho e nunca sai de lá. */
fun chaveDoAparelho(): SecretKey {
    val nome = "fichas"
    val keystore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    (keystore.getKey(nome, null) as? SecretKey)?.let { return it }
    val regras = KeyGenParameterSpec.Builder(nome, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setKeySize(256)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .build()
    return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply { init(regras) }.generateKey()
}
```

- **AES com GCM** esconde o texto e denuncia qualquer alteração. Arquivo mexido vira “sessão fechada”, e não um aplicativo que cai.
- **`AtomicFile`** troca o arquivo inteiro de uma vez. Morte no meio da gravação deixa a ficha antiga inteira.
- **A chave** nasce no [Keystore](/conceitos/android-keystore) e não sai de lá.
- O arquivo mora em **`noBackupFilesDir`**: em outro aparelho, a chave não existiria, e a cópia não serviria para nada.

> [!nao] Trocar a senha por uma ficha eterna
>
> Uma ficha sem prazo é cômoda até o celular ser vendido, ou o cabo de alguém copiar o arquivo. Aí não há como cancelar uma só. Prazo curto e renovação dão ao servidor a chance de dizer não.

> [!atencao] O que esta portaria não faz
>
> Não limita tentativas de senha, não tem “esqueci a senha” nem segundo fator, e esquece tudo quando reinicia. Em produção, prefira um serviço de login pronto, com [Credential Manager](/conceitos/biometria-e-credential-manager-em-kotlin) no aparelho. O que fica é o desenho: quem é o dono, e o que fazer quando a troca se perde.
