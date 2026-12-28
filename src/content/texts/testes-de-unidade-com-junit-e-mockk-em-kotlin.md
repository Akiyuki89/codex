> [!definicao]
>
> O **JUnit** é a ferramenta que acha as funções marcadas com `@Test`, roda uma por uma e diz quais falharam. Um **teste de unidade** confere um pedaço pequeno, sem Android, banco nem rede. O **MockK** cria, na hora, dublês para as peças que esse pedaço chama.

> [!analogia] O chaveiro que experimenta a cópia
>
> O chaveiro faz a cópia e não entrega olhando só o formato. Ele **põe** a chave na fechadura da bancada, **gira** e **vê** se a lingueta saiu. São três gestos, sempre nessa ordem. E ele já viu a fechadura da bancada **travar** com uma chave errada. Se ela abrisse com qualquer coisa, aquele teste não valeria nada.

```animacao
chaveiro-na-bancada-kt
```

## Preparar, agir, conferir

```kotlin Agenda.kt
class Agenda(private val limite: Int = 4) {
    private val caes = mutableListOf<String>()

    val vagas get() = limite - caes.size

    fun levar(cao: String) {
        check(vagas > 0) { "o limite é de $limite cães" }
        require(cao !in caes) { "$cao já está no grupo" }
        caes += cao
    }
}
```

```kotlin AgendaTest.kt
import kotlin.test.*

class AgendaTest {
    private val agenda = Agenda(limite = 2)

    @Test
    fun `cada cão ocupa uma vaga`() {
        // preparar
        agenda.levar("Rex")
        // agir
        agenda.levar("Bia")
        // conferir
        assertEquals(0, agenda.vagas)
    }

    @Test
    fun `grupo cheio recusa e explica`() {
        agenda.levar("Rex")
        agenda.levar("Bia")

        val erro = assertFailsWith<IllegalStateException> { agenda.levar("Thor") }
        assertEquals("o limite é de 2 cães", erro.message)
    }
}
```

```text
AgendaTest
  ✔ cada cão ocupa uma vaga
  ✔ grupo cheio recusa e explica
2 testes, 0 falhas
```

- **O nome** entre crases pode ter espaços e acentos. Quem lê o relatório entende a regra sem abrir o código. Isso vale para os testes do computador. Num aparelho, nomes com espaço só funcionam a partir do Android 11 (API 30).
- **`agenda` nasce de novo** a cada teste. O JUnit cria outro objeto da classe para cada função, e por isso o segundo teste não encontra os cães do primeiro.
- **`assertEquals(esperado, obtido)`**, nessa ordem. Trocada, a mensagem de falha mente.
- **`assertFailsWith`** devolve a exceção, para conferir o recado também.

Preparo que envolve abrir e fechar algo vai em funções com `@BeforeTest` e `@AfterTest`.

## Muitos casos, uma tabela

Quando só os números mudam, uma tabela diz mais que seis funções. O JUnit 4 tem um executor para isso:

```kotlin DuracaoTest.kt
import kotlin.test.*
import org.junit.runner.RunWith
import org.junit.runners.Parameterized

fun duracao(minutos: Int) = when {
    minutos < 60 -> "$minutos min"
    minutos % 60 == 0 -> "${minutos / 60} h"
    else -> "${minutos / 60} h ${minutos % 60}"
}

@RunWith(Parameterized::class)
class DuracaoTest(private val minutos: Int, private val texto: String) {
    @Test
    fun escreve() = assertEquals(texto, duracao(minutos))

    companion object {
        @JvmStatic
        @Parameterized.Parameters(name = "{0} vira {1}")
        fun casos() = listOf(
            arrayOf<Any>(59, "59 min"),
            arrayOf<Any>(60, "1 h"),
            arrayOf<Any>(61, "1 h 1"),
            arrayOf<Any>(120, "2 h"),
        )
    }
}
```

```text
DuracaoTest
  ✔ escreve[59 vira 59 min]
  ✔ escreve[60 vira 1 h]
  ✔ escreve[61 vira 1 h 1]
  ✔ escreve[120 vira 2 h]
4 testes, 0 falhas
```

Cada linha é um teste separado. Se só a de 61 falhar, só ela fica vermelha.

## MockK: ensinar e cobrar

A regra: a chuva cancela os passeios, e o tutor recebe **uma** mensagem. A previsão vem de um serviço, e a mensagem sai por outro.

```kotlin Chuva.kt
interface Previsao { suspend fun chanceDeChuva(hora: Int): Int }
interface Mensagens { fun enviar(tutor: String, texto: String) }

class AvisarChuva(private val previsao: Previsao, private val mensagens: Mensagens) {
    suspend fun conferir(tutor: String, hora: Int) {
        val chance = previsao.chanceDeChuva(hora)
        if (chance >= 70) mensagens.enviar(tutor, "Chance de chuva: $chance%. Quer remarcar?")
    }
}
```

