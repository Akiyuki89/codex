> [!definicao]
>
> O **DataStore** guarda um punhado de dados pequenos: tema, idioma, “já viu o aviso?”. Há dois sabores: **Preferences**, com chaves e valores soltos, e o **com tipo**, que guarda uma classe inteira. Os dois leem com [`Flow`](/conceitos/flow-em-kotlin) e gravam sem travar a tela.

> [!analogia] O ajuste do carro
>
> Você senta, puxa o **banco**, vira os **espelhos**, sintoniza o rádio. Amanhã está tudo como deixou. São **poucos** ajustes, e só os seus. Ninguém guarda no painel do carro a lista de todas as viagens que já fez: isso vai num caderno. E, quando alguém mexe no espelho, você **vê** a mudança na mesma hora.

```animacao
ajuste-do-carro-kt
```

## Preferences: chave e valor

A biblioteca é a `androidx.datastore:datastore-preferences:1.3.0`. A versão com tipo, mais abaixo, é a `androidx.datastore:datastore`.

```kotlin Ajustes.kt
import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dados: DataStore<Preferences> by preferencesDataStore("ajustes")

class Ajustes(private val context: Context) {
    private val escuro = booleanPreferencesKey("tema_escuro")
    private val aberturas = intPreferencesKey("aberturas")

    val temaEscuro: Flow<Boolean> = context.dados.data.map { it[escuro] ?: false }

    suspend fun mudarTema(ligado: Boolean) {
        context.dados.edit { it[escuro] = ligado }
    }

    suspend fun contarAbertura(): Int =
        context.dados.edit { it[aberturas] = (it[aberturas] ?: 0) + 1 }[aberturas]!!
}
```

- A **chave** leva o tipo: `booleanPreferencesKey`, `intPreferencesKey`, `stringPreferencesKey`.
- `it[escuro] ?: false` dá o valor de quem nunca escolheu.
- **`edit`** é uma transação: ou grava tudo do bloco, ou nada.

```kotlin Usar.kt
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.*

fun main() = runBlocking {
    val ajustes = Ajustes(ApplicationProvider.getApplicationContext())

    val tela = launch { ajustes.temaEscuro.collect { println("tema escuro: $it") } }
    delay(200)
    ajustes.mudarTema(true)
    delay(200)
    tela.cancel()

    List(50) { async(Dispatchers.Default) { ajustes.contarAbertura() } }.awaitAll()
    println("cinquenta aberturas ao mesmo tempo, e a próxima é a ${ajustes.contarAbertura()}")
}
```

```text
tema escuro: false
tema escuro: true
cinquenta aberturas ao mesmo tempo, e a próxima é a 51
```

Nenhuma contagem se perdeu, mesmo com cinquenta gravações juntas. O `edit` as põe em fila, e cada uma parte do valor da anterior.

## Com tipo: uma classe sua

Com chaves, trocar um nome num lugar e esquecer no outro devolve o valor padrão, calado. Guardando uma classe [`@Serializable`](/conceitos/kotlinx-serialization-em-kotlin), o compilador cuida:

```kotlin Preferencias.kt
import android.content.Context
import androidx.datastore.core.CorruptionException
import androidx.datastore.core.DataStore
import androidx.datastore.core.Serializer
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import androidx.datastore.dataStore
import java.io.InputStream
import java.io.OutputStream
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json

enum class Tema { SISTEMA, CLARO, ESCURO }

@Serializable
data class Preferencias(val tema: Tema = Tema.SISTEMA, val avisarMinutosAntes: Int = 15)

object PreferenciasSerializer : Serializer<Preferencias> {
    private val json = Json { ignoreUnknownKeys = true }
    override val defaultValue = Preferencias()

    override suspend fun readFrom(input: InputStream): Preferencias = try {
        json.decodeFromString(input.readBytes().decodeToString())
    } catch (e: SerializationException) {
        throw CorruptionException("arquivo ilegível", e)
    }

    override suspend fun writeTo(t: Preferencias, output: OutputStream) =
        output.write(json.encodeToString(t).encodeToByteArray())
}

val Context.preferencias: DataStore<Preferencias> by dataStore(
    fileName = "preferencias.json",
    serializer = PreferenciasSerializer,
    corruptionHandler = ReplaceFileCorruptionHandler { Preferencias() },
)
```

