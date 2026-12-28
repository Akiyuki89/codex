> [!definicao]
>
> **`object`** declara algo que existe **uma vez só** no programa inteiro. Um **`companion object`** é um `object` que mora dentro de uma classe e guarda o que é **da classe toda**, e não de cada peça.

> [!analogia] O relógio da praça
>
> A cidade tem **um relógio na praça**. Todos olham para o mesmo. Ninguém leva o seu da prefeitura. Ele já está lá, e você só diz “o relógio da praça”. Se alguém adianta os ponteiros, adianta **para todo mundo**. Isso é útil, e também é perigoso.

```animacao
relogio-da-praca-kt
```

## Um só no programa

```kotlin Main.kt
object Precos {
    const val MINIMO = 25_00

    fun de(minutos: Int): Int = if (minutos <= 30) MINIMO else MINIMO + (minutos - 30) * 50
}

fun main() {
    println(Precos.de(20))
    println(Precos.de(50))
}
```

```text
2500
3500
```

Você usa pelo **nome**, sem criar nada. O objeto nasce na **primeira vez** em que alguém o usa, e a JVM garante que duas threads não criem dois. Em outras linguagens, esse padrão tem nome e dá trabalho: [Singleton](/conceitos/singleton). Aqui é uma palavra.

## Da classe, e não de cada peça

Quem conhece Java procura `static`. Não existe. O lugar é o **companion object**:

```kotlin Horario.kt
data class Horario(val hora: Int, val minuto: Int) {
    companion object {
        val ABERTURA = Horario(8, 0)

        fun deTexto(texto: String): Horario? {
            val partes = texto.split(":").mapNotNull { it.toIntOrNull() }
            if (partes.size != 2) return null
            return Horario(partes[0], partes[1])
        }
    }
}

fun main() {
    println(Horario.deTexto("09:30"))
    println(Horario.deTexto("nove e meia"))
    println(Horario.ABERTURA)
}
```

```text
Horario(hora=9, minuto=30)
null
Horario(hora=8, minuto=0)
```

`Horario.deTexto(...)` é uma **função de fábrica**: um jeito de criar com nome. Ela ganha do construtor em dois pontos: pode devolver `null` quando a entrada é ruim, e o nome conta o que se espera.

Para obrigar todos a passar por ela, feche o construtor: `class Horario private constructor(...)`.

## Um objeto feito na hora

Às vezes você precisa de um objeto **uma vez**, para cumprir uma interface. Não precisa inventar uma classe:

```kotlin Main.kt
interface OuvinteDaCorrida {
    fun aoAndar(metros: Int)
    fun aoParar()
}

fun correr(ouvinte: OuvinteDaCorrida) {
    ouvinte.aoAndar(100)
    ouvinte.aoAndar(250)
    ouvinte.aoParar()
}

fun main() {
    var maior = 0
    correr(object : OuvinteDaCorrida {
        override fun aoAndar(metros: Int) { maior = maxOf(maior, metros) }
        override fun aoParar() = println("Maior trecho: $maior m")
    })
}
```

```text
Maior trecho: 250 m
```

É o **objeto anônimo**. Muito visto no Android antigo, para ouvir cliques e sensores. Se a interface tem **uma** função só, uma [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin) costuma bastar.

## Os três, lado a lado

| Escrita | Quantos existem | Quando nasce |
| --- | --- | --- |
| `object Precos` | Um | No primeiro uso |
| `companion object` | Um por classe | Quando a classe é carregada |
| `object : Interface { }` | Um **a cada execução** daquela linha | Na hora |

## O perigo do relógio

> [!nao] object com var
>
> `object Sessao { var tutor: Tutor? = null }` parece prático. Qualquer tela lê, qualquer tela muda, e ninguém sabe quem mudou. Os testes atrapalham uns aos outros, porque o objeto **não zera** entre eles. E no Android, quando o sistema encerra o processo para liberar memória, tudo volta ao começo: o tutor some sem que ninguém tenha apagado.

> [!sim] object sem estado
>
> Constantes, contas e conversões. Sem `var` dentro, um `object` é seguro: a mesma entrada dá sempre a mesma saída.

Para algo único **com** estado, como o banco de dados, crie uma classe comum e deixe a [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt) entregar sempre a mesma. No teste, você entrega outra.

> [!atencao] O companion não é de graça
>
> Na JVM, `companion object` gera uma classe a mais e um acesso indireto. Com `const val` e `@JvmStatic` o custo some. O Kotlin 2.5.0 trouxe, ainda **experimental**, o bloco `companion { }`, sem objeto nenhum por trás. É um sinal de para onde a linguagem vai. Por enquanto, siga com o `companion object`.
