> [!definicao]
>
> **Agrupar** é separar os itens por alguma característica. **Ordenar** é pôr em sequência por um critério. **Juntar** é casar cada item de uma lista com o de outra. O Kotlin tem funções prontas para os três, e todas devolvem algo **novo**.

> [!analogia] A gaveta de meias
>
> O cesto chega da lavanderia misturado. Você faz montinhos **por cor**: `groupBy`. Dentro de cada montinho, arruma **da menor para a maior**: `sortedBy`. E casa o **pé esquerdo com o direito**: `zip`. Se sobrar um pé sem par, ele fica de fora.

```animacao
gaveta-de-meias-kt
```

## Agrupar

```kotlin Passeio.kt
data class Passeio(val cao: String, val bairro: String, val minutos: Int)

val semana = listOf(
    Passeio("Rex", "Centro", 30),
    Passeio("Bia", "Lagoa", 45),
    Passeio("Thor", "Centro", 60),
    Passeio("Rex", "Lagoa", 45),
)
```

```kotlin Main.kt
fun main() {
    val porBairro = semana.groupBy { it.bairro }
    for ((bairro, passeios) in porBairro) {
        println("$bairro: ${passeios.map { it.cao }}")
    }

    println(semana.groupBy({ it.cao }, { it.minutos }))
}
```

```text
Centro: [Rex, Thor]
Lagoa: [Bia, Rex]
{Rex=[30, 45], Bia=[45], Thor=[60]}
```

A primeira lambda escolhe a **chave**. A segunda, opcional, escolhe **o que guardar**.

Se você só quer a **contagem** ou a **soma**, não monte as listas para depois medir:

```kotlin Main.kt
fun main() {
    println(semana.groupingBy { it.cao }.eachCount())

    val minutosPorCao = semana.groupingBy { it.cao }
        .fold(0) { soma, passeio -> soma + passeio.minutos }
    println(minutosPorCao)
}
```

```text
{Rex=2, Bia=1, Thor=1}
{Rex=75, Bia=45, Thor=60}
```

## Virar um mapa

Quando a chave **não se repete**, você quer um item por chave, e não uma lista:

```kotlin Main.kt
fun main() {
    val porCao = semana.associateBy { it.cao }
    println(porCao["Rex"])
    println(porCao.size)
}
```

```text
Passeio(cao=Rex, bairro=Lagoa, minutos=45)
3
```

> [!nao] O repetido some
>
> Havia dois passeios do Rex. `associateBy` ficou com **o último**, sem avisar. Use com códigos únicos. Se a chave pode repetir, o certo é `groupBy`.

`associateBy` é a cura para um laço dentro de outro. Em vez de procurar o tutor de cada passeio na lista inteira, monte o mapa **uma vez** e pergunte a ele.

## Ordenar

```kotlin Main.kt
fun main() {
    println(semana.sortedBy { it.minutos }.map { it.cao })
    println(semana.sortedByDescending { it.minutos }.map { it.cao })

    val arrumado = semana.sortedWith(
        compareBy<Passeio> { it.bairro }
            .thenByDescending { it.minutos }
            .thenBy { it.cao },
    )
    arrumado.forEach { println("${it.bairro} ${it.minutos} ${it.cao}") }
}
```

```text
[Rex, Bia, Rex, Thor]
[Thor, Bia, Rex, Rex]
Centro 60 Thor
Centro 30 Rex
Lagoa 45 Bia
Lagoa 45 Rex
```

`compareBy` monta um **comparador**: primeiro o bairro. Empatou? O mais longo. Empatou de novo? O nome.

A ordenação é **estável**: quem empata fica na ordem em que já estava. Repare no primeiro resultado: Bia e Rex têm 45 minutos, e Bia, que vinha antes, continuou antes.

`sortedBy` cria outra lista. `sortBy`, sem o “ed”, arruma **a própria** lista mutável. Se um tipo seu tem uma ordem natural, faça-o implementar `Comparable`: os sinais `<` e `>` passam a funcionar com ele, como em [funções infix e operadores](/conceitos/funcoes-infix-e-operadores-em-kotlin).

> [!atencao] Acentos fora do lugar
>
> `sorted()` em textos compara o código de cada letra, e “Átila” vai parar depois de “Zeca”. Para uma lista mostrada a pessoas, use o comparador do idioma: `sortedWith(Collator.getInstance(Locale.of("pt", "BR")))`.

```kotlin Main.kt
import java.text.Collator
import java.util.Locale

fun main() {
    val nomes = listOf("Zeca", "Átila", "Bia")
    println(nomes.sorted())
    println(nomes.sortedWith(Collator.getInstance(Locale.of("pt", "BR"))))
}
```

```text
[Bia, Zeca, Átila]
[Átila, Bia, Zeca]
```

## Juntar

```kotlin Main.kt
fun main() {
    val caes = listOf("Rex", "Bia", "Thor")
    val horarios = listOf("8h", "9h")

    println(caes.zip(horarios))
    println(caes.zip(horarios) { cao, hora -> "$cao às $hora" })
    println((1..7).chunked(3))
    println(listOf(3, 5, 4, 8).windowed(2) { it.average() })
}
```

```text
[(Rex, 8h), (Bia, 9h)]
[Rex às 8h, Bia às 9h]
[[1, 2, 3], [4, 5, 6], [7]]
[4.0, 4.5, 6.0]
```

- `zip` casa pela **posição** e para na lista mais curta. O Thor ficou sem horário.
- `chunked(3)` corta em **blocos** de três. Serve para enviar dados de cem em cem.
- `windowed(2)` passa uma **janela** que anda de um em um. Serve para médias móveis.

> [!atencao] Texto a partir da lista
>
> `joinToString` fecha quase todo relatório: `caes.joinToString(", ", prefix = "Cães: ")`. Ele põe a vírgula **entre** os itens, e nunca sobra uma no fim.
