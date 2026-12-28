> [!definicao]
>
> Uma falha nasce longe da pessoa: o servidor recusou, a internet caiu, o disco encheu. **Tratar de ponta a ponta** é cada camada traduzir a falha para a língua da próxima, até virar uma frase que diga **o que fazer agora**.

> [!analogia] O farmacêutico que traduz a receita
>
> A receita diz “posologia: 1 cp VO 8/8h”. O **farmacêutico** lê e escreve na caixa: **um comprimido, com água, às 7, às 15 e às 23 horas**. Ele não entrega o código, nem diz “tome direito”. E, quando a receita está **errada**, não inventa: liga para o médico. Há recado para o paciente, e há assunto para o médico.

```animacao
farmaceutico-kt
```

## Dois tipos de falha

| | Esperada | Defeito |
| --- | --- | --- |
| Exemplo | Sem internet, horário ocupado | `NullPointerException`, JSON que não faz sentido |
| De quem é a culpa | De ninguém | Do código |
| O que a pessoa pode fazer | Tentar de novo, escolher outro horário | Nada |
| O que você faz | Traduz e mostra | Registra e corrige |

Misturar os dois é a origem do “Ocorreu um erro inesperado”, que não ajuda ninguém.

## Na camada de dados: traduzir

```kotlin dominio/Falha.kt
sealed interface Falha {
    data object SemInternet : Falha
    data object SessaoVencida : Falha
    data class HorarioOcupado(val sugestao: String?) : Falha
    data object ServidorComProblema : Falha
}

sealed interface Resultado<out T> {
    data class Certo<T>(val valor: T) : Resultado<T>
    data class Errado(val falha: Falha) : Resultado<Nothing>
}
```

```kotlin dados/Traduz.kt
import java.io.IOException
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import retrofit2.HttpException

@Serializable
data class CorpoDoErro(val codigo: String = "", val sugestao: String? = null)

private val json = Json { ignoreUnknownKeys = true }

suspend fun <T> pedir(bloco: suspend () -> T): Resultado<T> = try {
    Resultado.Certo(bloco())
} catch (e: IOException) {
    Resultado.Errado(Falha.SemInternet)
} catch (e: HttpException) {
    Resultado.Errado(e.paraFalha() ?: throw e)
}

private fun HttpException.paraFalha(): Falha? = when (code()) {
    401 -> Falha.SessaoVencida
    409 -> {
        val texto = response()?.errorBody()?.string().orEmpty()
        val corpo = runCatching { json.decodeFromString<CorpoDoErro>(texto) }.getOrNull()
        Falha.HorarioOcupado(corpo?.sugestao)
    }
    in 500..599 -> Falha.ServidorComProblema
    else -> null
}
```

Quatro decisões estão aqui:

- `IOException` é a rede: sem sinal, tempo esgotado, servidor fora do ar.
- Um `409` que o servidor explicou vira **`HorarioOcupado`**, com a sugestão dele.
- Um `400`, ou outro código que ninguém previu, é **relançado**. Quer dizer que o aplicativo mandou algo errado, e é defeito.
- Não existe `catch (e: Exception)`. Ele pegaria também a `CancellationException`, e uma [coroutine cancelada](/conceitos/cancelamento-e-tempo-limite-em-kotlin) seguiria viva.

## No ViewModel: decidir o estado

```kotlin tela/MarcarViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

data class EstadoMarcar(val enviando: Boolean = false, val marcado: Boolean = false, val falha: Falha? = null)

class MarcarViewModel(private val marcar: suspend (hora: String) -> Resultado<Unit>) : ViewModel() {
    private val _estado = MutableStateFlow(EstadoMarcar())
    val estado = _estado.asStateFlow()

    fun aoMarcar(hora: String) {
        if (_estado.value.enviando) return
        _estado.value = EstadoMarcar(enviando = true)
        viewModelScope.launch {
            _estado.value = when (val r = marcar(hora)) {
                is Resultado.Certo -> EstadoMarcar(marcado = true)
                is Resultado.Errado -> EstadoMarcar(falha = r.falha)
            }
        }
    }
}
```

## Na tela: a frase e o botão

Só aqui há texto para gente. E cada falha tem uma **saída**:

```kotlin tela/Mensagem.kt
data class Mensagem(val frase: String, val botao: String)

fun Falha.paraMensagem() = when (this) {
    Falha.SemInternet -> Mensagem("Sem internet. O horário não foi marcado.", "Tentar de novo")
    Falha.SessaoVencida -> Mensagem("Entre de novo para continuar.", "Entrar")
    Falha.ServidorComProblema -> Mensagem("O problema é do nosso lado. Tente em alguns minutos.", "Tentar de novo")
    is Falha.HorarioOcupado -> Mensagem(
        frase = if (sugestao == null) "Esse horário já foi tomado." else "Esse horário já foi tomado. $sugestao está livre.",
        botao = "Escolher outro",
    )
}
```

O `when` sem `else` faz o compilador cobrar uma frase para cada falha nova.

Um servidor de teste responde de quatro jeitos, e o que chega à tela é:

```text
201 → Marcado
409 → Esse horário já foi tomado. 9h está livre. [Escolher outro]
503 → O problema é do nosso lado. Tente em alguns minutos. [Tentar de novo]
fora do ar → Sem internet. O horário não foi marcado. [Tentar de novo]
```

## Boas frases

| Em vez de | Escreva |
| --- | --- |
| “Erro 409” | “Esse horário já foi tomado. 9h está livre.” |
| “Falha na operação” | “Sem internet. O horário não foi marcado.” |
| “Tente novamente mais tarde” | “O problema é do nosso lado.” |

Diga **o que aconteceu com o que a pessoa fez**: foi marcado ou não? É a primeira pergunta de quem vê um erro.

> [!nao] catch que esconde
>
> `catch (e: Exception) { emptyList() }` transforma falha em “você não tem cães”. A pessoa acha que perdeu tudo, e você não recebe nenhum aviso. Lista vazia e falha são coisas diferentes, e a tela tem de saber qual é.

> [!atencao] Por que não usar runCatching aqui
>
> O [`runCatching`](/conceitos/runcatching-e-result-em-kotlin) pega **tudo**, inclusive o cancelamento e os defeitos de programação. Em código com coroutines, prefira o `try` com as exceções que você sabe tratar. O resto sobe, e o [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-kotlin) conta para você.
