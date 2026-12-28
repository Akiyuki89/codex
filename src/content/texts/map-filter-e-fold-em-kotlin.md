> [!definicao]
>
> **`filter`** fica só com os itens que passam num teste. **`map`** transforma cada item em outra coisa. **`fold`** junta todos num resultado só. As três recebem uma [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) e devolvem algo **novo**, sem mexer na lista original.

> [!analogia] O feijão de domingo
>
> Primeiro você **cata** e separa as pedrinhas: `filter`. Depois **lava** cada grão que sobrou, e o grão sujo vira grão limpo: `map`. No fim **pesa** tudo, e um monte de grãos vira um número: `fold`. A ordem importa. Lavar as pedras seria trabalho jogado fora.

```animacao
feijao-de-domingo-kt
```

## As três juntas

```kotlin Main.kt
data class Passeio(val cao: String, val minutos: Int, val feito: Boolean)

fun main() {
    val semana = listOf(
        Passeio("Rex", 30, true),
        Passeio("Bia", 45, false),
        Passeio("Thor", 60, true),
    )

    val feitos = semana.filter { it.feito }
    val nomes = feitos.map { it.cao }
    val total = feitos.fold(0) { soma, passeio -> soma + passeio.minutos }

    println(nomes)
    println("$total minutos")
}
```

```text
[Rex, Thor]
90 minutos
```

O tamanho conta a história: `filter` devolve **menos ou igual**, `map` devolve **a mesma quantidade**, e `fold` devolve **um**.

## Antes de escrever um laço

| Você quer | Use |
| --- | --- |
| Só os que passam no teste | `filter`, `filterNot` |
| Transformar cada um | `map` |
| Transformar, e alguns não têm resultado | `mapNotNull` |
| Cada item vira **vários** | `flatMap` |
| Somar algo de cada um | `sumOf { }` |
| Quantos passam | `count { }` |
| Algum passa? Todos? Nenhum? | `any`, `all`, `none` |
| O primeiro que passa, ou `null` | `firstOrNull { }` |
| O maior por algum critério | `maxByOrNull { }` |
| Separar em dois grupos | `partition { }` |

```kotlin Main.kt
data class Tutor(val nome: String, val caes: List<String>)

fun main() {
    val tutores = listOf(
        Tutor("Ana", listOf("Rex", "Bia")),
        Tutor("Beto", emptyList()),
        Tutor("Caio", listOf("Thor")),
    )

    println(tutores.flatMap { it.caes })
    println(tutores.sumOf { it.caes.size })
    println(tutores.firstOrNull { it.caes.isEmpty() }?.nome)

    val (com, sem) = tutores.partition { it.caes.isNotEmpty() }
    println("${com.size} com cães, ${sem.size} sem")

    println(listOf("8", "x", "22").mapNotNull { it.toIntOrNull() })
}
```

```text
[Rex, Bia, Thor]
3
Beto
2 com cães, 1 sem
[8, 22]
```

## fold e reduce

`fold` começa com um valor **seu** e vai acumulando. A cada volta, a lambda recebe o acumulado e o próximo item, e devolve o novo acumulado:

**fold(0) somando 30, 60**

```fluxo
0 | o começo
0 + 30 | 30
30 + 60 | 90
```

`reduce` usa o **primeiro item** como começo. Por isso ele quebra com a lista vazia, e o resultado precisa ser do mesmo tipo dos itens:

```kotlin Main.kt
fun main() {
    val vazia = emptyList<Int>()
    println(vazia.fold(0) { a, b -> a + b })
    println(vazia.reduce { a, b -> a + b })
}
```

```text
0
Exception in thread "main" java.lang.UnsupportedOperationException: Empty collection can't be reduced.
...
```

Prefira `fold`, ou uma função pronta. `sumOf` e `maxByOrNull` dizem a intenção no nome. `fold` pede que o leitor acompanhe a conta.

## Olhar todos os itens também tem função

Para saber por onde a soma passou, troque `fold` por `runningFold`:

```kotlin Main.kt
fun main() {
    val minutos = listOf(30, 45, 60)
    println(minutos.runningFold(0) { soma, m -> soma + m })
    println(minutos.zipWithNext { a, b -> b - a })
}
```

```text
[0, 30, 75, 135]
[15, 15]
```

`zipWithNext` compara **cada item com o seguinte**. É a forma curta de responder “quanto aumentou de um dia para o outro?”.

## O custo

Cada etapa **cria uma lista**. `filter` depois `map` são dois percursos e duas listas. Com centenas de itens, você não vai notar. Duas providências, por ordem:

- **Filtre antes de transformar.** Menos itens para lavar.
- Com muitos milhares de itens e várias etapas, use [sequences](/conceitos/sequences-em-kotlin), que passam item por item.

> [!nao] map não é laço
>
> Usar `map` para **fazer** coisas, como `lista.map { salvar(it) }`, cria uma lista que ninguém usa e confunde quem lê. O Kotlin 2.5 avisa quando o resultado é ignorado. Para só fazer algo com cada um, use `for` ou `forEach`.

> [!atencao] Leia de cima para baixo
>
> Uma etapa por linha, com o ponto na frente. A lista entra em cima, e cada linha diz o que sobrou dela. Se uma etapa precisa de comentário, dê um nome ao pedaço: `val feitos = ...`.
