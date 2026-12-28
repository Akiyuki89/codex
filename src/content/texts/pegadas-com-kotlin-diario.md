> [!definicao]
>
> O **diário** é o que fica gravado no aparelho. O **gravador** é quem escreve nele. Os dois seguem uma regra só: o que está no disco aconteceu, e o que está só na memória ainda não. Quando o Android encerra o aplicativo, a memória some, e o diário é tudo o que resta.

> [!analogia] O ponto de salvamento
>
> No videogame, você passa pela fogueira, e o jogo **salva**. Dez passos depois, cai em um buraco. Ninguém volta ao começo: você acorda **na fogueira**, com os itens que tinha ali. Perdeu os dez passos, e só. O jogo não tenta lembrar onde você estava no meio da queda. Ele confia no que gravou e segue.

```animacao
fase-salva-kt
```

## De onde vêm os pontos

```kotlin app/src/main/kotlin/PosicoesDoGps.kt
package br.com.passeador

import android.annotation.SuppressLint
import android.content.Context
import android.location.Location
import android.location.LocationManager
import android.os.Looper
import androidx.core.location.LocationListenerCompat
import br.com.passeador.aplicacao.Posicoes
import br.com.passeador.dominio.Ponto
import kotlin.math.ceil
import kotlin.math.roundToInt
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.buffer
import kotlinx.coroutines.flow.callbackFlow

class PosicoesDoGps(private val app: Context) : Posicoes {
    @SuppressLint("MissingPermission") // quem chama é o serviço, que só começa com a permissão dada
    override fun ouvir(): Flow<Ponto> = callbackFlow {
        val gps = app.getSystemService(LocationManager::class.java)
        // o Compat existe porque, antes do Android 11, faltavam métodos prontos no LocationListener
        val ouvinte = LocationListenerCompat { trySend(it.paraPonto()) }
        gps.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1_000L, 0f, ouvinte, Looper.getMainLooper())
        awaitClose { gps.removeUpdates(ouvinte) }
    }.buffer(Channel.UNLIMITED)
}

private fun Location.paraPonto() = Ponto(
    quando = time,
    lat = (latitude * 1e6).roundToInt(),
    lon = (longitude * 1e6).roundToInt(),
    precisao = if (hasAccuracy()) ceil(accuracy).toInt() else Int.MAX_VALUE, // sem precisão, não dá para confiar
)
```

É a porta `Posicoes` do lado do Android. O [`callbackFlow`](/conceitos/callbackflow-em-kotlin) transforma avisos do sistema em um `Flow`. Quando ninguém mais escuta, o `awaitClose` desliga o GPS, e a bateria agradece.

O **`LocationListenerCompat`** parece detalhe. A versão comum tem métodos que só ganharam um corpo pronto em Androids mais novos. Em um aparelho antigo, desligar o GPS chamaria um método que não existe, e o aplicativo cairia.

## O banco

```kotlin dados/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
    alias(libs.plugins.ksp)
    alias(libs.plugins.room)
}

room3 { schemaDirectory("$projectDir/schemas") }

dependencies {
    api(project(":aplicacao"))
    implementation(project(":contrato"))
    api(libs.room.runtime)
    ksp(libs.room.compiler)
    api(libs.ktor.client.core)
    implementation(libs.ktor.client.auth)
    implementation(libs.ktor.client.content)
    implementation(libs.ktor.json)
    testImplementation(libs.sqlite.bundled)
}

tasks.withType<Test>().configureEach { jvmArgs("--enable-native-access=ALL-UNNAMED") }
```

O módulo é Kotlin comum, e não Android. O [Room](/conceitos/room) roda nos dois, e assim os testes do banco dispensam celular. Dentro do aplicativo, o Gradle escolhe sozinho a versão Android da biblioteca.

