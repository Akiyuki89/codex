> [!definicao]
>
> Uma **exceção** (*exception*) é um aviso de que algo impediu o trabalho. Ela **interrompe** a função na hora e **sobe** por quem chamou, um a um, até encontrar um `catch`. Se não encontrar nenhum, o programa cai.

> [!analogia] O alarme de incêndio
>
> O cheiro de fumaça no terceiro andar dispara o alarme. **Todo mundo para o que está fazendo**, na hora. O aviso sobe: a recepção sabe tratar? Se sim, resolve ali. Se não, chama os bombeiros. E se ninguém atende, o prédio é evacuado. Ninguém dispara o alarme porque o café acabou: ele é para o que **impede** de continuar.

```animacao
alarme-de-incendio-kt
```

## Lançar e capturar

```kotlin Main.kt
fun lerPeso(texto: String): Double {
    val peso = texto.toDouble()
    println("li $peso")
    return peso
}

fun main() {
    try {
        lerPeso("22.5")
        lerPeso("vinte")
        println("esta linha não roda")
    } catch (e: NumberFormatException) {
        println("Digite só números. (${e.message})")
    } finally {
        println("sempre passa por aqui")
    }
    println("o programa seguiu")
}
```

```text
li 22.5
Digite só números. (For input string: "vinte")
sempre passa por aqui
o programa seguiu
```

- **`try`**: tente isto.
- **`catch`**: se der **este** tipo de erro, faça aquilo.
- **`finally`**: com ou sem erro, faça no fim.

Quem lança usa **`throw`**: `throw IllegalStateException("a guia sumiu")`. Para os casos comuns, `require`, `check` e `error` são [mais curtos](/conceitos/require-check-e-error-em-kotlin).

## try devolve um valor

```kotlin Main.kt
fun main() {
    val peso = try {
        "vinte".toDouble()
    } catch (e: NumberFormatException) {
        0.0
    }
    println(peso)
}
```

```text
0.0
```

Para este caso existe algo ainda melhor: `toDoubleOrNull()`. Se há uma versão `OrNull`, ela diz a verdade no tipo, e dispensa a exceção.

## Ler o relatório da queda

```kotlin Main.kt
class Agenda(private val caes: List<String>) {
    fun primeiro() = caes.first()
}

fun abrirTela() {
    val agenda = Agenda(emptyList())
    println(agenda.primeiro())
}

fun main() {
    abrirTela()
}
```

```text
Exception in thread "main" java.util.NoSuchElementException: List is empty.
	at kotlin.collections.CollectionsKt___CollectionsKt.first(_Collections.kt:226)
	at Agenda.primeiro(Main.kt:2)
	at MainKt.abrirTela(Main.kt:7)
	at MainKt.main(Main.kt:11)
	at MainKt.main(Main.kt)
```

Isso é o **rastro da pilha** (*stack trace*). Leia assim:

1. A primeira linha: **o que** aconteceu. A lista estava vazia.
2. Desça até a primeira linha **do seu código**. Aqui, `Agenda.primeiro`, no arquivo e na linha entre parênteses.
3. As de baixo dizem **quem chamou quem**.

Se houver `Caused by:`, vá até o **último**. É ali que a história começou.

## Do específico ao geral

```kotlin Main.kt
import java.io.FileNotFoundException
import java.io.IOException

fun abrir(caso: Int): String = when (caso) {
    1 -> throw FileNotFoundException("rota.txt")
    2 -> throw IOException("disco cheio")
    else -> "rota aberta"
}

fun main() {
    for (caso in 1..3) {
        val resposta = try {
            abrir(caso)
        } catch (e: FileNotFoundException) {
            "crie a rota primeiro"
        } catch (e: IOException) {
            "tente de novo: ${e.message}"
        }
        println(resposta)
    }
}
```

```text
crie a rota primeiro
tente de novo: disco cheio
rota aberta
```

`FileNotFoundException` **é uma** `IOException`. O primeiro `catch` que serve ganha, então o mais específico vem antes.

## O Kotlin não obriga

Em Java, certas exceções (*checked*) obrigam quem chama a escrever `try` ou `throws`. Em Kotlin, **nenhuma** obriga. O código fica mais limpo, e a responsabilidade muda de lugar: o compilador não avisa que `lerArquivo()` pode falhar.

Por isso, em Kotlin, uma falha **esperada** costuma ir no tipo de retorno: `null`, [Result](/conceitos/runcatching-e-result-em-kotlin) ou uma [sealed class](/conceitos/erros-com-sealed-class-em-kotlin). A exceção fica para defeitos e para o que é raro.

> [!nao] O catch que engole
>
> `catch (e: Exception) { }`, vazio, esconde o defeito e deixa o aplicativo num estado estranho. Pior: em [coroutines](/conceitos/cancelamento-e-tempo-limite-em-kotlin), o cancelamento também é uma exceção, e engoli-la impede o trabalho de parar.

> [!atencao] Exception e Error
>
> `Exception` é o que um programa pode tentar tratar. `Error`, como `OutOfMemoryError` e `StackOverflowError`, é a máquina virtual em apuros: não capture. As duas herdam de `Throwable`, e por isso `catch (e: Throwable)` quase nunca é o que você quer.
