> [!definicao]
>
> **Arquitetura limpa** é organizar o código para que a regra do negócio não dependa de ferramenta. Aqui isso rende duas coisas concretas. A regra do preço roda **igual** no celular e no servidor. E o gravador pode ser morto trezentas vezes em um teste, sem nenhum celular na mesa.

> [!analogia] O motor de popa
>
> Um motor de popa não nasce preso a um barco. Ele tem uma **garra** de medida conhecida, e qualquer barco com a borda certa serve: o de pesca, o de passeio, o bote do vizinho. O motor não sabe em que barco está. Quem troca de barco não abre o motor. E, para testá-lo, nem precisa de barco: basta um **tambor com água** na oficina.

```animacao
motor-de-popa-kt
```

## Quem conhece quem

| Módulo | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | Quanto o Rex andou? Quanto custa? | Ninguém |
| `contrato` | Como é a mensagem na rede? | Ninguém |
| `aplicacao` | Em que ordem as coisas acontecem? | O domínio |
| `dados` | Com que banco e com que rede? | Os três de cima |
| `servidor` | Quem pode mandar? O que já chegou? | Domínio e contrato |
| `app` | Como a pessoa vê e toca? | Todos, menos o servidor |
| `provas` | Funciona mesmo, com tudo junto? | Todos, menos o `app` |

O `dominio` é o motor. O celular é um barco, e o servidor é outro. A oficina com o tambor são os testes.

```kotlin dominio/build.gradle.kts
plugins { alias(libs.plugins.kotlin.jvm) }
```

Uma linha. Não há dependência nenhuma para listar, e esse é o ponto.

```kotlin aplicacao/build.gradle.kts
plugins { alias(libs.plugins.kotlin.jvm) }

dependencies {
    api(project(":dominio"))
    api(libs.coroutines.core)
}
```

A aplicação conhece só o domínio e as [coroutines](/conceitos/o-que-sao-coroutines-em-kotlin).

## As portas

Uma **porta** é uma interface que diz o que a aplicação precisa, sem dizer quem faz:

```kotlin aplicacao/src/main/kotlin/Portas.kt
package br.com.passeador.aplicacao

import br.com.passeador.dominio.Conta
import br.com.passeador.dominio.Ponto
import kotlinx.coroutines.flow.Flow

data class Passeio(
    val id: String,
    val cao: String,
    val encerrado: Boolean = false,
    val enviados: Int = 0,          // quantos pontos a central já confirmou
    val conta: Conta? = null,       // chega quando a central fecha o passeio
)

/** O que fica gravado no aparelho. */
interface Diario {
    /** Abre um passeio. Se já houver um aberto, devolve esse, e não cria outro. */
    suspend fun abrir(novo: Passeio): Passeio
    suspend fun aberto(): Passeio?

    /** Grava todos os pontos ou nenhum. O primeiro leva o número [desde]. */
    suspend fun anotar(id: String, desde: Int, pontos: List<Ponto>)
    suspend fun ler(id: String, desde: Int, limite: Int): List<Ponto>
    suspend fun encerrar(id: String)

    suspend fun aEnviar(): List<Passeio>
    suspend fun confirmar(id: String, enviados: Int)

    /** Guarda a conta e apaga os pontos: a central já tem todos. */
    suspend fun guardarConta(id: String, conta: Conta)
    fun passeios(): Flow<List<Passeio>>
}

/** De onde vêm os pontos: o GPS no celular, uma lista nos testes. */
fun interface Posicoes {
    fun ouvir(): Flow<Ponto>
}

/** O servidor, visto daqui. Falta de rede é IOException. */
interface Central {
    /** Devolve o número do próximo ponto que ela espera. */
    suspend fun entregar(id: String, desde: Int, pontos: List<Ponto>): Int
    suspend fun fechar(passeio: Passeio, total: Int): Fechou
}

sealed interface Fechou {
    data class Certo(val conta: Conta) : Fechou
    data class Falta(val proximo: Int) : Fechou
}

/** A central entendeu e disse não. Repetir o mesmo pedido não adianta. */
class Recusado(motivo: String) : Exception(motivo)

/** A sessão acabou: só a pessoa, com a senha, resolve. */
class PrecisaEntrar : Exception("entre de novo")

data class Fichas(val acesso: String, val renovacao: String)

interface Cofre {
    suspend fun ler(): Fichas?
    suspend fun guardar(fichas: Fichas?)
}
```

Uma porta boa promete **comportamento**, e não só tipos. Leia os comentários do `Diario`:

- “Se já houver um aberto, devolve esse.” Dois toques em “Começar” não criam dois passeios.
- “Grava todos os pontos ou nenhum.” Quem trocar o Room por outro banco precisa cumprir.
- “Guarda a conta e apaga os pontos.” São duas coisas juntas de propósito. Separadas, alguém esqueceria a segunda.

A `Central` só tem **três jeitos de falhar**, e cada um pede uma atitude: sem rede, tenta depois. Recusado, não adianta insistir. Precisa entrar, só a pessoa resolve. Nenhum deles é um número de HTTP, porque a aplicação não sabe que existe HTTP.

