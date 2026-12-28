> [!definicao]
>
> O **`runTest`** roda um teste que chama funções [`suspend`](/conceitos/funcoes-suspend-em-kotlin). Ele usa um **relógio de mentira**: quando todas as coroutines estão esperando, o relógio pula para a próxima hora marcada. Assim, um `delay` de uma hora termina num instante, e tudo acontece na ordem certa.

> [!analogia] O filme no avanço rápido
>
> Você quer conferir a cena do minuto 90. Ninguém fica sentado uma hora e meia: aperta o **avanço**, e o filme pula os trechos parados. A história continua na **mesma ordem**, só que sem a espera. E dá para parar no minuto 89, olhar, andar **mais um** e olhar de novo. O controle remoto está na sua mão, e não na do filme.

```animacao
filme-no-avanco-kt
```

## Trinta e um minutos num instante

O Passeador manda o resumo do passeio. Se a rede falha, ele espera e tenta de novo, cada vez mais tarde:

```kotlin EnviarResumo.kt
import java.io.IOException
import kotlin.time.Duration.Companion.minutes
import kotlinx.coroutines.delay

class EnviarResumo(private val mandar: suspend () -> Unit) {
    /** Devolve em qual tentativa conseguiu. */
    suspend operator fun invoke(): Int {
        var espera = 1.minutes
        repeat(3) { i ->
            try {
                mandar()
                return i + 1
            } catch (e: IOException) {
                delay(espera)
                espera *= 5
            }
        }
        mandar() // a última: se falhar, o erro sai daqui
        return 4
    }
}
```

```kotlin EnviarResumoTest.kt
import java.io.IOException
import kotlin.test.*
import kotlin.time.Duration.Companion.minutes
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.*

@OptIn(ExperimentalCoroutinesApi::class)
class EnviarResumoTest {
    @Test
    fun `espera 1, 5 e 25 minutos e então consegue`() = runTest {
        var falhas = 3
        val enviar = EnviarResumo { if (falhas-- > 0) throw IOException("caiu") }

        assertEquals(4, enviar())
        assertEquals(31.minutes.inWholeMilliseconds, currentTime)
    }
}
```

```text
EnviarResumoTest
  ✔ espera 1, 5 e 25 minutos e então consegue
1 teste, 0 falhas
```

O `currentTime` é a hora do relógio de mentira, em milissegundos. Ele prova que as esperas foram as combinadas, e o teste não levou nem um segundo.

O pulo só funciona com o relógio do teste. Se o código trocar para `Dispatchers.IO` lá dentro, o `delay` é de verdade.

## Quem lançou precisa esperar

Esta classe salva em segundo plano. O [dispatcher](/conceitos/dispatchers-em-kotlin) vem de fora, com um valor padrão:

```kotlin Salvador.kt
import kotlinx.coroutines.*

class Salvador(
    private val escopo: CoroutineScope,
    private val io: CoroutineDispatcher = Dispatchers.IO,
) {
    val salvos = mutableListOf<String>()

    fun salvar(cao: String) {
        escopo.launch(io) { salvos += cao }
    }
}
```

O primeiro teste parece certo, e falha:

```kotlin SalvadorTest.kt
import kotlin.test.*
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.*

@OptIn(ExperimentalCoroutinesApi::class)
class SalvadorTest {
    @Test
    fun `sem deixar rodar`() = runTest {
        val salvador = Salvador(this, StandardTestDispatcher(testScheduler))
        salvador.salvar("Rex")
        assertEquals(listOf("Rex"), salvador.salvos)
    }

    @Test
    fun `deixando rodar`() = runTest {
        val salvador = Salvador(this, StandardTestDispatcher(testScheduler))
        salvador.salvar("Rex")
        advanceUntilIdle()
        assertEquals(listOf("Rex"), salvador.salvos)
    }
}
```

```text
SalvadorTest
  ✘ sem deixar rodar
      expected:<[Rex]> but was:<[]> (SalvadorTest.kt:11)
  ✔ deixando rodar
2 testes, 1 falha
```

O `launch` só põe o trabalho na **fila**. Quem segura a vez é o próprio teste, que ainda não parou. Há três jeitos de ceder:

| Função | O que faz |
| --- | --- |
| `runCurrent()` | Roda o que está marcado para **agora** |
| `advanceTimeBy(d)` | Adianta o relógio e roda o que vencer antes desse ponto |
| `advanceUntilIdle()` | Adianta até a fila acabar |

Note o `testScheduler` entregue ao dispatcher. É o relógio. Com dois relógios no mesmo teste, um não sabe do outro, e as esperas não batem.

## ViewModel: trocar o Main

O `viewModelScope` usa o `Dispatchers.Main`, a thread da tela. No computador não há tela, então ele não existe:

```kotlin AgendaViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

interface Passeios {
    val todos: Flow<List<String>>
    suspend fun marcar(cao: String)
}

class AgendaViewModel(private val passeios: Passeios) : ViewModel() {
    val titulo: StateFlow<String> = passeios.todos
        .map { if (it.isEmpty()) "Dia livre" else "${it.size} passeios" }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), "Carregando")

    fun marcar(cao: String) {
        viewModelScope.launch { passeios.marcar(cao) }
    }
}

class PasseiosFake : Passeios {
    override val todos = MutableStateFlow(emptyList<String>())
    override suspend fun marcar(cao: String) { todos.update { it + cao } }
}
```

A troca é igual em todo teste de ViewModel. Por isso, vira uma **regra** do JUnit, um pedaço de código que roda antes e depois de cada teste:

```kotlin MainDispatcherRule.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import org.junit.rules.TestWatcher
import org.junit.runner.Description

@OptIn(ExperimentalCoroutinesApi::class)
class MainDispatcherRule(
    private val dispatcher: TestDispatcher = UnconfinedTestDispatcher(),
) : TestWatcher() {
    override fun starting(description: Description) = Dispatchers.setMain(dispatcher)
    override fun finished(description: Description) = Dispatchers.resetMain()
}
```

```kotlin AgendaViewModelTest.kt
import kotlin.test.*
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.*
import org.junit.Rule

@OptIn(ExperimentalCoroutinesApi::class)
class AgendaViewModelTest {
    @get:Rule val main = MainDispatcherRule()

    @Test
    fun `ninguém está ouvindo`() = runTest {
        val vm = AgendaViewModel(PasseiosFake())
        vm.marcar("Rex")
        assertEquals("1 passeios", vm.titulo.value)
    }

    @Test
    fun `alguém está ouvindo`() = runTest {
        val vm = AgendaViewModel(PasseiosFake())
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { vm.titulo.collect {} }

        assertEquals("Dia livre", vm.titulo.value)
        vm.marcar("Rex")
        assertEquals("1 passeios", vm.titulo.value)
    }
}
```

```text
AgendaViewModelTest
  ✘ ninguém está ouvindo
      expected:<[1 passeios]> but was:<[Carregando]> (AgendaViewModelTest.kt:15)
  ✔ alguém está ouvindo
2 testes, 1 falha
```

O primeiro erro é o mais traiçoeiro deste artigo. O [`WhileSubscribed`](/conceitos/stateflow-e-sharedflow-em-kotlin) só liga a fonte quando há **alguém coletando**. Sem ouvinte, o valor fica no inicial para sempre. O teste então faz o papel da tela: coleta e descarta.

O **`backgroundScope`** é o lugar do que nunca termina. O `runTest` o cancela no fim. Com `launch` comum, ele esperaria essa coleta acabar, o que não acontece nunca.

De quebra, o teste mostra outra coisa a consertar: “1 passeios”. Está na regra, e não na tela, e um [plural](/conceitos/recursos-telas-e-idiomas-em-kotlin) resolve.

## Dois dispatchers de teste

| | `StandardTestDispatcher` | `UnconfinedTestDispatcher` |
| --- | --- | --- |
| Uma coroutine nova | Entra na fila | Começa na hora |
| Parecido com o real | Mais | Menos |
| Bom para | Ordem, concorrência, prazos | Coletar estado, casos diretos |

O `runTest` usa o primeiro. A regra acima usa o segundo para o `Main`, como na documentação do Android, porque deixa o teste de estado mais curto. Quando a **ordem** importa, passe um `StandardTestDispatcher()` para a regra.

## Só o Flow

Um [fluxo](/conceitos/flow-em-kotlin) que termina pode virar lista. Para um que não termina, pegue só um pedaço:

```kotlin FluxoTest.kt
import kotlin.test.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.runTest

class FluxoTest {
    private val voltas = flow { var n = 0; while (true) emit(++n) }

    @Test
    fun `as três primeiras voltas`() = runTest {
        assertEquals(listOf(1, 2, 3), voltas.take(3).toList())
    }
}
```

```text
FluxoTest
  ✔ as três primeiras voltas
1 teste, 0 falhas
```

Quando importa conferir **um valor de cada vez**, com ações no meio, use a [Turbine](/conceitos/turbine-para-testar-flow-em-kotlin).

> [!nao] `Thread.sleep(500)` para “dar tempo”
>
> Num computador carregado, meio segundo não basta, e o teste falha às vezes. Num rápido, sobra, e cem testes gastam um minuto à toa. Troque o dispatcher e use o relógio do teste.

> [!atencao] O laço que não acaba
>
> Uma função com `while (true) { delay(1.minutes) }` prende o `advanceUntilIdle()` para sempre, pois sempre há mais um horário na fila. Lance-a no `backgroundScope` e ande com `advanceTimeBy`, minuto a minuto.
