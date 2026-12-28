> [!definicao]
>
> Em Kotlin há duas perguntas diferentes. **`==`** pergunta: “têm o **mesmo conteúdo**?”. **`===`** pergunta: “são **o mesmo objeto**, no mesmo lugar da memória?”. O **`hashCode`** é um número-resumo do conteúdo, que ajuda a achar as coisas depressa.

> [!analogia] Duas notas de dez reais
>
> Tenho uma nota de dez, e você também. Valem **o mesmo**: posso trocar com você, e ninguém perde. Isso é `==`. Mas são **dois papéis**, com números de série diferentes. Isso é `===`. Na padaria só interessa o valor. Para o perito que procura uma nota falsa, interessa qual papel é.

```animacao
duas-notas-de-dez-kt
```

## As duas perguntas

```kotlin Main.kt
data class Cao(val nome: String)

fun main() {
    val a = Cao("Rex")
    val b = Cao("Rex")
    val c = a

    println(a == b)
    println(a === b)
    println(a === c)
}
```

```text
true
false
true
```

`c` não é uma cópia. É **outro nome** para o mesmo objeto.

Quem vem do Java estranha: lá, `==` compara objetos por lugar, e o conteúdo se compara com `equals`. Aqui, `a == b` já chama `equals`, e cuida do `null`: `null == null` é `true`, e nada quebra.

Na prática, use sempre `==`. O `===` aparece em código de desempenho, para decidir “nem mudou, posso pular”.

## O que é o hash

Imagine um depósito com mil gavetas numeradas. Para guardar o Rex, faz-se uma conta com os dados dele, e sai um número: gaveta 417. Para achar, repete-se a conta e vai-se **direto** à 417. É assim que `HashSet` e `HashMap` são rápidos.

A regra: **se dois objetos são iguais, o `hashCode` tem de ser igual**. O contrário não precisa valer. Duas coisas diferentes podem cair na mesma gaveta, e ali dentro o `equals` desempata.

## Quando só metade foi feita

```kotlin Main.kt
class Cao(val nome: String) {
    override fun equals(other: Any?) = other is Cao && other.nome == nome
    override fun hashCode() = System.identityHashCode(this)
}

fun main() {
    val vistos = hashSetOf(Cao("Rex"))
    println(Cao("Rex") == Cao("Rex"))
    println(Cao("Rex") in vistos)
}
```

```text
true
false
```

São iguais, e o conjunto jura que nunca viu. Cada um caiu numa gaveta. Este código imita o que acontece quando alguém escreve `equals` e deixa o `hashCode` de fábrica, que não olha o conteúdo.

Por isso existe a [data class](/conceitos/data-class-em-kotlin): ela escreve os dois, sempre combinando. Se precisar fazer na mão, use os **mesmos campos** nos dois:

```kotlin Raca.kt
class Raca(val codigo: String, val descricao: String) {
    override fun equals(other: Any?) = other is Raca && other.codigo == codigo
    override fun hashCode() = codigo.hashCode()
}

fun main() {
    println(Raca("SRD", "Vira-lata") == Raca("SRD", "Sem raça definida"))
}
```

```text
true
```

Aqui a decisão foi consciente: duas raças são a mesma se o **código** é o mesmo.

## O objeto que se perdeu

```kotlin Main.kt
data class Cao(var nome: String)

fun main() {
    val rex = Cao("Rex")
    val noParque = hashSetOf(rex)

    rex.nome = "Rex II"
    println(rex in noParque)
    println(noParque)
}
```

```text
false
[Cao(nome=Rex II)]
```

Ele está lá, a impressão mostra, e a busca diz que não. O nome mudou, o hash mudou, e agora se procura na gaveta errada.

> [!nao] Nunca mude quem está dentro de um Set ou serve de chave
>
> Use `val` em tudo o que participa da comparação. É o melhor motivo prático para preferir objetos que não mudam.

## Casos que enganam

| Comparação | Resultado | Por quê |
| --- | --- | --- |
| `listOf(1, 2) == listOf(1, 2)` | `true` | Listas comparam item por item |
| `intArrayOf(1) == intArrayOf(1)` | `false` | [Array](/conceitos/arrays-em-kotlin) compara o objeto |
| `0.1 + 0.2 == 0.3` | `false` | [Aproximação](/conceitos/numeros-grandes-e-dinheiro-em-kotlin) |
| `"rex" == "Rex"` | `false` | Maiúscula conta. Use `equals(outro, ignoreCase = true)` |

## Copiar

Em Kotlin, atribuir **nunca copia** objeto. Para ter outro de verdade: `copy()` na data class, `toList()` numa lista. Os dois são rasos: copiam a embalagem, e o que está dentro continua compartilhado.

> [!atencao] Igual por fora, identidade por dentro
>
> Num banco de dados, dois registros com os mesmos dados ainda são dois registros. O que os separa é o **id**. Decida, para cada tipo, o que “igual” quer dizer: um cadastro é igual pelo id, e um preço é igual pelo valor. Essa decisão é a base da separação entre [entidade](/conceitos/entidades-e-casos-de-uso-em-kotlin) e valor.