## A montagem

Alguém precisa conhecer todo mundo. É uma classe só, criada uma vez, quando o processo nasce:

```kotlin app/src/main/kotlin/Passeador.kt
package br.com.passeador

import android.app.Application
import android.content.Context
import androidx.room3.Room
import androidx.sqlite.driver.AndroidSQLiteDriver
import br.com.passeador.aplicacao.*
import br.com.passeador.contrato.PONTOS_POR_LOTE
import br.com.passeador.dados.*
import io.ktor.client.engine.okhttp.OkHttp
import java.io.File
import javax.crypto.SecretKey

open class Passeador : Application() {
    open val montagem by lazy { Montagem(this) }
}

/** O único lugar que conhece todas as peças. Vive enquanto o processo viver. */
class Montagem(
    app: Context,
    endereco: String = BuildConfig.SERVIDOR,
    chave: () -> SecretKey = ::chaveDoAparelho,
) {
    val cofre = CofreNoAparelho(File(app.noBackupFilesDir, "fichas"), chave)
    private val banco = Room.databaseBuilder<Banco>(app, "pegadas.db")
        .setDriver(AndroidSQLiteDriver())
        .addCallback(EsperarODisco)
        .build()
    private val http = clienteDaCentral(OkHttp.create(), endereco, cofre)

    val diario: Diario = DiarioNoRoom(banco.diario())
    val gravador = Gravador(diario, PosicoesDoGps(app))
    val carteiro = Carteiro(diario, CentralNaRede(http), PONTOS_POR_LOTE)
    val sessao = SessaoNaRede(http, cofre)
}
```

O que olhar:

- **O gravador mora aqui**, e não na tela. A tela gira, fecha e abre. O passeio continua.
- **`chave` é uma função.** No aparelho, ela busca no [Keystore](/conceitos/android-keystore). No teste, devolve uma chave qualquer.
- **`by lazy`** adia tudo até alguém precisar. O `Application` não atrasa a [abertura](/conceitos/tempo-de-abertura-em-kotlin).

O módulo do aplicativo é o único que conhece o Android, e a lista de dependências mostra isso:

```kotlin app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "br.com.passeador"
    compileSdk = 37

    defaultConfig {
        applicationId = "br.com.passeador"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
        buildConfigField("String", "SERVIDOR", "\"https://api.passeador.com.br\"")
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }

    testOptions { unitTests { isIncludeAndroidResources = true } }
}

dependencies {
    implementation(project(":dados"))
    implementation(project(":contrato"))
    implementation(libs.sqlite.framework)
    implementation(libs.coroutines.android)
    implementation(libs.ktor.client.okhttp)
    implementation(libs.core.ktx)
    implementation(libs.activity.compose)
    implementation(libs.lifecycle.compose)
    implementation(libs.work.runtime)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)

    testImplementation(project(":servidor"))
    testImplementation(kotlin("test-junit"))
    testImplementation(libs.robolectric)
    testImplementation(libs.androidx.junit)
    testImplementation(libs.work.testing)
    testImplementation(platform(libs.compose.bom))
    testImplementation(libs.compose.ui.test)
}
```

O R8, ligado em `isMinifyEnabled`, [encolhe o pacote](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin). E o servidor só aparece em `testImplementation`: ele ajuda nos testes e não vai para o celular.

Com sete peças, montar à mão fica claro. Com setenta, um [Hilt](/conceitos/injecao-de-dependencia-com-hilt) ou um [Koin](/conceitos/koin-em-kotlin) poupa trabalho.

## A regra vigiada

Combinar no papel não basta. Escrevemos no `aplicacao` um arquivo com duas importações proibidas, de propósito:

```kotlin aplicacao/src/main/kotlin/Errado.kt
package br.com.passeador.aplicacao
import android.content.Context
import br.com.passeador.dados.Banco
```

```text ./gradlew :aplicacao:compileKotlin
e: .../aplicacao/src/main/kotlin/Errado.kt:2:8 Unresolved reference 'android'.
e: .../aplicacao/src/main/kotlin/Errado.kt:3:25 Unresolved reference 'dados'.
```

Nenhuma ferramenta a mais. O módulo não declarou essas dependências, então, para o compilador, elas **não existem**. Quem quiser furar a regra precisa mudar o `build.gradle.kts`, e isso aparece na revisão.

> [!nao] Uma porta para cada tabela
>
> `PasseioRepository`, `PontoRepository`, cada um com `insert` e `update`. Aí a promessa “todos ou nenhum” não tem onde morar. Desenhe a porta pela **ação**, e não pela tabela.

> [!atencao] Isto tem preço
>
> São sete módulos e meia dúzia de arquivos antes do primeiro ponto no disco. Para um aplicativo que só lista passeios vindos da rede, dois módulos sobram. Aqui há um servidor com a mesma regra e um processo que morre no meio, e é isso que paga a conta.
