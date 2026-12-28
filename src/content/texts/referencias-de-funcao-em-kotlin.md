> [!definicao]
>
> Uma **referência de função** (*function reference*) aponta para uma função **que já existe**, com `::` antes do nome. Ela não executa nada. É um valor, que você entrega a quem pede uma função.

> [!analogia] O cartão de visita
>
> Seu amigo precisa de um encanador. Você pode explicar passo a passo como desentupir a pia, ou entregar o **cartão** do encanador que você conhece. O cartão não conserta nada. Ele diz **quem chamar**. `::validar` é o cartão. `validar()` é o encanador já trabalhando.

```animacao
cartao-de-visita-kt
```

## Trocar a lambda pelo nome

```kotlin Main.kt
fun nomeValido(nome: String): Boolean = nome.isNotBlank() && nome.length <= 20

fun main() {
    val digitados = listOf("Rex", "", "Bia")

    println(digitados.filter { nomeValido(it) })
    println(digitados.filter(::nomeValido))
}
```

```text
[Rex, Bia]
[Rex, Bia]
```

As duas linhas fazem o mesmo. A lambda da primeira só **repassava** o que recebeu. Na segunda, os parênteses são redondos: você está entregando um valor, e não escrevendo um bloco.

## Os quatro tipos

```kotlin Main.kt
data class Cao(val nome: String, val peso: Double = 10.0) {
    fun latir() = "$nome: au"
}

class Balanca(private val limite: Double) {
    fun cabe(cao: Cao) = cao.peso <= limite
}

fun cadastrar(nome: String) = Cao(nome)

fun main() {
    val caes = listOf("Rex", "Bia").map(::cadastrar)
    println(caes.map(Cao::nome))
    println(caes.map(Cao::latir))

    val balanca = Balanca(limite = 15.0)
    val todos = caes + Cao("Thor", 22.0)
    println(todos.filter(balanca::cabe).map(Cao::nome))
}
```

```text
[Rex, Bia]
[Rex: au, Bia: au]
[Rex, Bia]
```

| Escrita | Aponta para | Recebe |
| --- | --- | --- |
| `::cadastrar` | Função solta | Os parâmetros dela |
| `Cao::nome` | Propriedade | **Um cão** |
| `Cao::latir` | Função da classe | **Um cão** |
| `balanca::cabe` | Função **daquele** objeto | Só os parâmetros dela |
| `::Cao` | Construtor | Os dados do cão |

Repare na diferença: em `Cao::latir`, ninguém disse **qual** cão, então ele entra como parâmetro. Em `balanca::cabe`, a balança já está escolhida. Essa se chama referência **ligada** (*bound reference*).

## O valor padrão se perde

`::Cao` é uma função de **dois** parâmetros, `nome` e `peso`. Guardada numa variável, ela esquece que `peso` tem valor padrão:

```kotlin Main.kt
data class Cao(val nome: String, val peso: Double = 10.0)

fun main() {
    val fabricar = ::Cao
    println(fabricar("Rex"))
}
```

```text
Main.kt:5:13: error: no value passed for parameter 'peso'.
    println(fabricar("Rex"))
            ^^^^^^^^
```

Entregue direto a quem espera um parâmetro só, como em `listOf("Rex").map(::Cao)`, o compilador faz a adaptação sozinho.

## Qual das funções?

Se há duas funções com o mesmo nome, o compilador precisa saber qual você quer. O tipo da variável resolve:

```kotlin Main.kt
fun preco(minutos: Int) = minutos * 100
fun preco(plano: String) = plano.length

fun main() {
    val porMinuto: (Int) -> Int = ::preco
    println(porMinuto(30))
}
```

```text
3000
```

## Quando a lambda é melhor

- A função precisa de **mais um dado**: `caes.filter { cabe(it, limite) }`.
- Você só quer **um pedaço** do item: `passeios.map { it.cao.nome }`.
- A lambda tem **nomes** que ajudam a ler.

> [!atencao] No Compose, ela economiza escrita
>
> `BotaoSalvar(onClick = viewModel::salvar)` é o jeito mais comum de ligar um botão a uma função. Lê-se “ao clicar, chame o salvar daquele viewModel”. Com `viewModel.salvar()`, com parênteses, você **executaria** na hora de desenhar a tela.
