> [!definicao]
>
> Falta provar duas coisas: que o projeto **funciona quando tudo dá errado** e que ele é **leve**. Para a primeira, sorteamos desastres e conferimos se a conta fecha. Para a segunda, cronometramos o nosso jeito contra o jeito ingênuo, no mesmo computador, com o mesmo passeio.

> [!analogia] A ponte e os caminhões de areia
>
> Antes de abrir uma ponte, os engenheiros enchem caminhões de **areia** e os estacionam em cima dela. Não é passeio: é o **pior dia** da ponte, provocado de propósito, com gente medindo quantos milímetros ela desceu. Se rachar, racha sem ninguém embaixo. Uma ponte que só foi olhada parece firme. A que aguentou a areia **é**.

```animacao
ponte-com-caminhoes-kt
```

## Um passeio inventado

Para testar e medir, o passeio precisa ser sempre o mesmo. Este tem esquinas, postes para cheirar e os defeitos do GPS: tremor, saltos de 300 metros e pontos borrados.

```kotlin provas/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
    alias(libs.plugins.kotlin.serialization)
    application
}

dependencies {
    implementation(project(":dados"))
    implementation(project(":contrato"))
    implementation(project(":servidor"))
    implementation(libs.sqlite.bundled)
    implementation(libs.ktor.client.okhttp)
    implementation(libs.serialization.json)
    testImplementation(libs.ktor.server.test)
}

application {
    mainClass = "br.com.passeador.provas.MedirKt"
    applicationDefaultJvmArgs = listOf("--enable-native-access=ALL-UNNAMED") // o SQLite é código nativo
}

tasks.register<JavaExec>("morte") {
    group = "application"
    description = "Mata o gravador de verdade e confere o que ficou"
    classpath = sourceSets["main"].runtimeClasspath
    mainClass = "br.com.passeador.provas.MorteKt"
    jvmArgs("--enable-native-access=ALL-UNNAMED")
}

tasks.withType<Test>().configureEach { jvmArgs("--enable-native-access=ALL-UNNAMED") }
```

```kotlin provas/src/main/kotlin/Inventado.kt
package br.com.passeador.provas

import br.com.passeador.dominio.Ponto
import java.util.Random
import kotlin.math.*

/** Um passeio inventado, sempre igual para a mesma [semente], com os defeitos de um GPS de verdade. */
class Inventado(minutos: Int, semente: Long = 7) {
    var metrosDeVerdade = 0.0
        private set

    val pontos: List<Ponto> = buildList {
        val sorte = Random(semente)
        var x = 0.0; var y = 0.0; var rumo = 0.0
        var erroX = 0.0; var erroY = 0.0
        var parado = 0
        for (s in 0 until minutos * 60) {
            if (parado > 0) parado--
            else {
                if (sorte.nextInt(90) == 0) parado = sorte.nextInt(40)              // cheirar um poste
                if (sorte.nextInt(70) == 0) rumo += if (sorte.nextBoolean()) 90 else -90 // virar a esquina
                val passo = 1.2 + sorte.nextGaussian() * 0.2
                x += passo * sin(Math.toRadians(rumo)); y += passo * cos(Math.toRadians(rumo))
                metrosDeVerdade += abs(passo)
            }
            // o erro do GPS anda devagar: o de agora se parece com o de um segundo atrás
            erroX = 0.9 * erroX + sorte.nextGaussian(); erroY = 0.9 * erroY + sorte.nextGaussian()
            val salto = if (sorte.nextInt(400) == 0) 300.0 else 0.0
            val borrado = sorte.nextInt(150) == 0
            val tremor = if (borrado) 12 else 1
            add(
                Ponto(
                    quando = 1_798_000_000_000 + s * 1_000L,
                    lat = -23_550_000 + ((y + erroY * tremor + salto) / 0.111195).roundToInt(),
                    lon = -46_633_000 + ((x + erroX * tremor) / 0.111195 / cos(Math.toRadians(23.55))).roundToInt(),
                    precisao = if (borrado) 60 else 4 + sorte.nextInt(8),
                )
            )
        }
    }
}
```

Como o caminho é inventado, sabemos a **distância verdadeira**. Na rua, ninguém sabe.

## O caos

O teste roda quarenta passeios. Em cada um, o aplicativo vive entre 5 e 60 milésimos de segundo e morre, com a memória jogada fora e o banco mantido. Um pedido em cada seis some na ida, e uma resposta em cada seis some na volta. A ficha de acesso vence quando quer. Aqui a morte é um cancelamento, que cabe centenas de vezes em segundos. A do `kill -9` ficou no [artigo do diário](/conceitos/pegadas-com-kotlin-diario).

