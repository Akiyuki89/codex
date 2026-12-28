> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Vale para o Kotlin 2.5. Cada bloco leva ao artigo que explica com calma. Os de tela estão na [cola do Compose](/conceitos/cheat-sheet-de-jetpack-compose).

> [!analogia] A tabuada na contracapa
>
> Ninguém aprende a multiplicar lendo a **tabuada da contracapa** do caderno. Aprende juntando palitos, errando e refazendo. Depois disso, no meio de um problema difícil, a mão vira o caderno, o olho acha o 7 × 8 e **volta para o problema**. Ela não ensina, ela não deixa você parar.

```animacao
tabuada-na-contracapa-kt
```

## O básico

```kotlin Basico.kt
fun preco(minutos: Int, extra: Int = 0): Int = 3500 + extra + if (minutos > 30) 1000 else 0

fun main() {
    val cao = "Rex"                 // não muda
    var passeios = 2                // muda
    passeios += 1
    println("$cao fez $passeios passeios, ${"%.2f".format(preco(45) / 100.0)} o último")

    val porte = when (val kg = 28) {
        in 0..9 -> "pequeno"
        in 10..24 -> "médio"
        else -> if (kg > 45) "gigante" else "grande"
    }
    println(porte)
    for (i in 1..3) print("$i ")
    for (i in 6 downTo 0 step 3) print("$i ")
    println()
    println(preco(minutos = 30, extra = 500))
}
```

```text
Rex fez 3 passeios, 45,00 o último
grande
1 2 3 6 3 0 
4000
```

Mais: [val e var](/conceitos/val-e-var-em-kotlin), [if e when](/conceitos/if-e-when-como-expressoes-em-kotlin), [intervalos](/conceitos/repeticoes-e-intervalos-em-kotlin), [funções](/conceitos/funcoes-e-parametros-com-nome-em-kotlin), [textos](/conceitos/textos-e-modelos-de-string-em-kotlin).

## Nulos

| Escreva | Quando |
| --- | --- |
| `tutor?.telefone` | Se `tutor` for nulo, o resultado é nulo |
| `apelido ?: "sem apelido"` | Um valor para o lugar do nulo |
| `val t = tutor ?: return` | Sem ele, não há o que fazer |
| `tutor?.let { avisar(it) }` | Só faz se existir |
| `requireNotNull(id) { "falta o id" }` | Se faltar, é defeito, e quero saber |
| `tutor!!` | Quase nunca. [Por quê](/conceitos/o-operador-de-exclamacao-dupla-em-kotlin) |

Mais: [tipos que aceitam null](/conceitos/tipos-que-aceitam-null-em-kotlin), [chamada segura e Elvis](/conceitos/chamada-segura-e-operador-elvis-em-kotlin).

## Tipos

```kotlin Tipos.kt
data class Cao(val nome: String, val kg: Int = 10)

enum class Porte(val limite: Int) { PEQUENO(9), MEDIO(24), GRANDE(100) }

sealed interface Pagamento
data class Pix(val chave: String) : Pagamento
data object Dinheiro : Pagamento

@JvmInline value class Centavos(val valor: Int)

fun recibo(p: Pagamento) = when (p) {   // sem else: o compilador cobra todos
    is Pix -> "Pix para ${p.chave}"
    Dinheiro -> "em dinheiro"
}

fun String.primeiroNome() = substringBefore(' ')

fun main() {
    val rex = Cao("Rex", 28)
    println(rex.copy(kg = 30))
    val (nome, kg) = rex
    println("$nome é ${Porte.entries.first { kg <= it.limite }}")
    println(recibo(Pix("rex@passeador.com.br")))
    println("Ana Maria".primeiroNome() + " paga " + Centavos(4500).valor)
}
```

```text
Cao(nome=Rex, kg=30)
Rex é GRANDE
Pix para rex@passeador.com.br
Ana paga 4500
```

