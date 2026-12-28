> [!definicao]
>
> Um **dublê de teste** ocupa o lugar de uma peça cara ou incerta, como o banco, a rede ou o relógio. O **fake** funciona de verdade, de um jeito simples. O **mock** não funciona: ele responde o que você mandou e **anota** as chamadas, para o teste conferir depois.

> [!analogia] O caixa em treinamento
>
> A moça nova do supermercado treina de dois jeitos. No primeiro, com uma gaveta de **dinheiro de brinquedo**: ela cobra, dá o troco, e no fim alguém conta a gaveta. Não importa a ordem dos gestos, importa **a conta fechar**. No segundo, um fiscal com uma prancheta marca cada gesto: “abriu a gaveta uma vez, disse bom dia”. Se ela trocar a ordem e acertar o troco, o fiscal reprova.

```animacao
caixa-em-treino-kt
```

## A mesma regra, dois testes

O caso de uso marca um passeio se o horário estiver livre, e avisa o tutor:

```kotlin MarcarPasseio.kt
data class Passeio(val cao: String, val inicio: Int, val minutos: Int) {
    fun bate(outro: Passeio) =
        inicio < outro.inicio + outro.minutos && outro.inicio < inicio + minutos
}

interface Passeios {
    suspend fun todos(): List<Passeio>
    suspend fun salvar(passeios: List<Passeio>)
}

interface Avisos { suspend fun avisar(texto: String) }

class MarcarPasseio(private val passeios: Passeios, private val avisos: Avisos) {
    suspend operator fun invoke(novo: Passeio): Boolean {
        if (passeios.todos().any { it.bate(novo) }) return false
        passeios.salvar(listOf(novo))
        avisos.avisar("${novo.cao} marcado")
        return true
    }
}
```

Os dublês **fake** são classes comuns, escritas uma vez:

```kotlin Fakes.kt
class PasseiosFake(vararg iniciais: Passeio) : Passeios {
    private val lista = iniciais.toMutableList()
    override suspend fun todos() = lista.toList()
    override suspend fun salvar(passeios: List<Passeio>) { lista += passeios }
}

class AvisosFake : Avisos {
    val enviados = mutableListOf<String>()
    override suspend fun avisar(texto: String) { enviados += texto }
}
```

E o teste olha para o **resultado**:

```kotlin MarcarComFakeTest.kt
import kotlin.test.*
import kotlinx.coroutines.test.runTest

class MarcarComFakeTest {
    private val rex = Passeio("Rex", inicio = 9 * 60, minutos = 60)
    private val passeios = PasseiosFake(rex)
    private val avisos = AvisosFake()
    private val marcar = MarcarPasseio(passeios, avisos)

    @Test
    fun `horário livre entra na agenda e avisa`() = runTest {
        val bia = Passeio("Bia", inicio = 10 * 60, minutos = 30)

        assertTrue(marcar(bia))
        assertEquals(listOf(rex, bia), passeios.todos())
        assertEquals(listOf("Bia marcado"), avisos.enviados)
    }

    @Test
    fun `horário ocupado não muda nada`() = runTest {
        assertFalse(marcar(Passeio("Bia", inicio = 9 * 60 + 30, minutos = 30)))
        assertEquals(listOf(rex), passeios.todos())
        assertEquals(emptyList(), avisos.enviados)
    }
}
```

```text
MarcarComFakeTest
  ✔ horário livre entra na agenda e avisa
  ✔ horário ocupado não muda nada
2 testes, 0 falhas
```

Com um **mock**, da biblioteca [MockK](/conceitos/testes-de-unidade-com-junit-e-mockk-em-kotlin), não há classe para escrever. Você descreve as respostas e confere as chamadas. O `coEvery` é o “quando perguntarem”, e o `coVerify` é o “aconteceu?”:

```kotlin MarcarComMock.kt
import io.mockk.*
import kotlin.test.*
import kotlinx.coroutines.test.runTest

class MarcarComMockTest {
    private val passeios = mockk<Passeios>(relaxUnitFun = true)
    private val avisos = mockk<Avisos>(relaxUnitFun = true)
    private val marcar = MarcarPasseio(passeios, avisos)

    @Test
    fun `horário livre é salvo`() = runTest {
        val bia = Passeio("Bia", inicio = 10 * 60, minutos = 30)
        coEvery { passeios.todos() } returns emptyList()

        assertTrue(marcar(bia))
        coVerify(exactly = 1) { passeios.salvar(listOf(bia)) }
    }
}
```

```text
MarcarComMockTest
  ✔ horário livre é salvo
1 teste, 0 falhas
```

Até aqui, empate.

## O dia da arrumação

Meses depois, alguém deixa a interface melhor. Para um passeio só, há agora uma função própria, `salvarUm`, e o caso de uso passa a chamá-la. O aplicativo faz **exatamente** o mesmo que antes. Rodamos os dois testes de novo, sem mexer neles:


```text
MarcarComFakeTest
  ✔ horário livre entra na agenda e avisa
  ✔ horário ocupado não muda nada
MarcarComMockTest
  ✘ horário livre é salvo
      Verification failed: call 1 of 1: Passeios(#5).salvar(eq([Passeio(cao=Bia, inicio=600, minutos=30)]), any())) was not called.
      
      Calls to same mock:
      1) Passeios(#5).todos(continuation {})
      2) Passeios(#5).salvarUm(Passeio(cao=Bia, inicio=600, minutos=30), continuation {})
...
```

O teste com mock ficou vermelho **sem defeito nenhum**. Ele não conferia se o passeio foi guardado, e sim **por qual função**. Multiplique por duzentos testes e ninguém mais arruma a casa.

## Os nomes

| Dublê | O que faz | Exemplo |
| --- | --- | --- |
| **Fake** | Funciona, com menos | Uma lista no lugar do banco |
| **Stub** | Só devolve uma resposta pronta | “A previsão é sempre chuva” |
| **Mock** | Responde e cobra as chamadas | “`avisar` foi chamado uma vez?” |
| **Spy** | Uma peça real, observada | Raro. Costuma indicar classe grande demais |
| **Dummy** | Só ocupa o lugar do parâmetro | `aoTocar = {}` |

A documentação do Android recomenda o **fake** como primeira escolha.

Use mock quando a **chamada é o resultado**: “a cobrança foi enviada uma vez só”, “nada foi mandado para a estatística sem permissão”. E quando a peça é de uma biblioteca, com vinte funções, e você só usa uma.

## O fake também pode mentir

E se o `PasseiosFake` aceitar um passeio repetido que o banco recusaria? Os testes passam, e o aplicativo quebra. A defesa é escrever as perguntas **uma vez** e fazê-las aos dois:

```kotlin ContratoDePasseios.kt
import kotlin.test.*
import kotlinx.coroutines.test.runTest

abstract class ContratoDePasseios {
    abstract fun criar(): Passeios

    @Test
    fun `o que foi salvo aparece`() = runTest {
        val passeios = criar()
        passeios.salvar(listOf(Passeio("Rex", 540, 30)))
        assertEquals(listOf("Rex"), passeios.todos().map { it.cao })
    }
}

class PasseiosFakeTest : ContratoDePasseios() {
    override fun criar() = PasseiosFake()
}
```

O `PasseiosNoRoomTest` herda do mesmo contrato e devolve o repositório real, com um [banco em memória](/conceitos/testes-do-room). Se um dia os dois discordarem, um dos testes avisa.

> [!nao] Mock de classe de dados
>
> `mockk<Passeio>()` para “não precisar preencher tudo”. Um objeto de dados não tem comportamento para imitar: crie um de verdade. Se são muitos campos, faça uma função `umPasseio(cao = "Rex")` com valores padrão.

> [!atencao] Onde guardar os fakes
>
> Num projeto de vários módulos, todos precisam do mesmo `PasseiosFake`. Ponha-o num módulo só de testes, ou nas *test fixtures* do módulo dono da interface. Copiado em três lugares, ele envelhece em dois.