```kotlin provas/src/test/kotlin/CaosTest.kt
package br.com.passeador.provas

import androidx.room3.Room
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import br.com.passeador.aplicacao.*
import br.com.passeador.contrato.PONTOS_POR_LOTE
import br.com.passeador.dados.*
import br.com.passeador.dominio.*
import br.com.passeador.servidor.*
import io.ktor.client.HttpClientConfig
import io.ktor.client.plugins.api.Send
import io.ktor.client.plugins.api.createClientPlugin
import io.ktor.server.testing.testApplication
import java.io.IOException
import kotlin.random.Random
import kotlin.test.*
import kotlin.time.Duration.Companion.milliseconds
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flow

class CofreDeTeste : Cofre {
    @Volatile var fichas: Fichas? = null
    override suspend fun ler() = fichas
    override suspend fun guardar(fichas: Fichas?) { this.fichas = fichas }
}

/** Uma em cada seis idas some no caminho, e uma em cada seis respostas some na volta. */
fun HttpClientConfig<*>.redeRuim(sorte: Random) = install(createClientPlugin("RedeRuim") {
    on(Send) { pedido ->
        if (sorte.nextInt(6) == 0) throw IOException("o pedido não chegou")
        val resposta = proceed(pedido)
        if (sorte.nextInt(6) == 0) throw IOException("a resposta não chegou")
        resposta
    }
})

class CaosTest {
    @Test
    fun `quarenta passeios com mortes, rede ruim e fichas vencendo`() {
        var mortes = 0; var tentativas = 0
        for (semente in 1..40) {
            val (m, t) = umPasseio(semente)
            mortes += m; tentativas += t
        }
        println("40 passeios, $mortes mortes do aplicativo, $tentativas entregas interrompidas")
        assertTrue(mortes > 40 && tentativas > 40, "o caos foi calmo demais para provar alguma coisa")
    }

    private fun umPasseio(semente: Int): Pair<Int, Int> {
        val sorte = Random(semente)
        val pontos = Inventado(minutos = 35, semente.toLong()).pontos
        var hora = 0L
        val livro = Livro()
        val portaria = Portaria(voltas = 10) { hora }.apply { cadastrar("ana@x.com", "segredo") }
        val banco = Room.inMemoryDatabaseBuilder<Banco>().setDriver(BundledSQLiteDriver()).build()
        var mortes = 0; var interrompidas = 0
        testApplication {
            application { central(livro, portaria) }
            startApplication() // senão ela só ligaria no primeiro pedido, e uma morte bem ali a deixaria sem rotas
            val cofre = CofreDeTeste()
            cofre.fichas = portaria.entrar("ana@x.com", "segredo")!!.let { Fichas(it.acesso, it.renovacao) }

            // antes de apagar os pontos, tira uma cópia para comparar no fim
            var noAparelho = emptyList<Ponto>()
            val real = DiarioNoRoom(banco.diario())
            val diario = object : Diario by real {
                override suspend fun guardarConta(id: String, conta: Conta) {
                    noAparelho = real.ler(id, 0, Int.MAX_VALUE)
                    real.guardarConta(id, conta)
                }
            }
            diario.abrir(Passeio("p$semente", "Rex"))

            var agora = 0 // o relógio do mundo não para quando o aplicativo morre
            while (diario.aEnviar().isNotEmpty()) {
                check(mortes + interrompidas < 5_000) { "a semente $semente não termina" }
                // uma vida do aplicativo: memória nova, cliente novo, o mesmo disco
                val http = createClient { daCentral("", cofre); redeRuim(sorte) }
                val carteiro = Carteiro(diario, CentralNaRede(http), PONTOS_POR_LOTE)
                val fim = Job()
                val gps = Posicoes {
                    flow {
                        while (agora < pontos.size) { emit(pontos[agora++]); if (agora % 10 == 0) delay(1) }
                        fim.complete()
                        awaitCancellation()
                    }
                }
                val vida = CoroutineScope(Dispatchers.Default + SupervisorJob())
                val gravando = vida.launch {
                    diario.aberto()?.let { Gravador(diario, gps, espera = 20.milliseconds).gravar(it, fim) }
                }
                val entregando = vida.launch {
                    repeat(6) {
                        if (carteiro.entregar() != Entrega.TUDO_CERTO) interrompidas++
                        if (sorte.nextInt(3) == 0) hora += 16 * 60_000 // a ficha de acesso venceu
                        delay(2)
                    }
                }
                val morre = withTimeoutOrNull(sorte.nextLong(5, 60)) { joinAll(gravando, entregando) } == null
                if (morre) mortes++
                vida.coroutineContext.job.cancelAndJoin()
                http.close()
            }

            assertEquals(noAparelho, livro.pontos("p$semente"), "semente $semente: pontos diferentes")
            val conta = real.passeios().first().single().conta
            assertEquals(noAparelho.fold(Andamento(), Andamento::plus).conta(), conta, "semente $semente: conta diferente")
            assertTrue(noAparelho.size > 500, "semente $semente: gravou só ${noAparelho.size}")
        }
        banco.close()
        return mortes to interrompidas
    }
}
```

