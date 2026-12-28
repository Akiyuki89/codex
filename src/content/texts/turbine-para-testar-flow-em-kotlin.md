> [!definicao]
>
> A **Turbine** é uma biblioteca de testes para [`Flow`](/conceitos/flow-em-kotlin). Ela coleta o fluxo por você e guarda cada acontecimento numa fila: um valor, um erro ou o fim. O teste vai tirando da fila, **um por um**, e diz o que esperava. Se vier algo a mais, a menos ou fora de ordem, ele falha.

> [!analogia] As malas na esteira do aeroporto
>
> Você está diante da **esteira** com uma lista: mala azul, mochila, violão. A cada volume que sai, você confere e **retira**. Se passa muito tempo e nada vem, você vai ao balcão. E, antes de ir embora, olha para trás: se ficou uma caixa **rodando sozinha** na esteira, algo está errado, mesmo que as suas três malas estejam no carrinho.

```animacao
malas-na-esteira-kt
```

## Um valor de cada vez

Durante o passeio, o aplicativo mostra a distância. Este fluxo soma os trechos e avisa quando completa cada quilômetro:

```kotlin Marcos.kt
import kotlinx.coroutines.flow.*

/** Recebe trechos em metros e emite 1, 2, 3... a cada quilômetro completo. */
fun Flow<Int>.quilometros(): Flow<Int> = flow {
    var metros = 0
    var avisados = 0
    collect { trecho ->
        require(trecho >= 0) { "trecho negativo: $trecho" }
        metros += trecho
        while (metros / 1_000 > avisados) emit(++avisados)
    }
}
```

```kotlin MarcosTest.kt
import app.cash.turbine.test
import kotlin.test.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.runTest

class MarcosTest {
    @Test
    fun `avisa a cada quilômetro completo`() = runTest {
        val trechos = MutableSharedFlow<Int>()

        trechos.quilometros().test {
            trechos.emit(900)
            expectNoEvents()

            trechos.emit(200)
            assertEquals(1, awaitItem())

            trechos.emit(2_000)
            assertEquals(2, awaitItem())
            assertEquals(3, awaitItem())
        }
    }

    @Test
    fun `trecho negativo derruba o fluxo`() = runTest {
        flowOf(1_000, -5).quilometros().test {
            assertEquals(1, awaitItem())
            assertEquals("trecho negativo: -5", awaitError().message)
        }
    }
}
```

```text
MarcosTest
  ✔ avisa a cada quilômetro completo
  ✔ trecho negativo derruba o fluxo
2 testes, 0 falhas
```

Sem a Turbine, o primeiro teste pediria uma coroutine à parte, uma lista, um `runCurrent()` a cada passo e o cancelamento no fim.

| Função | O que espera |
| --- | --- |
| `awaitItem()` | Um valor |
| `awaitComplete()` | O fim normal do fluxo |
| `awaitError()` | Uma exceção, e a devolve |
| `expectNoEvents()` | Nada na fila **neste instante** |
| `skipItems(n)` | Pula `n` valores |
| `expectMostRecentItem()` | O último que chegou, ignorando os anteriores |
| `cancelAndIgnoreRemainingEvents()` | Encerra sem conferir o resto |

## A mala esquecida

É aqui que ela ganha de um `toList()`. O segundo teste espera um aviso que não vem, e o primeiro esquece um que veio:

```kotlin Sobrou.kt
import app.cash.turbine.test
import kotlin.test.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.runTest

class SobrouTest {
    @Test
    fun `sobrou um valor na fila`() = runTest {
        flowOf(2_000).quilometros().test {
            assertEquals(1, awaitItem())
        }
    }

    @Test
    fun `esperei à toa`() = runTest {
        MutableSharedFlow<Int>().quilometros().test {
            awaitItem()
        }
    }
}
```

```text
SobrouTest
  ✘ sobrou um valor na fila
      Unconsumed events found:
       - Item(2)
       - Complete (Sobrou.kt:9)
  ✘ esperei à toa
      No value produced in 3s (Sobrou.kt:15)
2 testes, 2 falhas
```

“Emitiu **um a mais**” é um defeito comum: a tela pisca duas vezes, a mensagem aparece repetida. Uma conferência que só olha o último valor não o veria.

