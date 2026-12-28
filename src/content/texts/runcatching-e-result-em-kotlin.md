> [!definicao]
>
> **`Result`** é um objeto que guarda **ou** o valor que deu certo, **ou** a exceção que aconteceu. **`runCatching`** executa um bloco e devolve um `Result`, sem deixar a exceção subir.

> [!analogia] O envelope do exame
>
> O laboratório entrega um **envelope fechado**. Dentro há um resultado, ou um aviso de que a amostra se perdeu. O envelope em si não assusta: você o carrega, entrega ao médico, guarda na gaveta. Uma hora **alguém abre** e age conforme o conteúdo. O que não pode é esquecer o envelope na gaveta.

```animacao
envelope-do-exame-kt
```

## Fechar e abrir

```kotlin Main.kt
fun lerPeso(texto: String): Result<Double> = runCatching { texto.toDouble() }

fun main() {
    val certo = lerPeso("22.5")
    val errado = lerPeso("vinte")

    println(certo)
    println(errado.isFailure)
    println(errado.getOrNull())

    val peso = errado.getOrElse { erro ->
        println("usei o padrão: ${erro::class.simpleName}")
        10.0
    }
    println(peso)
}
```

```text
Success(22.5)
true
null
usei o padrão: NumberFormatException
10.0
```

## As formas de abrir

| Função | No sucesso | Na falha |
| --- | --- | --- |
| `getOrNull()` | O valor | `null` |
| `getOrDefault(x)` | O valor | `x` |
| `getOrElse { }` | O valor | O que a lambda calcular |
| `getOrThrow()` | O valor | Lança a exceção |
| `fold({ }, { })` | A primeira lambda | A segunda |
| `onSuccess { }`, `onFailure { }` | Faz algo e segue | Faz algo e segue |

## Trabalhar sem abrir

`map` transforma o valor, se houver. A falha passa direto:

```kotlin Main.kt
fun lerPeso(texto: String): Result<Double> = runCatching { texto.toDouble() }

fun main() {
    for (texto in listOf("22.5", "vinte", "-3")) {
        val frase = lerPeso(texto)
            .mapCatching { peso -> require(peso > 0) { "peso negativo" }; peso * 2.2046 }
            .fold(
                onSuccess = { libras -> "%.1f libras".format(libras) },
                onFailure = { erro -> "não deu: ${erro.message}" },
            )
        println(frase)
    }
}
```

```text
49,6 libras
não deu: For input string: "vinte"
não deu: peso negativo
```

`map` não protege o que está **dentro** da lambda dele. Se a transformação também pode falhar, use `mapCatching`, como aqui.

## runCatching pega demais

```kotlin Main.kt
fun lista(): List<String> = emptyList()

fun main() {
    val nome = runCatching { lista().first().uppercase() }.getOrDefault("sem nome")
    println(nome)

    val fundo = runCatching { fundoDoPoco(0) }
    println(fundo.exceptionOrNull()?.let { it::class.simpleName })
}

fun fundoDoPoco(n: Int): Int = fundoDoPoco(n + 1) + 1
```

```text
sem nome
StackOverflowError
```

Ele captura **`Throwable`**: o erro que você esperava, o defeito que você não viu, e até a memória da pilha estourando. Um `try` com o tipo certo no `catch` diz exatamente o que se espera.

> [!nao] Dentro de coroutines
>
> O cancelamento de uma [coroutine](/conceitos/cancelamento-e-tempo-limite-em-kotlin) viaja como `CancellationException`. O `runCatching` a engole, e o trabalho cancelado continua como se nada fosse. Em função `suspend`, prefira `try` com o tipo certo. Se usar `runCatching`, relance: `.onFailure { if (it is CancellationException) throw it }`.

## Result ou sealed class?

`Result` guarda **qualquer** `Throwable`. Quem recebe não sabe, pelo tipo, **quais** falhas podem vir. Para uma biblioteca ou para a fronteira com código que lança exceções, está ótimo. Para as regras do seu aplicativo, uma [sealed class](/conceitos/erros-com-sealed-class-em-kotlin) lista as falhas uma a uma, e o compilador confere se você tratou todas.

> [!atencao] Envelope esquecido
>
> Uma função que devolve `Result` e cujo retorno ninguém olha falha **em silêncio**. O Kotlin 2.5 avisa sobre o valor ignorado. Não apague o aviso: abra o envelope.