Repare no fim: a lista do celular, **ponto por ponto**, precisa ser igual à do servidor. E a conta que o servidor mandou precisa ser igual à que o celular faria.

```text ./gradlew :provas:test
40 passeios, 314 mortes do aplicativo, 1344 entregas interrompidas
```

O número de mortes muda um pouco a cada vez, porque depende do relógio. As conferências, não.

### O teste também erra

Uma versão anterior do caos falhava **às vezes**, sempre no primeiro passeio, com o servidor respondendo 404. Parecia corrida nossa. Era do teste: o servidor de teste do Ktor só liga no primeiro pedido, e uma morte bem ali o deixava sem rotas. A cura foi a linha `startApplication()`. Vale a lição: teste que falha às vezes tem **sempre** um motivo, e repetir até passar é jogar fora a pista.

## Os testes pegam mesmo?

Plantamos nove defeitos, um por vez, e rodamos tudo:

| Defeito plantado | Quem pegou |
| --- | --- |
| O carteiro avança pelo que enviou, e não pelo recibo | 1 teste do carteiro |
| O servidor não descarta a repetição | 1 do servidor e o caos |
| Voltar da morte sem reler o diário | 1 do gravador e o caos |
| Fechar a conta sem conferir o total | 1 do servidor |
| A ficha anterior morre na hora da troca | 1 do servidor e o caos |
| A ficha não vai no primeiro pedido | 1 da renovação e o caos |
| Aceitar salto impossível do GPS | 2 das regras |
| Gravar os pontos do lote um por um | O caos, **por acaso** |
| Mostrar na tela antes de gravar | **Ninguém** |

As duas últimas linhas são as que ensinam. O lote partido só caiu no caos porque ficou lento. O teste que deveria pegá-lo repetia o **primeiro** ponto do lote, e aí nada entrava de qualquer jeito. Pusemos a repetição no meio, e ele passou a pegar.

Mostrar antes de gravar escapou de tudo. Escrevemos o teste que faltava, com um disco que enche:

```kotlin aplicacao/src/test/kotlin/GravadorTest.kt
fun `disco cheio, e a tela não mostra o que não foi gravado`() = runTest {
    diario.abrir(passeio)
    diario.cabem = 12
    val gravador = Gravador(diario, { caminhada })
    assertFailsWith<IOException> { gravador.gravar(passeio, Job()) }
    assertEquals(10, gravador.aoVivo.value!!.gravados)
}
```

Com os dois consertos, os nove defeitos são pegos. São 29 testes no computador e 3 no Android simulado.

## A medida

O programa cronometra cada parte. Mostramos dois trechos, e o resto segue o mesmo molde:

```kotlin provas/src/main/kotlin/Medir.kt
private fun mediana(vezes: Int, bloco: () -> Unit): Double {
    bloco() // a primeira aquece a máquina virtual e não conta
    return List(vezes) { measureTime(bloco).inWholeMicroseconds / 1_000.0 }.sorted()[vezes / 2]
}
```

```kotlin provas/src/main/kotlin/Medir.kt
private suspend fun disco() {
    println("\nGRAVAR NO DISCO")
    for (tamanho in listOf(1, 5, 50, 500)) {
        val tempos = List(4) {
            var t = 0.0
            comBanco { diario, _ ->
                t = measureTime {
                    pontos.chunked(tamanho).forEachIndexed { i, lote -> diario.anotar("p1", i * tamanho, lote) }
                }.inWholeMicroseconds / 1_000.0
            }
            t
        }.drop(1).sorted()
        linha("lotes de $tamanho", "${ms(tempos[1])}, em ${n(ceil(pontos.size / tamanho.toDouble()).toInt())} transações")
    }
}
```

Notebook com Linux (WSL), Java 25, SQLite em disco de verdade. Mediana de várias rodadas, sem contar a primeira:

| O que medimos | Ingênua | Nossa |
| --- | --- | --- |
| Gravar 7.200 pontos | 2.971 ms, um por transação | 837 ms, em lotes de 5 |
| Mandar 7.200 pontos | 612 KB em 7.200 pedidos | 49 KB em 15 pedidos |
| Com 80 ms de atraso por pedido | 25,2 s para só **300** pontos | 1,3 s para os 7.200 |
| Pontos no desenho | 7.200 | 787 |
| Erro na distância | 270% a mais | 9% a mais |
| Reler tudo depois da morte | Perdeu o passeio | 15 ms na primeira vez |

O disco é o número que mais varia: entre rodadas, a versão ingênua ficou entre 2,8 e 5,1 segundos. Compare as proporções, e não os milissegundos.

O ganho de verdade não está em cada linha. Está em **quantas vezes acordamos** o disco e o rádio. No celular, [acordar o rádio](/conceitos/rede-bateria-e-segundo-plano-em-kotlin) gasta bateria, e bateria nós não medimos.

### O pedido que ia duas vezes

Os testes de ficha vencida falhavam, e não víamos por quê. A pista veio do cronômetro. Com 80 ms de atraso por pedido, 300 pontos levaram **50 segundos**. A conta não batia: 300 vezes 80 ms dá 24 segundos. Era o dobro.

A função `sendWithoutRequest` comparava o endereço com `"/passeios/"`, com barra na frente. Naquele momento, o Ktor ainda não pôs a barra. Então todo pedido saía **sem** a ficha, levava um 401 e ia de novo, agora com ela. E, se ela estivesse vencida, já não havia outra tentativa. Uma linha trocada, metade do tempo, e os testes passaram.

## O que não melhorou

1. **O nosso formato, quase.** O JSON comum em lotes, passado no gzip, dá 65 KB. O nosso dá 49. Foram setenta linhas de código para poupar 16 KB por passeio. Vale pelo aprendizado e por recusar bytes estragados. Em um projeto com prazo, JSON com gzip bastaria.
2. **Somar tudo de novo a cada ponto.** Parece um desastre, e custou 0,4 segundo no passeio **inteiro**. O `Andamento` leva menos de 1 milissegundo, mas ninguém sentiria. Ele se paga por outro motivo: é a mesma conta nos dois lados.
3. **Lotes maiores no disco.** Lotes de 50 levam 163 ms, contra 837. Em duas horas, a diferença é de menos de um segundo, e cada morte custaria até cinquenta pontos. Ficamos com cinco.
4. **O banco.** O passeio ocupa 382 KB no aparelho, oito vezes o que viaja. É o preço de poder ler ponto por ponto. Como os pontos são apagados quando a conta chega, deixamos assim.

## Antes de publicar

- [ ] Andar duas horas com o celular no bolso, em três aparelhos, um deles barato
- [ ] Encerrar o aplicativo no meio, abrir de novo e conferir o desenho
- [ ] Passear em modo avião e religar a rede em casa
- [ ] Trocar a memória do servidor por um banco: pontos e contagem na **mesma transação**
- [ ] HTTPS, limite de tentativas de senha e um serviço de login de verdade
- [ ] Explicar na loja por que o serviço usa a localização e publicar por quanto tempo os trajetos são guardados
- [ ] Um alarme para passeios encerrados há mais de um dia e ainda sem conta
- [ ] Ligar os testes na [integração contínua](/conceitos/ci-cd-para-android) e soltar [aos poucos](/conceitos/liberacao-gradual-e-volta-atras-em-kotlin)

## Para ir além

1. **A família assiste ao vivo.** Os pontos já chegam a cada cinco minutos. Crie uma rota que devolva o traço simplificado e uma página que o desenhe. Quem pode ver, e até quando?
2. **O filtro aprende o lugar.** Entre prédios altos, a precisão piora. Troque os limites fixos por limites que dependam da `precisao` do ponto, e meça se a distância fica mais perto da verdadeira.
3. **O mesmo motor no iPhone.** Leve o `dominio` para o [Kotlin Multiplatform](/conceitos/kotlin-multiplatform). O que atrapalha? Comece por `java.io` e `StrictMath`.

> [!nao] Trocar o número até o teste passar
>
> O caos exige ao menos 500 pontos gravados. Falhou com 480? Alguém põe 400, e depois 300. Cada ajuste desses apaga um aviso. Se o limite estava errado, escreva **por quê** ao lado do novo.

> [!atencao] O que ficou de fora
>
> Mapa de fundo, fotos, pagamento, mais de uma pessoa no mesmo celular e um lugar para mostrar passeio recusado pelo servidor. E nada disto rodou em um celular: o serviço, o GPS, o Keystore e o pacote final precisam de um aparelho e do Android SDK.