```kotlin dados/src/main/kotlin/Banco.kt
package br.com.passeador.dados

import androidx.room3.*
import androidx.sqlite.SQLiteConnection
import androidx.sqlite.execSQL
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "passeios")
data class PasseioNaTabela(
    @PrimaryKey val id: String,
    val cao: String,
    val abertoEm: Long,
    val encerrado: Boolean = false,
    val enviados: Int = 0,
    val metros: Int? = null,
    val minutos: Int? = null,
    val centavos: Int? = null,
)

/** A chave é o passeio com o número do ponto: o mesmo número não entra duas vezes. */
@Entity(tableName = "pontos", primaryKeys = ["passeio", "numero"])
data class PontoNaTabela(
    val passeio: String,
    val numero: Int,
    val quando: Long,
    val lat: Int,
    val lon: Int,
    val precisao: Int,
)

@Dao
interface DiarioDao {
    @Query("SELECT * FROM passeios WHERE encerrado = 0 LIMIT 1")
    suspend fun aberto(): PasseioNaTabela?

    @Insert
    suspend fun criar(passeio: PasseioNaTabela)

    @Transaction
    suspend fun abrir(novo: PasseioNaTabela): PasseioNaTabela = aberto() ?: novo.also { criar(it) }

    @Insert // uma lista, uma transação
    suspend fun anotar(pontos: List<PontoNaTabela>)

    @Query("SELECT * FROM pontos WHERE passeio = :id AND numero >= :desde ORDER BY numero LIMIT :limite")
    suspend fun ler(id: String, desde: Int, limite: Int): List<PontoNaTabela>

    @Query("UPDATE passeios SET encerrado = 1 WHERE id = :id")
    suspend fun encerrar(id: String)

    @Query("SELECT * FROM passeios WHERE centavos IS NULL ORDER BY abertoEm")
    suspend fun aEnviar(): List<PasseioNaTabela>

    @Query("UPDATE passeios SET enviados = :enviados WHERE id = :id")
    suspend fun confirmar(id: String, enviados: Int)

    @Query("UPDATE passeios SET metros = :metros, minutos = :minutos, centavos = :centavos WHERE id = :id")
    suspend fun porConta(id: String, metros: Int, minutos: Int, centavos: Int)

    @Query("DELETE FROM pontos WHERE passeio = :id")
    suspend fun apagarPontos(id: String)

    @Transaction
    suspend fun fecharConta(id: String, metros: Int, minutos: Int, centavos: Int) {
        porConta(id, metros, minutos, centavos)
        apagarPontos(id)
    }

    @Query("SELECT * FROM passeios ORDER BY abertoEm DESC")
    fun passeios(): Flow<List<PasseioNaTabela>>
}

@Database(entities = [PasseioNaTabela::class, PontoNaTabela::class], version = 1)
abstract class Banco : RoomDatabase() {
    abstract fun diario(): DiarioDao
}

/**
 * Com esta opção, a gravação só termina quando o disco confirma, e aguenta até a bateria arrancada.
 * O padrão do Room aguenta a morte do aplicativo, mas numa queda de energia pode perder os últimos lotes.
 */
object EsperarODisco : RoomDatabase.Callback() {
    override suspend fun onOpen(connection: SQLiteConnection) = connection.execSQL("PRAGMA synchronous = FULL")
}
```

O que olhar:

- **A chave dos pontos** é o passeio junto com o número. Se um erro nosso tentar gravar o ponto 40 duas vezes, o banco recusa o lote inteiro. É um cinto de segurança.
- **`@Insert` com uma lista** faz uma [transação](/conceitos/transacoes) só: cinco pontos ou nenhum.
- **`EsperarODisco`** trata da queda de energia. Por padrão, o Room avisa “gravei” quando o sistema operacional **recebeu** o dado. Isso aguenta a morte do aplicativo. Se a bateria for arrancada, os últimos lotes podem voltar atrás. E aí o servidor teria pontos que o celular esqueceu.

A ponte entre a porta e o banco é curta:

```kotlin dados/src/main/kotlin/DiarioNoRoom.kt
package br.com.passeador.dados

import br.com.passeador.aplicacao.Diario
import br.com.passeador.aplicacao.Passeio
import br.com.passeador.dominio.Conta
import br.com.passeador.dominio.Ponto
import kotlinx.coroutines.flow.map

class DiarioNoRoom(private val dao: DiarioDao, private val agora: () -> Long = System::currentTimeMillis) : Diario {
    override suspend fun abrir(novo: Passeio) = dao.abrir(PasseioNaTabela(novo.id, novo.cao, agora())).paraPasseio()
    override suspend fun aberto() = dao.aberto()?.paraPasseio()

    override suspend fun anotar(id: String, desde: Int, pontos: List<Ponto>) =
        dao.anotar(pontos.mapIndexed { i, p -> PontoNaTabela(id, desde + i, p.quando, p.lat, p.lon, p.precisao) })

    override suspend fun ler(id: String, desde: Int, limite: Int) =
        dao.ler(id, desde, limite).map { Ponto(it.quando, it.lat, it.lon, it.precisao) }

    override suspend fun encerrar(id: String) = dao.encerrar(id)
    override suspend fun aEnviar() = dao.aEnviar().map { it.paraPasseio() }
    override suspend fun confirmar(id: String, enviados: Int) = dao.confirmar(id, enviados)

    override suspend fun guardarConta(id: String, conta: Conta) =
        dao.fecharConta(id, conta.metros, conta.minutos, conta.centavos)

    override fun passeios() = dao.passeios().map { lista -> lista.map { it.paraPasseio() } }
}

private fun PasseioNaTabela.paraPasseio(): Passeio {
    val conta = if (centavos == null) null else Conta(metros ?: 0, minutos ?: 0, centavos)
    return Passeio(id, cao, encerrado, enviados, conta)
}
```

## O gravador

```kotlin aplicacao/src/main/kotlin/Gravador.kt
package br.com.passeador.aplicacao

import br.com.passeador.dominio.Andamento
import br.com.passeador.dominio.Ponto
import br.com.passeador.dominio.TracoVivo
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.channels.ReceiveChannel
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.selects.select

data class AoVivo(val passeio: Passeio, val andamento: Andamento, val traco: List<Ponto>, val gravados: Int)

class Gravador(
    private val diario: Diario,
    private val posicoes: Posicoes,
    private val pontosPorLote: Int = 5,
    private val espera: Duration = 5.seconds,
) {
    private val estado = MutableStateFlow<AoVivo?>(null)
    val aoVivo = estado.asStateFlow()

    /** Grava até [fim] terminar. Se o processo morrer antes, basta chamar de novo com o mesmo passeio. */
    suspend fun gravar(passeio: Passeio, fim: Job) = coroutineScope {
        val chegada = Channel<Ponto>(Channel.UNLIMITED)
        val ouvinte = launch { posicoes.ouvir().collect(chegada::send) }
        ouvinte.invokeOnCompletion { chegada.close() }
        val porteiro = launch { fim.join(); ouvinte.cancel() }

        // o GPS já está ligado: o que chegar durante a releitura espera no canal
        val traco = TracoVivo()
        var andamento = Andamento()
        var gravados = 0
        fun somar(pontos: List<Ponto>) {
            for (p in pontos) { andamento += p; traco.mais(p) }
            gravados += pontos.size
            estado.value = AoVivo(passeio, andamento, traco.pontos(), gravados)
        }
        do {
            val pagina = diario.ler(passeio.id, gravados, limite = 1_000)
            somar(pagina)
        } while (pagina.isNotEmpty())

        while (true) {
            val lote = juntar(chegada)
            if (lote.isEmpty()) break
            diario.anotar(passeio.id, gravados, lote) // primeiro o disco
            somar(lote)                               // depois a tela
        }
        porteiro.cancel()
        if (fim.isCompleted) {
            diario.encerrar(passeio.id)
            estado.value = null
        }
    }

    /** Espera o primeiro ponto e junta os seguintes, até encher o lote ou o tempo acabar. */
    private suspend fun CoroutineScope.juntar(chegada: ReceiveChannel<Ponto>): List<Ponto> {
        val lote = mutableListOf(chegada.receiveCatching().getOrNull() ?: return emptyList())
        val alarme = launch { delay(espera) }
        while (lote.size < pontosPorLote) {
            val ponto = select<Ponto?> {
                chegada.onReceiveCatching { it.getOrNull() }
                alarme.onJoin { null }
            }
            lote += ponto ?: break
        }
        alarme.cancel()
        return lote
    }
}
```