Mais: [data class](/conceitos/data-class-em-kotlin), [sealed](/conceitos/sealed-class-e-sealed-interface-em-kotlin), [enum](/conceitos/enum-class-em-kotlin), [value class](/conceitos/value-class-em-kotlin), [extensões](/conceitos/funcoes-de-extensao-em-kotlin), [interfaces](/conceitos/heranca-e-interfaces-em-kotlin).

## Coleções

```kotlin Colecoes.kt
data class Passeio(val cao: String, val minutos: Int, val pago: Boolean)

fun main() {
    val lista = listOf(Passeio("Rex", 45, true), Passeio("Bia", 30, false), Passeio("Rex", 60, false))

    println(lista.filter { !it.pago }.map { it.cao })
    println(lista.sumOf { it.minutos })
    println(lista.groupBy { it.cao }.mapValues { (_, seus) -> seus.size })
    println(lista.associate { it.cao to it.minutos })            // repetido: fica o último
    println(lista.maxBy { it.minutos }.cao)
    println(lista.sortedWith(compareBy({ it.cao }, { -it.minutos })).map { it.minutos })
    println(lista.partition { it.pago }.second.size)
    println(lista.none { it.minutos > 90 })
    println(lista.chunked(2).size)
    println(buildList { add("Rex"); addAll(listOf("Bia", "Thor")) }.joinToString(" e "))
}
```

```text
[Bia, Rex]
135
{Rex=2, Bia=1}
{Rex=60, Bia=30}
Rex
[30, 60, 45]
2
true
2
Rex e Bia e Thor
```

| Quero | Função |
| --- | --- |
| O primeiro, ou nulo | `firstOrNull { }` |
| Sem repetidos | `distinctBy { }`, `toSet()` |
| Tirar os nulos | `filterNotNull()`, `mapNotNull { }` |
| Juntar listas de dentro | `flatMap { }` |
| De dois em dois, andando | `windowed(2)`, `zipWithNext()` |
| Lista enorme, vários passos | `asSequence()` no começo |

Mais: [list, set e map](/conceitos/list-set-e-map-em-kotlin), [map, filter e fold](/conceitos/map-filter-e-fold-em-kotlin), [agrupar e ordenar](/conceitos/agrupar-ordenar-e-juntar-em-kotlin), [sequences](/conceitos/sequences-em-kotlin).

## let, run, with, apply e also

| Função | Dentro dela o objeto é | Devolve | Uso comum |
| --- | --- | --- | --- |
| `let` | `it` | O resultado do bloco | Depois de `?.` |
| `run` | `this` | O resultado do bloco | Calcular algo a partir do objeto |
| `with` | `this` | O resultado do bloco | Várias chamadas no mesmo objeto |
| `apply` | `this` | O **objeto** | Configurar logo ao criar |
| `also` | `it` | O **objeto** | Anotar algo no caminho |

Mais: [as cinco, uma a uma](/conceitos/let-run-with-apply-e-also-em-kotlin).

## Erros

```kotlin Erros.kt
import java.io.StringReader

fun ler(texto: String): Int {
    require(texto.isNotBlank()) { "texto em branco" }        // culpa de quem chamou
    return texto.toIntOrNull() ?: error("não é número: $texto") // estado impossível
}

fun main() {
    println(runCatching { ler("45") }.getOrDefault(0))
    try {
        ler("nove")
    } catch (e: IllegalStateException) {
        println(e.message)
    }
    println(StringReader("Rex\nBia").buffered().use { it.readLines() })
}
```

```text
45
não é número: nove
[Rex, Bia]
```

Não use `runCatching` em volta de função `suspend`: ele engole o [cancelamento](/conceitos/cancelamento-e-tempo-limite-em-kotlin). Mais: [require, check e error](/conceitos/require-check-e-error-em-kotlin), [runCatching](/conceitos/runcatching-e-result-em-kotlin), [erros com sealed class](/conceitos/erros-com-sealed-class-em-kotlin).