O limite de espera padrão é de três segundos **de verdade**, mesmo dentro do `runTest`. Para mudar: `test(timeout = 10.seconds)`.

## Estado: nem todo passo aparece

Um [`StateFlow`](/conceitos/stateflow-e-sharedflow-em-kotlin) entrega o valor **atual** assim que alguém chega. E, se mudar duas vezes antes de quem ouve ter a vez, entrega só a última:

```kotlin EstadoTest.kt
import app.cash.turbine.test
import kotlin.test.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.runTest

class EstadoTest {
    private val estado = MutableStateFlow("parado")

    @Test
    fun `ouvindo direto, os dois passos aparecem`() = runTest {
        estado.test {
            assertEquals("parado", awaitItem())
            estado.value = "carregando"
            estado.value = "pronto"
            assertEquals("carregando", awaitItem())
            assertEquals("pronto", awaitItem())
        }
    }

    @Test
    fun `com um stateIn no caminho, só o último`() = runTest {
        val naTela = estado.map { it.uppercase() }.stateIn(backgroundScope, SharingStarted.Eagerly, "PARADO")
        naTela.test {
            assertEquals("PARADO", awaitItem())
            estado.value = "carregando"
            estado.value = "pronto"
            assertEquals("PRONTO", awaitItem())
        }
    }
}
```

```text
EstadoTest
  ✔ ouvindo direto, os dois passos aparecem
  ✔ com um stateIn no caminho, só o último
2 testes, 0 falhas
```

A Turbine ouve com **pressa**: a cada mudança, ela atende na hora. A tela não é assim. No segundo teste há um intermediário que espera a vez, e o “carregando” se perde, como se perderia no celular.

A lição é não exigir um estado passageiro só porque hoje ele aparece. Confira o estado **final**. Se o passageiro importa, faça a operação de mentira demorar, com um `delay` no [fake](/conceitos/fakes-ou-mocks-em-kotlin).

## Dois fluxos juntos

Uma ação pode mudar o estado e, ao mesmo tempo, mandar um aviso por outro fluxo. O `testIn` abre as duas filas:

```kotlin DoisTest.kt
import app.cash.turbine.turbineScope
import kotlin.test.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.runTest

class Cronometro {
    val correndo = MutableStateFlow(false)
    val avisos = MutableSharedFlow<String>()
    suspend fun comecar() { correndo.value = true; avisos.emit("Bom passeio!") }
}

class DoisTest {
    @Test
    fun `começar muda o estado e avisa uma vez`() = runTest {
        turbineScope {
            val cronometro = Cronometro()
            val correndo = cronometro.correndo.testIn(backgroundScope)
            val avisos = cronometro.avisos.testIn(backgroundScope)
            assertFalse(correndo.awaitItem())

            cronometro.comecar()

            assertTrue(correndo.awaitItem())
            assertEquals("Bom passeio!", avisos.awaitItem())
        }
    }
}
```

```text
DoisTest
  ✔ começar muda o estado e avisa uma vez
1 teste, 0 falhas
```

O `backgroundScope` encerra as duas coletas no fim do teste.

## Vale a dependência?

| Situação | Use |
| --- | --- |
| Quero só o primeiro valor | `first()` |
| O fluxo termina, e quero todos | `toList()` |
| Quero o estado depois de uma ação | [`backgroundScope` e `.value`](/conceitos/testes-de-coroutines-e-flow-em-kotlin) |
| Importa a ordem, a quantidade ou o erro, com ações no meio | Turbine |

É uma dependência só de teste, `testImplementation("app.cash.turbine:turbine:1.2.1")`, e não vai para o aplicativo.

> [!nao] `cancelAndIgnoreRemainingEvents()` em todo teste
>
> Ele cala a reclamação do que sobrou, que é metade do valor da biblioteca. Use quando o resto **não interessa** àquele teste, e não para fazer o vermelho sumir.

> [!atencao] Uma Turbine sem Flow
>
> A classe `Turbine<T>()` também existe sozinha. Dentro de um fake, `val enviados = Turbine<String>()` deixa o teste escrever `enviados.awaitItem()` e **esperar** a chamada acontecer, em vez de adivinhar quando ela já aconteceu.