São três momentos:

1. **Liga o GPS antes de reler.** Reler duas horas de pontos leva alguns milissegundos. O que chegar nesse meio-tempo espera no [canal](/conceitos/channels-em-kotlin).
2. **Relê e refaz a conta.** Não existe um “retomar” especial. Passeio novo é um passeio com zero pontos para reler. O caminho raro é o mesmo caminho de todo dia, e por isso ele funciona.
3. **Junta, grava, mostra.** Nessa ordem. Se a tela viesse antes, ela mostraria metros que uma morte apagaria.

O `juntar` fecha o lote com cinco pontos **ou** cinco segundos. O tempo importa quando o sinal está ruim, e os pontos pingam.

### A armadilha do tempo limite

O jeito mais curto seria `withTimeoutOrNull(5.seconds) { chegada.receive() }`. Ele tem um buraco. Se o ponto sair do canal no mesmo instante em que o tempo acaba, o `receive` é cancelado com o ponto na mão, e **o ponto some**. O [`select`](/conceitos/select-em-kotlin) escolhe uma coisa ou a outra, nunca as duas pela metade.

## Provar

O teste usa um diário de memória que não morre, e um gravador que morre:

```kotlin aplicacao/src/test/kotlin/GravadorTest.kt
fun `morto no meio, volta do número certo e com a mesma conta`() = runTest {
    diario.abrir(passeio)
    val primeiro = launch { Gravador(diario, { caminhada }).gravar(passeio, Job()) }
    advanceTimeBy(12_500)
    primeiro.cancelAndJoin() // o que estava só na memória se foi
    assertEquals(10, diario.pontos.size)

    val segundo = Gravador(diario, { flow { for (i in 40..44) emit(ponto(i)); awaitCancellation() } })
    val gravando = launch { segundo.gravar(diario.aberto()!!, Job()) }
    runCurrent()
    assertEquals((0..14).toList(), diario.pontos.keys.toList())
    assertEquals(diario.pontos.values.fold(Andamento(), Andamento::plus), segundo.aoVivo.value!!.andamento)
    gravando.cancel()
}
```

Com o [tempo virtual](/conceitos/testes-de-coroutines-e-flow-em-kotlin), os doze segundos passam na hora. A última conferência é a que importa: a conta de quem morreu e voltou é **igual** à de quem somou tudo de uma vez.

Cancelar uma coroutine é uma morte educada. Queríamos a outra:

```kotlin provas/src/main/kotlin/Morte.kt
package br.com.passeador.provas

import androidx.room3.Room
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import br.com.passeador.aplicacao.*
import br.com.passeador.dados.*
import br.com.passeador.dominio.*
import java.io.File
import kotlin.random.Random
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.flow

fun abrirBanco(arquivo: File) = Room.databaseBuilder<Banco>(arquivo.path)
    .setDriver(BundledSQLiteDriver()).addCallback(EsperarODisco).build()

/** Com argumentos, é o aplicativo que vai morrer. Sem argumentos, é quem mata. */
fun main(args: Array<String>) {
    if (args.isEmpty()) matar() else gravar(File(args[0]), args[1].toInt())
    kotlin.system.exitProcess(0)
}

private fun gravar(arquivo: File, de: Int) = runBlocking {
    val diario = DiarioNoRoom(abrirBanco(arquivo).diario())
    val pontos = Inventado(minutos = 120).pontos
    val gps = Posicoes { flow { for (i in de until pontos.size) { println(i); emit(pontos[i]); delay(2) } } }
    Gravador(diario, gps).gravar(diario.abrir(Passeio("p1", "Rex")), Job())
}

private fun matar() = runBlocking {
    val arquivo = File.createTempFile("pegadas", ".db", File("build")).also { it.delete() }
    val pontos = Inventado(minutos = 120).pontos
    val recado = File("build/chegaram.txt") // o que o GPS entregou, na ordem
    val java = ProcessHandle.current().info().command().get()
    val sorte = Random(3)
    var visto = 0; var gravados = 0; var perdidos = 0
    repeat(10) { vez ->
        val processo = ProcessBuilder(
            java, "--enable-native-access=ALL-UNNAMED", "-cp", System.getProperty("java.class.path"),
            "br.com.passeador.provas.MorteKt", arquivo.path, "$visto",
        ).redirectOutput(recado).redirectError(ProcessBuilder.Redirect.DISCARD).start()
        while (recado.length() == 0L) delay(5)     // espera o primeiro ponto
        delay(sorte.nextLong(300, 1_500))
        processo.destroyForcibly().waitFor()       // kill -9: ninguém é avisado
        val chegaram = recado.readLines().map { it.toInt() }

        val banco = abrirBanco(arquivo)
        val noDisco = DiarioNoRoom(banco.diario()).ler("p1", 0, Int.MAX_VALUE)
        banco.close()
        val novos = noDisco.drop(gravados)
        check(novos == pontos.subList(visto, visto + novos.size)) { "o disco não tem o que chegou" }
        println("morte ${vez + 1}: chegaram ${chegaram.size}, no disco ${novos.size}, perdidos ${chegaram.size - novos.size}")
        perdidos += chegaram.size - novos.size
        gravados = noDisco.size
        visto = chegaram.last() + 1
    }
    println("$gravados pontos gravados, $perdidos perdidos em 10 mortes")
    arquivo.parentFile.listFiles { f -> f.name.startsWith(arquivo.name) }?.forEach { it.delete() }
}
```

O programa abre **outro processo**, que grava no disco de verdade, e o mata com `kill -9`. Para andar logo, o GPS de mentira entrega um ponto a cada dois milésimos de segundo. Dez vezes:

```text ./gradlew :provas:morte
morte 1: chegaram 640, no disco 640, perdidos 0
morte 2: chegaram 228, no disco 225, perdidos 3
morte 3: chegaram 188, no disco 185, perdidos 3
morte 4: chegaram 462, no disco 460, perdidos 2
morte 5: chegaram 482, no disco 480, perdidos 2
morte 6: chegaram 521, no disco 520, perdidos 1
morte 7: chegaram 477, no disco 475, perdidos 2
morte 8: chegaram 257, no disco 255, perdidos 2
morte 9: chegaram 562, no disco 560, perdidos 2
morte 10: chegaram 590, no disco 585, perdidos 5
4385 pontos gravados, 22 perdidos em 10 mortes
```

Cada morte leva no máximo cinco pontos: os que esperavam o lote encher ou o lote que estava a caminho do disco. No passeio, são até cinco segundos de caminhada, uns seis metros. E a âncora ainda liga os dois lados do buraco com uma reta.

> [!nao] Salvar o resumo a cada lote
>
> Guardar “2.310 metros até aqui” parece poupar a releitura. Só que agora há **duas verdades**, os pontos e o resumo, gravadas em momentos diferentes. E se a regra do filtro mudar em uma atualização, os passeios abertos ficam com metade da conta velha.

> [!atencao] Morto não grava
>
> Entre a morte e a volta, não há pontos. Se o sistema demorar dez minutos para nos deixar voltar, o desenho ganha uma linha reta. Reduzir esse tempo é trabalho do [serviço em primeiro plano](/conceitos/pegadas-com-kotlin-tela), e a palavra final é do Android.