```kotlin UsarTipo.kt
import android.content.Context
import androidx.test.core.app.ApplicationProvider
import java.io.File
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()

    val arquivo = File(context.filesDir, "datastore/preferencias.json")
    arquivo.parentFile!!.mkdirs()
    arquivo.writeText("{ estragado")
    println("lido de um arquivo estragado: ${context.preferencias.data.first()}")

    context.preferencias.updateData { it.copy(tema = Tema.ESCURO) }
    println(context.preferencias.data.first())
    println(arquivo.readText())
}
```

```text
lido de um arquivo estragado: Preferencias(tema=SISTEMA, avisarMinutosAntes=15)
Preferencias(tema=ESCURO, avisarMinutosAntes=15)
{"tema":"ESCURO"}
```

Um celular que desliga no meio de uma gravação pode deixar um arquivo ruim. O **`corruptionHandler`** recomeça do padrão, em vez de o aplicativo fechar **toda vez** que abre.

`updateData` recebe o atual e devolve o novo. A classe tem de ser imutável: use `val` e [`copy`](/conceitos/igualdade-hashcode-e-copia-em-kotlin).

## Um arquivo, um DataStore

```kotlin Dois.kt
import android.content.Context
import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.datastore.preferences.preferencesDataStoreFile
import androidx.test.core.app.ApplicationProvider
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val context: Context = ApplicationProvider.getApplicationContext()
    fun criar() = PreferenceDataStoreFactory.create { context.preferencesDataStoreFile("repetido") }

    criar().data.first()
    try {
        criar().data.first()
    } catch (e: IllegalStateException) {
        println(e.message!!.substringAfterLast('/'))
    }
}
```

```text
repetido.preferences_pb. You should either maintain your DataStore as a singleton or confirm that there is no two DataStore's active on the same file (by confirming that the scope is cancelled).
```

Declare no **topo** do arquivo, com `by`, como nos exemplos, ou entregue por [injeção](/conceitos/injecao-de-dependencia-com-hilt) como `@Singleton`.

## E o SharedPreferences?

| | SharedPreferences | DataStore |
| --- | --- | --- |
| Ler | Pode travar a tela na primeira vez | Sempre fora dela |
| Gravar | `apply()` esconde o erro | `suspend`, e a exceção chega a você |
| Avisar mudança | Um ouvinte | `Flow` |

Para trazer o que já existe, passe `produceMigrations = { listOf(SharedPreferencesMigration(it, "ajustes")) }`. Na primeira leitura, ele copia e apaga o antigo.

## Onde guardar o quê

| Dado | Lugar |
| --- | --- |
| Tema, idioma, “já viu o aviso” | DataStore |
| Cães, passeios, mensagens | [Room](/conceitos/room) |
| Foto, PDF | [Arquivo](/conceitos/arquivos-e-armazenamento-compartilhado-em-kotlin) |
| Token, senha | [Armazenamento seguro](/conceitos/armazenamento-seguro-em-kotlin) |
| Texto digitado pela metade | [`SavedStateHandle`](/conceitos/viewmodel-em-kotlin) |

> [!nao] runBlocking para ler o tema
>
> O `Flow` obriga a esperar, e vem a tentação de escrever `runBlocking { dados.data.first() }` ao abrir. É trazer de volta a trava que ele veio tirar. Segure a [tela de abertura](/conceitos/tempo-de-abertura-em-kotlin) até o primeiro valor chegar.

> [!atencao] Uma lista em JSON, aqui não
>
> O DataStore regrava o arquivo **inteiro** a cada mudança. Com dez campos, ninguém nota. Com mil passeios, mudar um grava os mil. Se você pensou em guardar uma lista, a resposta é o Room.
