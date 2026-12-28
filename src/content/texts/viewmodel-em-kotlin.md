> [!definicao]
>
> O **ViewModel** é o objeto que guarda o **estado de uma tela** e conversa com as outras camadas em nome dela. O Android destrói e refaz a tela quando o aparelho gira. O ViewModel **fica**, e a tela nova encontra tudo como estava.

> [!analogia] O técnico que fica quando o time troca
>
> No intervalo, os onze jogadores **saem**, e onze **entram**. Quem estava em campo leva tudo o que pensava. Mas o **técnico** continua no banco, com a prancheta: placar, tática, quem está cansado. O time novo olha para ele e segue o jogo. Quando a partida **acaba**, aí sim o técnico vai embora também.

```animacao
tecnico-no-banco-kt
```

## Um ViewModel

```kotlin PasseioViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlin.time.Duration.Companion.seconds

class PasseioViewModel : ViewModel() {
    private val _segundos = MutableStateFlow(0)
    val segundos: StateFlow<Int> = _segundos.asStateFlow()

    init {
        println("ViewModel criado")
        viewModelScope.launch {
            while (true) {
                delay(1.seconds)
                _segundos.update { it + 1 }
            }
        }
    }

    override fun onCleared() = println("ViewModel encerrado aos ${segundos.value} s")
}
```

```kotlin TelaPasseio.kt
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel

class TelaPasseio : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        println("Activity criada")
        setContent {
            val vm = viewModel<PasseioViewModel>()
            val segundos by vm.segundos.collectAsStateWithLifecycle()
            Text("Passeando há $segundos s")
        }
    }
}
```

Dois segundos de passeio, um giro, mais um segundo, e a pessoa fecha a tela:

```text
Activity criada
ViewModel criado
--- girou
Activity criada
--- fechou
ViewModel encerrado aos 3 s
```

Duas Activities, **um** ViewModel, e o contador não parou. Só no fim de verdade ele foi encerrado.

- **`viewModel()`** cria na primeira vez e devolve **o mesmo** nas seguintes.
- **`viewModelScope`** é um [escopo de coroutines](/conceitos/coroutinescope-e-contexto-em-kotlin) cancelado junto com o ViewModel. O `while (true)` acima não vaza.
- **`onCleared()`** é a última chamada, para fechar o que o escopo não fecha.

## O par privado e público

`_segundos` pode ser alterado, e só o ViewModel o vê. `segundos` é o mesmo dado, **só para ler**. Sem isso, qualquer tela poderia escrever ali, e ninguém saberia de onde veio o valor. Desde o Kotlin 2.4, dá para escrever as duas numa propriedade só:

```kotlin CampoExplicito.kt
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.*

class VoltasViewModel : ViewModel() {
    val voltas: StateFlow<Int>
        field = MutableStateFlow(0)

    fun aoCompletarVolta() = voltas.update { it + 1 }
}
```

De fora, `voltas` é somente leitura. De dentro, aceita `update`.

## Quando o processo morre

O ViewModel vive na memória, e a [morte do processo](/conceitos/mudanca-de-configuracao-e-morte-do-processo-em-kotlin) leva tudo. Para o pouco que precisa voltar, há o **`SavedStateHandle`**: um caderninho que o sistema guarda fora do aplicativo.

```kotlin BuscaViewModel.kt
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.StateFlow

class BuscaViewModel(private val salvo: SavedStateHandle) : ViewModel() {
    val bairro: StateFlow<String> = salvo.getStateFlow("bairro", "todos")

    fun aoEscolher(bairro: String) {
        salvo["bairro"] = bairro
    }
}
```

Guarde ali o **filtro**, e não o resultado. A lista se busca de novo.

## Com parâmetros

O Android só sabe criar sozinho um ViewModel sem parâmetros, ou com `SavedStateHandle`. Para os outros, você ensina com uma **fábrica**:

```kotlin CaoViewModel.kt
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory

fun interface Caes {
    fun nome(id: Int): String
}

class CaoViewModel(caoId: Int, caes: Caes) : ViewModel() {
    val nome = caes.nome(caoId)

    companion object {
        fun fabrica(caoId: Int, caes: Caes) = viewModelFactory {
            initializer { CaoViewModel(caoId, caes) }
        }
    }
}
```

Na tela: `viewModel(factory = CaoViewModel.fabrica(7, caes))`. Com o [Hilt](/conceitos/injecao-de-dependencia-com-hilt), a fábrica é gerada.

## O que não pode entrar

| Não guarde | Porque |
| --- | --- |
| `Activity`, `View`, composable | A tela morre, e o ViewModel a segura na memória |
| `Context` da Activity | O mesmo motivo |
| Textos já traduzidos | A pessoa troca o idioma, e eles ficam no antigo |

O ViewModel devolve **dados**. A tela decide cor, texto e animação. Se ele não importa nada de `android.` nem de `androidx.compose.ui`, está no caminho certo.

> [!nao] Um ViewModel para o aplicativo todo
>
> Começa com o usuário logado, e em um ano tem oitenta funções e atende doze telas. O que várias telas compartilham é **dado**, e mora num [repositório](/conceitos/repositorios-e-fontes-de-dados-em-kotlin). Cada tela tem o seu ViewModel, que o observa.

> [!atencao] Terminar mesmo se a tela fechar
>
> `viewModelScope` cancela tudo quando a pessoa sai. Para salvar um rascunho, isso é ruim: o trabalho para no meio. Entregue essa tarefa a um escopo do **aplicativo**, recebido pelo repositório, ou ao [WorkManager](/conceitos/workmanager-em-kotlin) se ela tiver de sobreviver até ao desligamento do aparelho.
