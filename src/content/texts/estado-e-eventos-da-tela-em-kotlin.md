> [!definicao]
>
> O **estado da tela** (*UI state*) é um objeto que descreve **tudo** o que ela mostra neste instante. Um **evento** é algo que aconteceu: um toque, um erro, uma gravação que terminou. O estado **continua** valendo. O evento **passa**. Confundir os dois é a origem de telas que piscam e avisos que repetem.

> [!analogia] O semáforo e a buzina
>
> O **semáforo** está vermelho. Quem chega agora vê o vermelho, e quem chega daqui a dez segundos, também. É um estado. A **buzina** tocou: quem estava perto ouviu, e quem chegou depois não sabe que houve buzina. É um evento. Se o recado é importante, ninguém confia na buzina. Põe uma **placa**, e a tira quando todos leram.

```animacao
semaforo-e-buzina-kt
```

## Combinações impossíveis

O começo de quase todo mundo:

```kotlin Impossivel.kt
data class EstadoDeAntes(
    val carregando: Boolean = false,
    val erro: String? = null,
    val caes: List<String> = emptyList(),
)

fun main() {
    println(EstadoDeAntes(carregando = true, erro = "Sem internet", caes = listOf("Rex")))
}
```

```text
EstadoDeAntes(carregando=true, erro=Sem internet, caes=[Rex])
```

Está carregando, deu erro **e** tem dados. O que a tela mostra? Depende da ordem dos `if` de quem a escreveu.

## Casos que se excluem

Se só um vale por vez, diga isso ao compilador:

```kotlin EstadoDosCaes.kt
sealed interface EstadoDosCaes {
    data object Carregando : EstadoDosCaes
    data class Falhou(val semInternet: Boolean) : EstadoDosCaes
    data class Pronto(
        val caes: List<String>,
        val atualizando: Boolean = false,
        val avisos: List<Aviso> = emptyList(),
    ) : EstadoDosCaes
}

data class Aviso(val id: Long, val texto: String)
```

| Use | Quando |
| --- | --- |
| `sealed interface` | A tela mostra **uma coisa ou outra**: espera, erro, conteúdo |
| `data class` | As coisas **convivem**: a lista e o girinho de atualizando |
| As duas, uma dentro da outra | Quase sempre, como acima |

A tela trata todos, e o compilador cobra se faltar um:

```kotlin TelaCaes.kt
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.*

@Composable
fun TelaCaes(estado: EstadoDosCaes, aoTentarDeNovo: () -> Unit, aoMostrarAviso: (Long) -> Unit) {
    when (estado) {
        EstadoDosCaes.Carregando -> CircularProgressIndicator()

        is EstadoDosCaes.Falhou -> Column {
            Text(if (estado.semInternet) "Sem internet" else "Algo deu errado")
            Button(onClick = aoTentarDeNovo) { Text("Tentar de novo") }
        }

        is EstadoDosCaes.Pronto -> {
            val barra = remember { SnackbarHostState() }
            Column {
                for (cao in estado.caes) Text(cao)
                SnackbarHost(barra)
            }
            estado.avisos.firstOrNull()?.let { aviso ->
                LaunchedEffect(aviso.id) {
                    barra.showSnackbar(aviso.texto)
                    aoMostrarAviso(aviso.id)
                }
            }
        }
    }
}
```

## Do dado ao estado

O repositório entrega um [Flow](/conceitos/flow-em-kotlin), e o ViewModel o transforma no estado:

```kotlin CaesViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import java.io.IOException
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.*

interface Caes {
    fun todos(): Flow<List<String>>
    suspend fun apagar(nome: String)
}

@OptIn(ExperimentalCoroutinesApi::class)
class CaesViewModel(private val caes: Caes) : ViewModel() {
    private val tentativa = MutableStateFlow(0)
    private val avisos = MutableStateFlow(emptyList<Aviso>())

    val estado: StateFlow<EstadoDosCaes> = tentativa
        .flatMapLatest {
            combine(caes.todos(), avisos) { lista, avisos ->
                EstadoDosCaes.Pronto(lista, avisos = avisos) as EstadoDosCaes
            }
                .onStart { emit(EstadoDosCaes.Carregando) }
                .catch { emit(EstadoDosCaes.Falhou(semInternet = it is IOException)) }
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), EstadoDosCaes.Carregando)

    fun aoTentarDeNovo() = tentativa.update { it + 1 }

    fun avisar(texto: String) = avisos.update { it + Aviso(id = System.nanoTime(), texto) }

    fun aoMostrarAviso(id: Long) = avisos.update { lista -> lista.filterNot { it.id == id } }
}
```

Na primeira vez a internet falha, e na segunda funciona:

```text
abriu       : Sem internet | Tentar de novo
tentou      : Rex | Bia
avisou      : Rex | Bia | Rex foi salvo
depois      : Rex | Bia
avisos na fila: 0
```

**`stateIn`** faz do Flow um `StateFlow`, que sempre tem um valor. **`WhileSubscribed(5_000)`** para de ouvir o banco cinco segundos depois que ninguém mais olha. Por que cinco? O giro da tela leva bem menos que isso, e nele a ligação **não** é refeita.

## O aviso que se perde

“Mostre esta mensagem uma vez” parece pedir um canal de eventos: `Channel` ou `SharedFlow`. O problema é a hora ruim. Se o evento sai enquanto a tela gira, **ninguém** está ouvindo, e “Pagamento feito” some. Ou aparece de novo.

A recomendação oficial é tratar como **estado**: a placa da analogia.

**O caminho de um aviso**

```fluxo
O ViewModel põe o aviso na lista
A tela mostra o primeiro da lista
Terminou de mostrar: a tela avisa, com o id
O ViewModel tira aquele aviso
```

Se a tela girar no meio, o aviso ainda está na lista. Se a pessoa o viu, ele saiu. E o mesmo vale para “salvou, pode voltar”: um `salvo = true` no estado, que a tela observa para navegar.

> [!nao] Um estado para cada coisa
>
> Sete `StateFlow` numa tela se atualizam em momentos diferentes, e por um instante a lista é nova e o total é velho. Junte com `combine` num estado só. A exceção é o que muda **muito** mais que o resto, como o texto que a pessoa digita.

> [!atencao] Atualizar sem apagar a tela
>
> Ao puxar para atualizar, voltar para `Carregando` faz a lista inteira sumir e piscar. Continue em `Pronto`, com `atualizando = true`. Se a atualização falhar, mostre um aviso e **mantenha** os dados antigos. Dado de dez minutos atrás vale mais que uma tela de erro.
