> [!definicao]
>
> Uma **data class** é uma classe cujo trabalho é **guardar dados**. Você escreve os campos. O compilador escreve o resto: comparar pelo conteúdo, imprimir de um jeito legível e fazer cópias.

> [!analogia] A ficha do pet shop
>
> Na ficha do Rex está escrito nome, raça e peso. Duas fichas com **os mesmos dados** valem o mesmo. Quando ele engorda, a atendente não rabisca: faz **outra ficha**, copia tudo e muda só o peso. A antiga fica no arquivo, e o histórico não se perde.

```animacao
ficha-do-pet-shop-kt
```

## Com e sem a palavra

```kotlin Main.kt
class CaoComum(val nome: String, val peso: Double)
data class Cao(val nome: String, val peso: Double)

fun main() {
    println(CaoComum("Rex", 12.0) == CaoComum("Rex", 12.0))
    println(Cao("Rex", 12.0) == Cao("Rex", 12.0))
    println(Cao("Rex", 12.0))
}
```

```text
false
true
Cao(nome=Rex, peso=12.0)
```

Na classe comum, dois objetos só são iguais se forem **o mesmo**. Na `data class`, vale o conteúdo. E o `println` mostra os campos, no lugar de um código sem sentido.

## O que o compilador escreve

| Função | Serve para |
| --- | --- |
| `equals` | `==` comparar o conteúdo |
| `hashCode` | Funcionar em `Set` e como chave de `Map` |
| `toString` | Imprimir `Cao(nome=Rex, peso=12.0)` |
| `copy` | Fazer outro, mudando algo |
| `component1`, `component2`… | [Desestruturar](/conceitos/desestruturacao-em-kotlin) |

O `toString` mostra **todos** os campos do construtor, até os `private`. Senha e token não devem morar numa data class que alguém possa imprimir no [registro de logs](/conceitos/registro-de-logs-em-kotlin).

## `copy`: outra ficha, com uma mudança

```kotlin Main.kt
data class Cao(val nome: String, val peso: Double, val vacinado: Boolean = false)

fun main() {
    val janeiro = Cao("Rex", 12.0)
    val fevereiro = janeiro.copy(peso = 12.8, vacinado = true)

    println(janeiro)
    println(fevereiro)
}
```

```text
Cao(nome=Rex, peso=12.0, vacinado=false)
Cao(nome=Rex, peso=12.8, vacinado=true)
```

O de janeiro **continua lá**, intacto. É assim que os aplicativos modernos guardam o [estado da tela](/conceitos/estado-e-eventos-da-tela-em-kotlin): cada mudança cria um estado novo, e o Compose compara o velho com o novo para saber o que redesenhar.

## A cópia é rasa

`copy` copia os campos. Se um campo é uma lista mutável, os dois objetos passam a dividir **a mesma lista**:

```kotlin Main.kt
data class Cao(val nome: String, val rotas: MutableList<String>)

fun main() {
    val rex = Cao("Rex", mutableListOf("Parque"))
    val outro = rex.copy(nome = "Thor")

    outro.rotas.add("Praia")
    println(rex)
}
```

```text
Cao(nome=Rex, rotas=[Parque, Praia])
```

O Rex ganhou uma rota que ninguém lhe deu. A solução é usar `List`, e não `MutableList`, dentro de data class.

## Só o construtor conta

```kotlin Main.kt
data class Cao(val nome: String) {
    var humor = "calmo"
}

fun main() {
    val a = Cao("Rex").apply { humor = "bravo" }
    val b = Cao("Rex")
    println(a == b)
    println(a)
}
```

```text
true
Cao(nome=Rex)
```

`humor` está no corpo, então fica de fora da comparação e da impressão. Às vezes é o que se quer. Quase sempre é um engano.

## Quando usar

> [!sim] Use para
>
> Resposta de servidor, linha do banco, estado de tela, parâmetros de uma função, valor de retorno com mais de um dado.

> [!nao] Não use para
>
> Coisas que têm **vida própria**, como um cronômetro, uma conexão ou um repositório. Comparar dois cronômetros pelo conteúdo não faz sentido, e copiar uma conexão, menos ainda.

Uma data class precisa de pelo menos **um** parâmetro, e todos com `val` ou `var`. Quando não há dado nenhum, existe o `data object`: um objeto único que se imprime com o próprio nome.

> [!atencao] Construtor fechado e copy aberto
>
> Se o construtor for `private` para obrigar uma conferência, o `copy` ainda consegue burlar: `Email.criar("a@b.c").copy(valor = "lixo")` roda no Kotlin 2.5.0, com um aviso de que isso vai virar erro. Desde já, marque a classe com `@ConsistentCopyVisibility`, e o `copy` fica com a mesma visibilidade do construtor.
