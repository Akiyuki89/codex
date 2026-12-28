> [!definicao]
>
> Uma **entidade** é uma coisa do seu negócio, com os dados e as regras que valem **sempre**: um passeio, um cão. Um **caso de uso** é uma **ação** que alguém pede ao aplicativo: marcar um passeio, encerrar um passeio. A ação usa as entidades e o que mais precisar, do começo ao fim.

> [!analogia] As peças e as jogadas do xadrez
>
> O **cavalo** sabe como anda, em L, em qualquer partida. É regra dele. O **roque** é outra coisa: uma jogada, que envolve o rei, a torre e condições do tabuleiro. Não é regra do rei nem da torre. As entidades são as peças. Os casos de uso são as jogadas. E o tabuleiro pode ser de madeira ou de vidro, que o jogo é o mesmo.

```animacao
pecas-e-jogadas-kt
```

## A entidade

```kotlin Passeio.kt
import java.time.Duration
import java.time.LocalDateTime

@JvmInline
value class CaoId(val valor: Int)

data class Passeio(
    val cao: CaoId,
    val inicio: LocalDateTime,
    val duracao: Duration,
    val encerradoEm: LocalDateTime? = null,
) {
    init {
        require(duracao >= MINIMO) { "Um passeio tem no mínimo ${MINIMO.toMinutes()} minutos" }
    }

    val fim: LocalDateTime get() = inicio + duracao

    fun encosta(outro: Passeio) = inicio < outro.fim && fim > outro.inicio

    fun encerrar(agora: LocalDateTime): Passeio {
        check(encerradoEm == null) { "Este passeio já foi encerrado" }
        check(agora >= inicio) { "Este passeio ainda não começou" }
        return copy(encerradoEm = agora)
    }

    companion object {
        val MINIMO: Duration = Duration.ofMinutes(15)
    }
}
```

Três cuidados:

1. **Não nasce errada.** O [`require`](/conceitos/require-check-e-error-em-kotlin) no `init` garante que, em qualquer canto do aplicativo, um `Passeio` tem 15 minutos ou mais. Ninguém precisa conferir de novo.
2. **Fala a língua do negócio.** `encosta` e `encerrar` são palavras que o dono do serviço usaria.
3. **Não sabe de fora.** Não há tabela, JSON nem cor. A hora de “agora” vem de fora, e assim o teste escolhe que horas são.

## O caso de uso

Marcar envolve mais que um passeio: os outros já marcados, e o limite de quatro cães por vez. Nenhuma entidade sozinha sabe disso.

```kotlin MarcarPasseio.kt
interface Passeios {
    suspend fun doDia(dia: java.time.LocalDate): List<Passeio>
    suspend fun guardar(passeio: Passeio)
}

sealed interface Marcacao {
    data class Feita(val passeio: Passeio) : Marcacao
    data class LotadoNoHorario(val juntos: Int) : Marcacao
    data object CaoJaTemPasseio : Marcacao
}

class MarcarPasseio(private val passeios: Passeios, private val limite: Int = 4) {
    suspend operator fun invoke(novo: Passeio): Marcacao {
        val juntos = passeios.doDia(novo.inicio.toLocalDate()).filter { it.encosta(novo) }

        return when {
            juntos.any { it.cao == novo.cao } -> Marcacao.CaoJaTemPasseio
            juntos.size >= limite -> Marcacao.LotadoNoHorario(juntos.size)
            else -> {
                passeios.guardar(novo)
                Marcacao.Feita(novo)
            }
        }
    }
}
```

- O nome é um **verbo**, do ponto de vista de quem usa: `MarcarPasseio`, `EncerrarPasseio`.
- Tem **uma** função pública. O `operator fun invoke` permite escrever `marcar(passeio)`.
- Devolve uma [sealed interface](/conceitos/sealed-class-e-sealed-interface-em-kotlin): o que aconteceu, com os dados. Quem escolhe a **frase** é a tela.
- Não guarda nada entre uma chamada e outra.

## Testar é ler a regra

```kotlin Confere.kt
import java.time.*
import kotlinx.coroutines.runBlocking

class NaMemoria : Passeios {
    val lista = mutableListOf<Passeio>()
    override suspend fun doDia(dia: LocalDate) = lista.filter { it.inicio.toLocalDate() == dia }
    override suspend fun guardar(passeio: Passeio) { lista += passeio }
}

fun as8(cao: Int, minuto: Int = 0) =
    Passeio(CaoId(cao), LocalDateTime.of(2027, 1, 5, 8, minuto), Duration.ofMinutes(30))

fun main() = runBlocking {
    val marcar = MarcarPasseio(NaMemoria(), limite = 2)

    println(marcar(as8(cao = 1))::class.simpleName)
    println(marcar(as8(cao = 1, minuto = 10)))
    println(marcar(as8(cao = 2))::class.simpleName)
    println(marcar(as8(cao = 3)))

    val rex = as8(cao = 1)
    println(runCatching { rex.encerrar(rex.inicio.minusMinutes(5)) }.exceptionOrNull()?.message)
}
```

```text
Feita
CaoJaTemPasseio
Feita
LotadoNoHorario(juntos=2)
Este passeio ainda não começou
```

## Quando criar um caso de uso

| Situação | Crie? |
| --- | --- |
| A ação junta dois ou mais repositórios | Sim |
| A mesma regra aparece em duas telas | Sim |
| Há uma decisão que o dono do negócio discutiria | Sim |
| Só chama `repositorio.listar()` e devolve | Não. O ViewModel chama direto |

A documentação do Android trata essa camada como **opcional**, e recomenda-a em aplicativos grandes. Vinte casos de uso de uma linha não são arquitetura: são vinte arquivos a mais.

> [!nao] A entidade igual à tabela
>
> Pôr `@Entity` do Room e `@SerialName` do JSON na mesma classe do domínio parece economia. No dia em que o servidor renomear um campo, a regra de negócio muda sem motivo. Cada um com a sua classe, e uma [tradução no meio](/conceitos/mapear-dados-entre-camadas-em-kotlin).

> [!atencao] Regra que olha o relógio
>
> `LocalDateTime.now()` dentro da entidade faz o teste passar de manhã e falhar à noite. Receba o instante por parâmetro, ou um `Clock` no construtor do caso de uso. Vale também para sorteio e para o gerador de ids.
