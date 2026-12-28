> [!definicao]
>
> Os dois são fluxos **quentes**. **`StateFlow`** guarda **um valor atual**: o estado. **`SharedFlow`** **anuncia** coisas que acontecem: os eventos.

> [!analogia] O placar e o alto-falante
>
> No ginásio, o **placar** mostra 3 a 2. Quem chega atrasado olha e sabe o resultado **de agora**. O **alto-falante** avisa: “o dono do carro prata, favor retirar”. Quem estava no banheiro **não ouviu**, e ninguém repete. Placar é `StateFlow`. Alto-falante é `SharedFlow`.

```animacao
placar-e-alto-falante-kt
```

## StateFlow: o placar

```kotlin Main.kt
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.*

data class EstadoDaTela(val caes: List<String> = emptyList(), val carregando: Boolean = true)

class AgendaViewModel {
    private val _estado = MutableStateFlow(EstadoDaTela())
    val estado: StateFlow<EstadoDaTela> = _estado.asStateFlow()

    fun incluir(cao: String) {
        _estado.update { it.copy(caes = it.caes + cao, carregando = false) }
    }
}

fun main() = runBlocking {
    val agenda = AgendaViewModel()
    val tela = launch { agenda.estado.collect { println(it) } }
    yield()

    agenda.incluir("Rex")
    yield()
    println("valor de agora: ${agenda.estado.value.caes}")
    tela.cancel()
}
```

```text
EstadoDaTela(caes=[], carregando=true)
EstadoDaTela(caes=[Rex], carregando=false)
valor de agora: [Rex]
```

- `MutableStateFlow(inicial)` **exige** um valor de começo.
- A tela recebeu o atual assim que chegou, e depois cada mudança.
- `_estado` muda só aqui dentro. Para fora, `asStateFlow()` só deixa ler.

## update, e não value

`_estado.value = _estado.value.copy(...)` lê e grava em **dois passos**. Se outra coroutine mudar no meio, uma das mudanças some. É a [condição de corrida](/conceitos/mutex-e-estado-compartilhado-em-kotlin). **`update`** refaz a conta se alguém passou na frente.

## Igual não conta

```kotlin Main.kt
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.*

fun main() = runBlocking {
    val caes = MutableStateFlow(mutableListOf("Rex"))
    val tela = launch { caes.collect { println("tela: $it") } }
    yield()

    caes.value.add("Bia")
    caes.value = caes.value
    yield()

    caes.value = (caes.value + "Thor").toMutableList()
    yield()
    tela.cancel()
}
```

```text
tela: [Rex]
tela: [Rex, Bia, Thor]
```

A Bia entrou na **mesma** lista. Para o `StateFlow`, nada mudou: o objeto é igual a ele mesmo, e a tela não foi avisada. Só quando veio uma lista **nova** ela se redesenhou.

> [!nao] Estado com lista mutável
>
> É a causa número um de “mudei o dado e a tela não atualizou”. Use `List` e `copy`, sempre.

E mais uma: ele guarda **só o último**. Se três valores chegam enquanto a tela está ocupada, ela vê o terceiro. Para estado, isso é ótimo.

## SharedFlow: o alto-falante

```kotlin Main.kt
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.*

fun main() = runBlocking {
    val avisos = MutableSharedFlow<String>()

    avisos.emit("ninguém ouviu isto")

    val a = launch { avisos.collect { println("A ouviu: $it") } }
    val b = launch { avisos.collect { println("B ouviu: $it") } }
    yield()

    avisos.emit("Rex voltou")
    yield()
    a.cancel()
    b.cancel()
}
```

```text
A ouviu: Rex voltou
B ouviu: Rex voltou
```

Todos os que estão ouvindo recebem **todos** os avisos. O primeiro se perdeu, porque não havia ninguém.

`MutableSharedFlow(replay = 1)` guarda os últimos para quem chega depois.

## Qual usar

| | `StateFlow` | `SharedFlow` | [`Channel`](/conceitos/channels-em-kotlin) |
| --- | --- | --- | --- |
| Responde | “Como está agora?” | “O que acabou de acontecer?” | “O que há para fazer?” |
| Valor inicial | Obrigatório | Não tem | Não tem |
| Repetidos | Ignora | Entrega | Entrega |
| Sem ouvinte | Guarda o último | **Perde** | Espera na fila |
| Dois ouvintes | Os dois recebem | Os dois recebem | Dividem |

Para tela, comece sempre pelo `StateFlow`. Na dúvida entre estado e evento, pergunte: “se a pessoa virar o celular, isto deve aparecer de novo?”. Se sim, é estado.

> [!atencao] Coletar com a tela escondida
>
> No Android, um `collect` comum continua trabalhando com o aplicativo em segundo plano. No Compose, use `collectAsStateWithLifecycle()`: ele para quando a tela some e volta quando ela aparece. Junto com `WhileSubscribed`, é o que [desliga o GPS](/conceitos/flow-frio-e-quente-em-kotlin) na hora certa.
