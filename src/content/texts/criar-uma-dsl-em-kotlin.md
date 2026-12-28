> [!definicao]
>
> Uma **DSL** (*domain-specific language*, linguagem específica de um assunto) é um jeito de **descrever** algo com as palavras daquele assunto. Em Kotlin, ela é código comum: funções, [lambdas com receptor](/conceitos/lambdas-com-receptor-em-kotlin) e nomes bem escolhidos.

> [!analogia] O roteiro de teatro
>
> Um roteiro não explica como falar nem como andar. Ele tem um formato só dele: **ato**, dentro dele **cena**, dentro dela as **falas**. Quem é do teatro lê e monta a peça. Fora do teatro, esse formato não serve para nada, e está certo assim: uma linguagem pequena, para um assunto só.

```animacao
roteiro-de-teatro-kt
```

## Aonde queremos chegar

O Passeador tem rotas. Escritas com construtores comuns, elas viram uma pilha de parênteses. Queremos isto:

```kotlin Main.kt
val volta = rota("Volta do parque") {
    parada("Praça") {
        minutos = 10
        dica("tem água")
    }
    parada("Lago") {
        minutos = 25
    }
}
```

Você já usa DSLs assim: o arquivo do [Gradle](/conceitos/gradle-em-poucas-palavras-em-kotlin) é uma, e as telas do Compose são outra.

## Passo 1: o resultado

Primeiro, os objetos **prontos**, que não mudam:

```kotlin Rota.kt
data class Parada(val nome: String, val minutos: Int, val dicas: List<String>)
data class Rota(val nome: String, val paradas: List<Parada>)
```

## Passo 2: os montadores

Depois, uma classe **montadora** (*builder*) para cada nível. Ela é mutável, e só vive enquanto as chaves estão abertas:

```kotlin Montadores.kt
@DslMarker
annotation class RotaDsl

@RotaDsl
class MontadorDeParada(private val nome: String) {
    var minutos = 5
    private val dicas = mutableListOf<String>()

    fun dica(texto: String) { dicas += texto }

    internal fun pronta() = Parada(nome, minutos, dicas.toList())
}

@RotaDsl
class MontadorDeRota(private val nome: String) {
    private val paradas = mutableListOf<Parada>()

    fun parada(nome: String, descrever: MontadorDeParada.() -> Unit = {}) {
        paradas += MontadorDeParada(nome).apply(descrever).pronta()
    }

    internal fun pronta(): Rota {
        require(paradas.isNotEmpty()) { "a rota \"$nome\" não tem paradas" }
        return Rota(nome, paradas.toList())
    }
}

fun rota(nome: String, descrever: MontadorDeRota.() -> Unit): Rota =
    MontadorDeRota(nome).apply(descrever).pronta()
```

`apply(descrever)` executa as **suas** chaves com o montador como `this`. Por isso `parada(...)` e `minutos = 10` funcionam lá dentro sem nada na frente.

## Passo 3: usar

```kotlin Main.kt
fun main() {
    val volta = rota("Volta do parque") {
        parada("Praça") {
            minutos = 10
            dica("tem água")
        }
        for (numero in 1..2) parada("Quadra $numero")
    }

    volta.paradas.forEach(::println)
    println(volta.paradas.sumOf { it.minutos })
}
```

```text
Parada(nome=Praça, minutos=10, dicas=[tem água])
Parada(nome=Quadra 1, minutos=5, dicas=[])
Parada(nome=Quadra 2, minutos=5, dicas=[])
20
```

Olhe o `for` no meio da descrição. É a vantagem sobre um arquivo JSON ou XML: dentro da sua linguagem, o Kotlin inteiro continua valendo, com autocompletar e com erro na hora de compilar.

## Para que serve o DslMarker

Dentro de uma parada, a lambda de fora ainda está visível. Sem proteção, daria para pôr uma parada **dentro** de outra, e o resultado seria um absurdo silencioso. A anotação `@RotaDsl` nas duas classes fecha essa porta:

```kotlin Main.kt
fun main() {
    rota("Volta") {
        parada("Praça") {
            parada("Lago")
        }
    }
}
```

```text
Main.kt:4:13: error: 'fun parada(nome: String, descrever: MontadorDeParada.() -> Unit = ...): Unit' cannot be called in this context with an implicit receiver. Use an explicit receiver if necessary.
            parada("Lago")
            ^^^^^^
```

## A conferência mora no pronta()

O fim da montagem é o melhor lugar para as regras, porque ali já se sabe tudo:

```kotlin Main.kt
fun main() {
    rota("Volta vazia") { }
}
```

```text
Exception in thread "main" java.lang.IllegalArgumentException: a rota "Volta vazia" não tem paradas
...
```

## Vale a pena?

> [!sim] Sim, quando
>
> A mesma descrição aparece dezenas de vezes: rotas, telas, regras, dados de teste. A estrutura tem níveis, um dentro do outro. Quem lê conhece o assunto, e nem precisa conhecer Kotlin a fundo.

> [!nao] Não, quando
>
> São dois ou três usos, ou os dados são planos. Um construtor com [parâmetros com nome](/conceitos/funcoes-e-parametros-com-nome-em-kotlin) já é claro, e ninguém precisa aprender a sua linguagem para mexer.

> [!atencao] Comece pelo uso
>
> Escreva primeiro **o exemplo que você gostaria de ler**, como no início desta página. Só depois escreva os montadores. Quem começa pelas classes acaba com uma linguagem boa para o compilador e ruim para as pessoas.