## Coroutines

```kotlin Coroutines.kt
import kotlinx.coroutines.*

suspend fun buscar(cao: String): String { delay(100); return "$cao às 9h" }

fun main() = runBlocking {
    val dois = coroutineScope {                      // espera os filhos; um erro cancela o outro
        val rex = async { buscar("Rex") }
        val bia = async { buscar("Bia") }
        listOf(rex.await(), bia.await())
    }
    println(dois)
    println(withTimeoutOrNull(50) { buscar("Thor") })
    println(withContext(Dispatchers.Default) { (1..1_000).sum() })
}
```

```text
[Rex às 9h, Bia às 9h]
null
500500
```

| Preciso | Uso |
| --- | --- |
| Começar algo numa tela | `viewModelScope.launch { }` |
| Dois resultados ao mesmo tempo | `async` dentro de `coroutineScope` |
| Um filho falhar sem derrubar os outros | `supervisorScope` |
| Conta pesada | `withContext(Dispatchers.Default)` |
| Arquivo ou biblioteca que bloqueia | `withContext(Dispatchers.IO)` |
| Um de cada vez | `Mutex().withLock { }` |

Mais: [o que são](/conceitos/o-que-sao-coroutines-em-kotlin), [dispatchers](/conceitos/dispatchers-em-kotlin), [supervisorScope](/conceitos/supervisorscope-em-kotlin), [Mutex](/conceitos/mutex-e-estado-compartilhado-em-kotlin).

## Flow

```kotlin Fluxos.kt
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val passos = flowOf(1, 1, 2, 3, 5)
    println(passos.distinctUntilChanged().filter { it > 1 }.map { it * 10 }.toList())

    val nomes = MutableStateFlow("Rex")
    val minutos = MutableStateFlow(30)
    println(combine(nomes, minutos) { n, m -> "$n, $m min" }.first())
    minutos.update { it + 15 }
    println(minutos.value)

    flow<Int> { error("sem rede") }.catch { emit(-1) }.collect(::println)
}
```

```text
[20, 30, 50]
Rex, 30 min
45
-1
```

| Tipo | Para quê |
| --- | --- |
| `Flow` | Dados que chegam aos poucos. Só trabalha quando alguém ouve |
| `StateFlow` | O estado da tela. Sempre tem um valor |
| `SharedFlow` | Avisos para vários ouvintes |
| `Channel` | Um aviso para **um** ouvinte, uma vez |

No ViewModel: `fluxo.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), inicial)`. Mais: [Flow](/conceitos/flow-em-kotlin), [StateFlow e SharedFlow](/conceitos/stateflow-e-sharedflow-em-kotlin), [combine e flatMapLatest](/conceitos/combine-zip-e-flatmaplatest-em-kotlin).

## Testar

```kotlin Teste.kt
@Test
fun `uma hora custa o preço cheio`() = runTest {
    val repositorio = PasseiosDeMentira()
    MarcarPasseio(repositorio)("Rex")
    assertEquals(listOf("Rex"), repositorio.marcados)
}
```

Mais: [o que testar](/conceitos/o-que-testar-em-cada-camada-em-kotlin), [fakes](/conceitos/fakes-ou-mocks-em-kotlin), [coroutines no teste](/conceitos/testes-de-coroutines-e-flow-em-kotlin).

> [!nao] Copiar da cola sem ler o porquê
>
> Um `GlobalScope`, um `!!` ou um `runBlocking` na tela compilam tão bem quanto o certo. Na primeira vez que usar uma linha daqui, abra o artigo ao lado.

> [!atencao] O atalho da própria ferramenta
>
> No Android Studio e no IntelliJ IDEA, `Alt+Enter` sobre um aviso oferece a forma melhor. Boa parte desta página dá para aprender aceitando essas sugestões e lendo o que mudou.
