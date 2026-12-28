> [!definicao]
>
> Um fluxo **frio** (*cold*) só trabalha quando alguém coleta, e **recomeça do zero para cada coletor**. Um fluxo **quente** (*hot*) existe por conta própria: há uma transmissão só, e quem chega ouve **dali em diante**.

> [!analogia] O disco e o rádio
>
> O **disco de vinil** toca quando você põe a agulha, e toca **desde o começo**. Seu vizinho põe o disco dele e também ouve do começo: são duas execuções. O **rádio** está no ar, com ou sem você. Quem liga no meio da música pega o refrão, e todos ouvem a mesma coisa na mesma hora.

```animacao
disco-e-radio-kt
```

## Frio: duas vezes o trabalho

```kotlin Main.kt
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val caes = flow {
        println("(indo ao servidor)")
        emit("Rex e Bia")
    }
    caes.collect { println("lista: $it") }
    caes.collect { println("contador: $it") }
}
```

```text
(indo ao servidor)
lista: Rex e Bia
(indo ao servidor)
contador: Rex e Bia
```

Dois coletores, **duas** idas ao servidor. Às vezes é o que se quer. Numa tela com lista e contador da mesma informação, é desperdício.

## Quente: uma transmissão

**`shareIn`** e **`stateIn`** pegam um fluxo frio e o põem no ar, dentro de um escopo:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val doServidor = flow {
        println("(indo ao servidor)")
        delay(50)
        emit("Rex e Bia")
    }
    val estado = doServidor.stateIn(
        scope = this,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = "carregando",
    )

    println("agora: ${estado.value}")
    println("lista: ${estado.first { it != "carregando" }}")
    println("contador: ${estado.first { it != "carregando" }}")
    currentCoroutineContext().cancelChildren()
}
```

```text
agora: carregando
(indo ao servidor)
lista: Rex e Bia
contador: Rex e Bia
```

Uma ida só. O segundo coletor recebeu o que já estava lá.

- `scope`: quem é o dono da transmissão. No Android, o `viewModelScope`.
- `initialValue`: o que mostrar antes de chegar algo. Só `stateIn` tem.
- `started`: **quando** ligar e desligar.

## Quando ligar

| `SharingStarted` | Liga | Desliga |
| --- | --- | --- |
| `Eagerly` | Na hora, mesmo sem ouvinte | Só com o escopo |
| `Lazily` | No primeiro ouvinte | Só com o escopo |
| `WhileSubscribed(5_000)` | No primeiro ouvinte | 5 segundos depois do último |

## Por que cinco segundos

Você vai ver `WhileSubscribed(5_000)` em quase todo projeto de Android, e o número parece mágico. Quando a pessoa **vira o celular**, a tela é destruída e recriada. Por uma fração de segundo, não há ninguém ouvindo. Sem a folga, o GPS desligaria e ligaria, e a busca recomeçaria.

Com cinco segundos, a virada passa despercebida. E, se a pessoa sai do aplicativo de verdade, o GPS desliga logo depois e poupa a bateria.

## Qual é qual

| Fluxo | Tipo |
| --- | --- |
| `flow { }`, `flowOf`, `asFlow()` | Frio |
| `Flow` que o Room devolve | Frio |
| [`callbackFlow { }`](/conceitos/callbackflow-em-kotlin) | Frio |
| [`StateFlow`, `SharedFlow`](/conceitos/stateflow-e-sharedflow-em-kotlin) | Quente |

> [!nao] stateIn dentro de uma função
>
> `fun caes() = repositorio.caes().stateIn(viewModelScope, ...)` cria uma transmissão **nova a cada chamada**, e todas ficam no ar. Guarde numa propriedade: `val caes = ....stateIn(...)`.

> [!atencao] Fluxo quente não acaba
>
> `collect` num `StateFlow` **nunca** volta, e `toList()` esperaria para sempre. Num teste, use `first()`, `take(n)` ou a biblioteca [Turbine](/conceitos/turbine-para-testar-flow-em-kotlin).
