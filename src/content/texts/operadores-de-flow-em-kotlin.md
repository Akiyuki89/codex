> [!definicao]
>
> Um **operador** é uma função que recebe um fluxo e devolve **outro**, com algo feito no meio do caminho. Muitos têm o mesmo nome dos das [listas](/conceitos/map-filter-e-fold-em-kotlin), como `map` e `filter`. Outros só fazem sentido quando há **tempo**, como `debounce`.

> [!analogia] A estação de tratamento de água
>
> A água do rio passa por uma **grade**, que segura os galhos. Depois por um tanque, que a transforma. Depois por um **medidor**, que só anota. Cada etapa recebe da anterior e entrega à próxima. Montar os tanques não faz a água andar: é preciso **alguém abrir a torneira** na ponta.

```animacao
tratamento-de-agua-kt
```

## Encaixar as peças

```kotlin Main.kt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

suspend fun nomeDoBairro(metros: Int): String {
    delay(10)
    return if (metros < 1000) "Centro" else "Lagoa"
}

fun main() = runBlocking {
    flowOf(120, -5, 1800)
        .filter { it >= 0 }
        .onEach { println("leitura boa: $it") }
        .map { nomeDoBairro(it) }
        .collect { println("está em $it") }
}
```

```text
leitura boa: 120
está em Centro
leitura boa: 1800
está em Lagoa
```

Duas diferenças das listas:

- cada valor atravessa **todas** as etapas antes do próximo, como numa [sequence](/conceitos/sequences-em-kotlin);
- a lambda pode chamar função `suspend`. O `map` acima foi até a “internet”.

## Intermediário e terminal

| Intermediários: montam | Terminais: abrem a torneira |
| --- | --- |
| `map`, `filter`, `take`, `onEach` | `collect`, `toList`, `first` |
| `debounce`, `distinctUntilChanged` | `fold`, `count`, `single` |
| `catch`, `onStart`, `onCompletion` | `launchIn(escopo)` |

Se o fluxo não faz nada, quase sempre faltou o terminal. **`launchIn(escopo)`** é uma forma curta de `escopo.launch { fluxo.collect() }`, e combina com `onEach`.

## A busca que espera a pessoa digitar

Este é o exemplo que convence muita gente a usar Flow. A pessoa digita “rex”, e não queremos três buscas:

```kotlin Main.kt
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

val digitado = flow {
    emit("r"); delay(50)
    emit("re"); delay(50)
    emit("rex"); delay(600)
    emit("rex "); delay(600)
    emit("bia"); delay(50)
}

@OptIn(FlowPreview::class)
fun main() = runBlocking {
    digitado
        .debounce(300)
        .map { it.trim() }
        .filter { it.length >= 2 }
        .distinctUntilChanged()
        .collect { println("buscar: $it") }
}
```

```text
buscar: rex
buscar: bia
```

- **`debounce(300)`** só deixa passar quando houve **300 milésimos de silêncio**. “r” e “re” foram descartados.
- **`trim`** transformou “rex ” em “rex”.
- **`distinctUntilChanged`** barrou o repetido. Sem ele, haveria uma segunda busca igual.

Cinco linhas. Feito à mão, com temporizadores e variáveis, são dezenas.

## Outros que valem decorar

| Operador | Faz |
| --- | --- |
| `take(3)` | Pega três e **desliga** o fluxo |
| `transform { }` | Emite zero, um ou vários por item |
| `scan(0) { a, b -> a + b }` | Acumula, emitindo cada parcial |
| `onStart { emit(x) }` | Põe um valor antes de todos |
| `sample(1.seconds)` | Uma amostra por segundo |
| `retry(3) { it is IOException }` | Recomeça se falhar por aquele motivo |

```kotlin Main.kt
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val metros = flowOf(100, 250, 80, 900)
    println(metros.scan(0) { total, novo -> total + novo }.toList())
    println(metros.take(2).onStart { emit(0) }.toList())
    println(metros.transform { if (it > 90) { emit("$it m"); emit("ok") } }.take(3).toList())
}
```

```text
[0, 100, 350, 430, 1330]
[0, 100, 250]
[100 m, ok, 250 m]
```

> [!nao] A ordem muda o resultado
>
> `debounce` antes do `map` que chama o servidor evita os pedidos. Depois dele, os pedidos já foram feitos, e só as respostas são descartadas. Leia de cima para baixo, como a água desce.

> [!atencao] Um operador seu
>
> Etapas que se repetem viram uma função de extensão: `fun Flow<String>.comoBusca() = debounce(300).map { it.trim() }.distinctUntilChanged()`. Ela não precisa ser `suspend`, porque só monta o caminho.
