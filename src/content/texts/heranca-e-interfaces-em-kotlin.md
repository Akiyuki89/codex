> [!definicao]
>
> Uma **interface** diz **o que** um tipo sabe fazer, sem dizer como. **Herança** é uma classe receber pronto o que outra já tem, e acrescentar ou trocar partes. Com as duas, um código escrito para “qualquer animal” serve para o cão, o gato e o que vier depois.

> [!analogia] O filhote que herda e aprende
>
> O filhote **herda** da mãe o pelo e as orelhas: vem de nascença, e de uma mãe só. Depois ele **aprende** truques: sentar, dar a pata, buscar a bola. Pode aprender quantos quiser, e outros bichos podem aprender os mesmos. Herança é o que veio da mãe. Interface é o truque.

```animacao
filhote-e-truques-kt
```

## Interface: a promessa

```kotlin Main.kt
interface Passeavel {
    val nome: String
    fun passear(minutos: Int): String

    fun convite(): String = "$nome quer sair!"
}

class Cao(override val nome: String) : Passeavel {
    override fun passear(minutos: Int) = "$nome correu $minutos min"
}

class Gato(override val nome: String) : Passeavel {
    override fun passear(minutos: Int) = "$nome andou na coleira 5 min e deitou"
    override fun convite() = "$nome não quer sair."
}

fun main() {
    val turma: List<Passeavel> = listOf(Cao("Rex"), Gato("Mia"))
    for (bicho in turma) {
        println("${bicho.convite()} ${bicho.passear(30)}")
    }
}
```

```text
Rex quer sair! Rex correu 30 min
Mia não quer sair. Mia andou na coleira 5 min e deitou
```

- Os **dois-pontos** ligam a classe à interface: leia “cumpre”.
- **`override`** é obrigatório ao cumprir ou trocar algo.
- `convite()` já vem com um **corpo padrão**. O cão aceitou, e o gato trocou.

O laço não pergunta quem é cão e quem é gato. Ele chama `passear`, e **cada um faz do seu jeito**. O nome disso é *polimorfismo*. Quando chegar um `Coelho`, o laço não muda.

## Herança: o que vem pronto

```kotlin Main.kt
open class Animal(val nome: String) {
    fun comer() = println("$nome comeu")
    open fun som() = "..."
}

class Cao(nome: String, val raca: String) : Animal(nome) {
    override fun som() = "Au!"
}

fun main() {
    val rex = Cao("Rex", "SRD")
    rex.comer()
    println(rex.som())
}
```

```text
Rex comeu
Au!
```

`Animal(nome)` **constrói a mãe**, com os parâmetros que ela pede. Repare que `nome`, em `Cao`, não tem `val`: a propriedade já existe na mãe.

## Tudo fechado, até você abrir

```kotlin Main.kt
class Animal(val nome: String)

class Cao(nome: String) : Animal(nome)
```

```text
Main.kt:3:27: error: this type is final, so it cannot be extended.
class Cao(nome: String) : Animal(nome)
                          ^^^^^^
```

Faltou `open`. No Java é o contrário: tudo é aberto. O Kotlin fechou de propósito. Quando qualquer um pode trocar qualquer pedaço, ninguém mais consegue mudar a mãe sem medo de quebrar uma filha que nem conhece.

`super.som()` chama a versão da mãe de dentro da sua.

## Qual usar

| | Interface | Classe mãe |
| --- | --- | --- |
| Quantas | Várias | **Uma** |
| Guarda dados próprios | Não | Sim |
| Tem construtor | Não | Sim |
| Diz | “Sabe fazer” | “É um” |

> [!sim] Comece pela interface
>
> Ela não prende ninguém a uma família, e no [teste](/conceitos/fakes-ou-mocks-em-kotlin) você cria uma versão de mentira em três linhas.

> [!nao] Herdar para reaproveitar função
>
> `class Agenda : FormatadorDeData()` só para usar `formatar()`. A agenda **não é** um formatador. Guarde um formatador dentro dela: veja [composição](/conceitos/composicao-no-lugar-de-heranca-em-kotlin).

## Interface de uma função só

Marcada com `fun`, ela aceita uma [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) no lugar da classe inteira:

```kotlin Main.kt
fun interface Filtro {
    fun aceita(nome: String): Boolean
}

fun main() {
    val comR = Filtro { nome -> nome.startsWith("R") }
    println(listOf("Rex", "Bia").filter { comR.aceita(it) })
}
```

```text
[Rex]
```

> [!atencao] O teste da troca
>
> Antes de herdar, pergunte: “em **todo** lugar que usa a mãe, posso pôr a filha sem surpresa?”. Se `Gato` lança erro em `passear`, quem recebeu um `Passeavel` foi enganado. Essa regra tem nome, princípio de Liskov, e é o L do [SOLID](/conceitos/solid-em-kotlin).
