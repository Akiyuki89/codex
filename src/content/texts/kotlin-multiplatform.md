> [!definicao]
>
> O **Kotlin Multiplatform**, ou **KMP**, compila o mesmo código Kotlin para plataformas diferentes: Android, iPhone, computador, servidor e web. O que é igual em todas mora numa parte **comum**. O que muda de uma para outra fica numa parte **própria**.

> [!analogia] O mesmo recheio
>
> A cozinheira faz **um** panelão de recheio de frango. Uma parte vai no **pastel**, outra na **torta**, outra na **empada**. A massa muda, o forno muda, e o recheio é o mesmo. Se faltou sal, ela acerta **na panela**, e os três saem certos. Quem prefere fazer uma torta com outra cobertura pode: o recheio não obriga a nada.

```animacao
mesmo-recheio-kt
```

## O problema

O passeio custa R$ 1,50 por minuto, e vai de 10 a 180 minutos. Essa regra existe no aplicativo Android, no do iPhone, no site e no servidor. Escrita quatro vezes, em quatro linguagens, um dia ela muda em três. E ninguém descobre até um tutor reclamar que o recibo não bate com o site.

## Uma vez só

A regra vai para a pasta **`commonMain`**, o código comum:

```kotlin commonMain/Passeio.kt
import kotlinx.serialization.Serializable

@Serializable
data class Passeio(val cao: String, val minutos: Int)

class Cobranca(private val centavosPorMinuto: Long) {
    fun valor(passeio: Passeio): Long {
        require(passeio.minutos in 10..180) { "de 10 a 180 minutos" }
        return passeio.minutos * centavosPorMinuto
    }

    fun recibo(passeios: List<Passeio>): String {
        val linhas = passeios.joinToString("\n") { "${it.cao}: ${reais(valor(it))}" }
        return "$linhas\nTotal: ${reais(passeios.sumOf(::valor))}"
    }
}
```

Nada ali sabe em que aparelho está. Só a função `reais`, que escreve o dinheiro no formato do país, é de cada plataforma. Ela é assunto de [expect e actual](/conceitos/expect-e-actual-em-kotlin).

As plataformas são escolhidas no Gradle, e cada uma se chama **alvo** (*target*):

```kotlin build.gradle.kts
plugins {
    kotlin("multiplatform") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
}

kotlin {
    jvm()
    js { nodejs() }
    wasmJs { nodejs() }
    linuxX64()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}
```

Para o Android, há um plugin próprio do Google, `com.android.kotlin.multiplatform.library`, que acrescenta o alvo `android`.

## O mesmo programa, em quatro lugares

O programa de exemplo diz onde está e imprime um recibo:

```kotlin commonMain/Main.kt
fun main() {
    println("Rodando em $plataforma")
    println(Cobranca(150).recibo(listOf(Passeio("Rex", 40), Passeio("Bia", 25))))
}
```

Rodamos em quatro alvos, numa máquina Linux:

```text
Rodando em Java 25
Rodando em JavaScript
Rodando em WebAssembly
Rodando em LINUX X64
```

E, nos quatro, o recibo saiu igual:

```text
Rex: R$ 60,00
Bia: R$ 37,50
Total: R$ 97,50
```

## Não é tradução na hora

O compilador gera, para cada alvo, o formato que **aquele lugar** já usa:

```ramos
commonMain
Android e servidor: bytecode, como qualquer Kotlin
iPhone, Linux e Windows: programa nativo
Navegador: JavaScript ou WebAssembly
```

Por isso o KMP não traz um motor próprio para dentro do aplicativo Android. E, no iPhone, a sua regra chega como uma **biblioteca**, que o código em Swift chama. Veja [como isso fica no iPhone](/conceitos/usar-codigo-kotlin-no-iphone).

## O que o código comum pode usar

Só o que existe em **todos** os alvos. Isto não compila em `commonMain`:

```kotlin commonMain/Hoje.kt
fun hoje() = java.time.LocalDate.now()
```

```text
Unresolved reference 'java'.
```

O iPhone não tem `java.time`. Use bibliotecas feitas para vários alvos:

| Precisa de | Biblioteca |
| --- | --- |
| Coroutines | `kotlinx-coroutines-core` |
| JSON | `kotlinx-serialization-json` |
| Data e hora | `kotlinx-datetime` |
| Rede | [Ktor Client](/conceitos/ktor-client) |
| Banco local | [Room](/conceitos/room) ou SQLDelight |
| Preferências | [DataStore](/conceitos/datastore-em-kotlin) |
| `ViewModel` | `androidx.lifecycle` |

Boa parte do Jetpack do Android já funciona também no iPhone. Antes de adotar uma biblioteca, confira na página dela **quais alvos** ela atende.

## Um teste, vários aparelhos

```kotlin commonTest/CobrancaTest.kt
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class CobrancaTest {
    private val cobranca = Cobranca(centavosPorMinuto = 150)

    @Test
    fun cobraPorMinuto() = assertEquals(6_000, cobranca.valor(Passeio("Rex", 40)))

    @Test
    fun recusaPasseioCurtoDemais() {
        assertFailsWith<IllegalArgumentException> { cobranca.valor(Passeio("Rex", 5)) }
    }

    @Test
    fun formataEmReais() = assertEquals("R$\u00A01.234,50", reais(123_450))
}
```

`./gradlew allTests` roda os três testes em **cada** alvo. O terceiro é o mais valioso, porque confere justamente a parte que cada plataforma escreveu do seu jeito. O `\u00A0` ali é o espaço que não quebra linha, usado entre `R$` e o número.

## KMP, Flutter e React Native

| | KMP | Flutter | React Native |
| --- | --- | --- | --- |
| Linguagem | Kotlin | Dart | TypeScript |
| Compartilha | O que você quiser | Quase tudo, com as telas | Quase tudo, com as telas |
| Tela | A nativa, ou o [Compose](/conceitos/compose-multiplatform) nos dois | Desenha a própria | Componentes nativos |
| Num aplicativo que já existe | Entra por uma função | Entra por uma tela | Entra por uma tela |

O KMP brilha quando já há um aplicativo Android em Kotlin, ou quando se quer a tela nativa em cada lado sem escrever as regras duas vezes.

> [!nao] “Escrevo uma vez e pronto”
>
> O iPhone continua tendo loja, permissões, tela e manias próprias, e alguém do time precisa conhecê-las. O que o KMP tira é a **duplicação da regra**. O resto do trabalho continua lá.

> [!atencao] Comece por uma função
>
> Escolha uma regra que já deu diferença entre os dois aplicativos, como o cálculo do preço. Mova só ela, publique e viva com isso algumas semanas. É barato de desfazer, e ensina mais que um projeto novo inteiro.
