> [!definicao]
>
> O `Double` é ótimo para medir distância e péssimo para guardar **dinheiro**: ele trabalha com aproximações. Para dinheiro, conte **centavos** num número inteiro, ou use **`BigDecimal`**, que faz a conta como no papel.

> [!analogia] O cofrinho contado em moedas
>
> Pergunte quanto há no cofrinho. “Uns quarenta e poucos reais” não fecha a compra. Quem conta **moeda por moeda** diz “4.235 centavos”, e a conta fecha sempre. O `Double` é o “uns quarenta e poucos”. O inteiro em centavos é a contagem.

```animacao
cofrinho-em-moedas-kt
```

## O susto

```kotlin Main.kt
fun main() {
    println(0.1 + 0.2)
    println(0.1 + 0.2 == 0.3)

    var total = 0.0
    repeat(10) { total += 0.1 }
    println(total)
}
```

```text
0.30000000000000004
false
0.9999999999999999
```

Não é defeito do Kotlin. O computador escreve números em **base 2**, só com zeros e uns. Assim como 1 dividido por 3 não termina no papel (0,333…), o 0,1 não termina em base 2. Ele guarda o valor mais próximo, e a diferença vai se somando.

## Conte centavos

```kotlin Main.kt
fun reais(centavos: Long): String {
    val inteiro = centavos / 100
    val resto = (centavos % 100).toString().padStart(2, '0')
    return "R$ $inteiro,$resto"
}

fun main() {
    val passeio = 25_90L
    val banho = 40_00L

    val total = passeio * 3 + banho
    println(reais(total))
}
```

```text
R$ 117,70
```

Tudo é inteiro, e nada se perde. A vírgula só aparece **na hora de mostrar**. Escrever `25_90L` ajuda a ler: o sublinhado é decorativo.

Na tela de verdade, quem formata é o sistema, com separador de milhar e moeda do idioma da pessoa.

## Dividir sem perder centavo

Três tutores dividem R$ 100,00. Dá 33,33 para cada um, e **sobra um centavo**. Alguém precisa pagar:

```kotlin Main.kt
fun dividir(centavos: Long, pessoas: Int): List<Long> {
    val base = centavos / pessoas
    val sobra = (centavos % pessoas).toInt()
    return List(pessoas) { i -> if (i < sobra) base + 1 else base }
}

fun main() {
    val partes = dividir(100_00L, 3)
    println(partes)
    println(partes.sum())
}
```

```text
[3334, 3333, 3333]
10000
```

Os primeiros da lista levam um centavo a mais, e a soma volta a dar exatamente 100 reais. Em sistema de pagamento, essa conferência no fim é obrigatória.

## `BigDecimal`, para juros e câmbio

Quando a conta tem taxa, centavo inteiro não basta. O `BigDecimal` guarda quantas casas forem precisas:

```kotlin Main.kt
import java.math.BigDecimal
import java.math.RoundingMode

fun main() {
    val preco = BigDecimal("25.90")
    val taxa = BigDecimal("0.0349")

    val valorDaTaxa = (preco * taxa).setScale(2, RoundingMode.HALF_EVEN)
    println(preco * taxa)
    println(valorDaTaxa)
    println(BigDecimal(0.1))
}
```

```text
0.903910
0.90
0.1000000000000000055511151231257827021181583404541015625
```

Três cuidados:

1. Crie **a partir de texto**. A última linha mostra o que acontece com `BigDecimal(0.1)`: ele herda a sujeira do `Double`.
2. Diga **como arredondar**. `HALF_EVEN` leva o meio para o vizinho par, e evita puxar sempre para cima em milhões de contas.
3. `==` compara também as casas: `2.0` e `2.00` saem diferentes. Use `compareTo(...) == 0`.

## Quando o inteiro transborda

```kotlin Main.kt
fun main() {
    val maximo = Int.MAX_VALUE
    println(maximo)
    println(maximo + 1)
    println(maximo.toLong() + 1)
}
```

```text
2147483647
-2147483648
2147483648
```

O `Int` deu a volta, como o hodômetro de um carro velho, e **ninguém avisou**. Dois bilhões de centavos são 21 milhões de reais: pouco para a soma de um ano de uma empresa. Use `Long` para dinheiro e para horas em milissegundos. Se passar do limite for inaceitável, `Math.addExact(a, b)` lança um erro em vez de dar a volta.

| Para guardar | Use |
| --- | --- |
| Preço, saldo, total | `Long` em centavos |
| Juros, câmbio, imposto | `BigDecimal` |
| Distância, peso, nota média | `Double` |
| Número maior que `Long` | `BigInteger` |

> [!atencao] Dê um tipo próprio ao dinheiro
>
> `cobrar(30, 2590)` compila, e ninguém sabe se trocou minutos por centavos. Uma [value class](/conceitos/value-class-em-kotlin) `Centavos(2590)` impede a troca, e o compilador a apaga na maior parte dos usos, sem custo de memória.