```kotlin AvisarChuvaTest.kt
import io.mockk.*
import kotlin.test.*
import kotlinx.coroutines.test.runTest

class AvisarChuvaTest {
    private val previsao = mockk<Previsao>()
    private val mensagens = mockk<Mensagens>(relaxUnitFun = true)
    private val avisar = AvisarChuva(previsao, mensagens)

    @Test
    fun `com chuva provável, o tutor recebe a chance`() = runTest {
        coEvery { previsao.chanceDeChuva(any()) } returns 85
        val texto = slot<String>()

        avisar.conferir("Ana", hora = 9)

        verify(exactly = 1) { mensagens.enviar("Ana", capture(texto)) }
        assertContains(texto.captured, "85%")
    }

    @Test
    fun `com tempo firme, ninguém é incomodado`() = runTest {
        coEvery { previsao.chanceDeChuva(9) } returns 20

        avisar.conferir("Ana", hora = 9)

        verify { mensagens wasNot Called }
    }
}
```

```text
AvisarChuvaTest
  ✔ com chuva provável, o tutor recebe a chance
  ✔ com tempo firme, ninguém é incomodado
2 testes, 0 falhas
```

| Peça | Para quê |
| --- | --- |
| `every { } returns` | Ensina a resposta |
| `coEvery`, `coVerify` | O mesmo, para funções [`suspend`](/conceitos/funcoes-suspend-em-kotlin) |
| `throws` | Ensina a falhar: `coEvery { ... } throws IOException()` |
| `any()` | Aceita qualquer argumento |
| `verify(exactly = n)` | Cobra quantas vezes |
| `slot()` e `capture` | Guarda o argumento recebido, para examinar |
| `relaxUnitFun = true` | Funções que não devolvem nada não precisam ser ensinadas |

Aqui o mock é a escolha certa, porque o **envio é o resultado** da regra. Para um repositório, prefira um [fake](/conceitos/fakes-ou-mocks-em-kotlin).

## Ler a falha

Dois recados aparecem toda semana. Provocamos os dois:

```kotlin Falhas.kt
import io.mockk.*
import kotlin.test.*
import kotlinx.coroutines.test.runTest

class FalhasTest {
    private val previsao = mockk<Previsao>()
    private val mensagens = mockk<Mensagens>(relaxUnitFun = true)

    @Test
    fun `esqueci de ensinar`() = runTest {
        AvisarChuva(previsao, mensagens).conferir("Ana", 9)
    }

    @Test
    fun `cobrei a pessoa errada`() = runTest {
        coEvery { previsao.chanceDeChuva(9) } returns 85
        AvisarChuva(previsao, mensagens).conferir("Ana", 9)
        verify { mensagens.enviar("Beto", any()) }
    }
}
```

```text
FalhasTest
  ✘ esqueci de ensinar
      MockKException: no answer found for Previsao(#9).chanceDeChuva(9, continuation {}) [chanceDeChuva(Int, Continuation): Int] among the configured answers: () (Falhas.kt:11)
  ✘ cobrei a pessoa errada
      Verification failed: call 1 of 1: Mensagens(#7).enviar(eq(Beto), any<String>())). Only one matching call to Mensagens(#7)/enviar(String, String) happened, but arguments are not matching:
      [0]: argument: Ana, matcher: eq(Beto), result: -
      [1]: argument: Chance de chuva: 85%. Quer remarcar?, matcher: any<String>(), result: + (Falhas.kt:18)
2 testes, 2 falhas
```

O primeiro, *no answer found*, diz que ninguém ensinou aquela chamada. É proteção: um mock que inventasse zero faria o teste passar por engano. O segundo mostra o que chegou e o que era esperado, argumento por argumento.

## Instalar e rodar

```kotlin app/build.gradle.kts
dependencies {
    testImplementation(kotlin("test"))
    testImplementation("junit:junit:4.13.2")
    testImplementation("io.mockk:mockk:1.14.13")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")
}
```

```bash Terminal
./gradlew testDebugUnitTest
./gradlew testDebugUnitTest --tests "*AgendaTest"
```

O primeiro comando roda todos. O segundo, só uma classe. O relatório fica em `app/build/reports/tests/`. No Android Studio, o triângulo verde ao lado da função roda uma só.

O JUnit já está na versão 6, mas a documentação do Android ainda escreve os testes locais com o **4**, e é com ele que as regras do Compose e o Robolectric funcionam. O `kotlin.test` ajuda aqui: `@Test` e `assertEquals` são os mesmos nos dois.

> [!nao] Imitar função estática para fugir do desenho
>
> O MockK troca até `object` e funções soltas, com `mockkObject` e `mockkStatic`. Isso muda o programa **inteiro** até alguém desfazer, e um teste passa a estragar o outro. Se o código chama `System.currentTimeMillis()`, receba um [relógio](/conceitos/solid-em-kotlin) no construtor.

> [!atencao] Veja o vermelho primeiro
>
> Um teste que nunca falhou pode estar conferindo nada. Estrague a regra de propósito, troque `>= 70` por `> 100`, e rode. Se continuar verde, o defeito está no teste.
