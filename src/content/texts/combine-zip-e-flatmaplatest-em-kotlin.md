> [!definicao]
>
> Uma tela raramente depende de uma coisa só. **`combine`** junta **o valor mais novo** de cada fluxo. **`zip`** casa os valores **em pares**. **`flatMapLatest`** usa o valor de um fluxo para **escolher outro**, e larga o anterior.

> [!analogia] O zíper, o painel e o controle da TV
>
> O **zíper** casa dente com dente: se um lado tem menos dentes, ele para ali. O **painel do carro** mostra velocidade e combustível, e muda sempre que **um dos dois** muda. O **controle da TV** troca de canal: apertou, o programa anterior some, e você vê só o novo.

```animacao
ziper-painel-e-controle-kt
```

## combine: o painel

A lista de cães e o filtro escolhido chegam por caminhos diferentes. A tela quer o resultado dos dois:

```kotlin Main.kt
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.*

fun main() = runBlocking {
    val caes = MutableStateFlow(listOf("Rex", "Bia"))
    val filtro = MutableStateFlow("")

    val tela = launch {
        combine(caes, filtro) { lista, texto ->
            lista.filter { it.contains(texto, ignoreCase = true) }
        }.collect { println(it) }
    }

    delay(50)
    filtro.value = "r"
    delay(50)
    caes.value = listOf("Rex", "Bia", "Thor")
    delay(50)
    tela.cancel()
}
```

```text
[Rex, Bia]
[Rex]
[Rex, Thor]
```

Mudou o filtro, recalculou. Mudou a lista, recalculou. Você descreveu **a conta** uma vez, e ela se mantém certa.

O `combine` só começa quando **todos** têm pelo menos um valor. Se um deles demora, a tela fica vazia. Dê um começo a ele com `onStart { emit(...) }`.

## zip: o zíper

```kotlin Main.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val caes = flowOf("Rex", "Bia", "Thor").onEach { delay(100) }
    val horas = flowOf("8h", "9h").onEach { delay(170) }

    println("zip:     " + caes.zip(horas) { c, h -> "$c $h" }.toList())
    println("combine: " + caes.combine(horas) { c, h -> "$c $h" }.toList())
}
```

```text
zip:     [Rex 8h, Bia 9h]
combine: [Rex 8h, Bia 8h, Thor 8h, Thor 9h]
```

- `zip` esperou o par de cada um e parou no mais curto. O Thor ficou de fora.
- `combine` emitiu a cada novidade, repetindo o último do outro.

Em tela, o `zip` é raro. Ele serve quando os dois fluxos andam **no mesmo passo**, como perguntas e respostas.

## flatMapLatest: o controle

O cão escolhido define **qual** fluxo ouvir:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun passeiosDe(cao: String): Flow<String> = flow {
    emit("$cao: carregando")
    delay(100)
    emit("$cao: 3 passeios")
}

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val escolhido = flow {
        emit("Rex"); delay(50)
        emit("Bia")
    }
    escolhido.flatMapLatest { cao -> passeiosDe(cao) }.collect { println(it) }
}
```

```text
Rex: carregando
Bia: carregando
Bia: 3 passeios
```

Os passeios do Rex **nunca chegaram**: a pessoa tocou na Bia antes, e a busca do Rex foi cancelada. Sem isso, a resposta atrasada do Rex poderia aparecer **por cima** da Bia. É um defeito clássico de tela, e aqui ele não tem como acontecer.

Os irmãos dele:

| Operador | Quando chega um valor novo |
| --- | --- |
| `flatMapLatest` | Larga o anterior |
| `flatMapConcat` | Espera o anterior acabar |
| `flatMapMerge` | Ouve [vários ao mesmo tempo](/conceitos/limitar-trabalhos-simultaneos-em-kotlin) |

## Escolha pela frase

| O que você diria | Use |
| --- | --- |
| “A tela depende **disto e daquilo**” | `combine` |
| “O **primeiro** daqui com o **primeiro** dali” | `zip` |
| “Quando mudar **isto**, passe a ouvir **aquilo**” | `flatMapLatest` |
| “Tanto faz de qual dos dois veio” | `merge` |

## Tudo junto, num ViewModel

**Do toque à tela**

```fluxo
filtro: MutableStateFlow | a pessoa digita
debounce + flatMapLatest | busca no banco, larga a antiga
combine com as preferências | mostra km ou milhas
stateIn(viewModelScope) | um estado só para a tela
```

> [!nao] collect dentro de collect
>
> `escolhido.collect { cao -> passeiosDe(cao).collect { ... } }` parece a mesma coisa. Se o fluxo de dentro não acaba, o de fora **nunca** passa para o segundo cão. É sinal de que faltou um `flatMapLatest`.

> [!atencao] Muitas emissões de uma vez
>
> Com cinco fluxos no `combine`, uma ação que muda três deles recalcula três vezes, e a tela pode ver uma mistura por um instante. Se eles sempre mudam juntos, são **um** estado: ponha numa data class só, num [StateFlow](/conceitos/stateflow-e-sharedflow-em-kotlin), e mude com um `update`.
