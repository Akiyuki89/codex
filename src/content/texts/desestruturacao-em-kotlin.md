> [!definicao]
>
> **Desestruturar** é abrir um objeto e pôr cada parte numa variável, **numa linha só**. Dá para ligar **pelo nome** da propriedade ou **pela posição** dela.

> [!analogia] Tirar as compras da sacola
>
> Chegando em casa, você não carrega a sacola pela cozinha a cada item. Abre uma vez e põe tudo na mesa: leite aqui, pão ali. Se você separa **lendo o rótulo**, nunca erra. Se separa “o primeiro é sempre o leite”, dá certo até o dia em que o mercado empacota em outra ordem.

```animacao
compras-da-sacola-kt
```

## Pelo nome

```kotlin Main.kt
data class Passeio(val cao: String, val minutos: Int, val rota: String)

fun main() {
    val passeio = Passeio("Rex", 30, "Parque")

    (val rota, val cao) = passeio
    println("$cao foi ao $rota")

    (val duracao = minutos) = passeio
    println("Durou $duracao")
}
```

```text
Rex foi ao Parque
Durou 30
```

Com o **`val` dentro** dos parênteses, cada variável procura a propriedade **com o mesmo nome**. A ordem não importa, e você pega só o que quer. Em `val duracao = minutos`, a variável ganhou um nome diferente do da propriedade.

Esse jeito é novo: ficou estável no Kotlin **2.5.0**.

## Pela posição

É o jeito antigo, e o que você verá em quase todo código que existe:

```kotlin Main.kt
data class Passeio(val cao: String, val minutos: Int, val rota: String)

fun main() {
    val (cao, minutos) = Passeio("Rex", 30, "Parque")
    println("$cao, $minutos min")

    val (_, _, rota) = Passeio("Bia", 45, "Praia")
    println(rota)
}
```

```text
Rex, 30 min
Praia
```

O **`val` fora**, e a ligação é por ordem: a primeira variável recebe o primeiro campo. O `_` pula uma posição.

Os nomes das variáveis **não são conferidos**. É aí que mora o perigo:

```kotlin Main.kt
data class Tutor(val sobrenome: String, val nome: String)

fun main() {
    val (nome, sobrenome) = Tutor("Silva", "Ana")
    println("Oi, $nome!")

    (val nome2 = nome) = Tutor("Silva", "Ana")
    println("Oi, $nome2!")
}
```

```text
Oi, Silva!
Oi, Ana!
```

A primeira saudou a pessoa pelo sobrenome. Tudo compila, e ninguém avisa. Se alguém **reordenar** os campos da classe um dia, todos os `val (a, b)` do projeto trocam de sentido em silêncio.

## Os três jeitos de escrever

| Escrita | Liga por |
| --- | --- |
| `(val a, val b) = x` | Nome |
| `[val a, val b] = x` | Posição, dita às claras |
| `val (a, b) = x` | Posição, hoje. No futuro, a linguagem planeja que seja nome |

Os colchetes chegaram junto, para quem quer **deixar claro** que a posição é o que importa.

## Em laços e lambdas

O uso mais comum de todos, com um [mapa](/conceitos/list-set-e-map-em-kotlin):

```kotlin Main.kt
data class Cao(val nome: String, val minutos: Int)

fun main() {
    val precos = mapOf("curto" to 25, "longo" to 40)
    for ((faixa, preco) in precos) {
        println("$faixa: R$ $preco")
    }

    val caes = listOf(Cao("Rex", 30), Cao("Bia", 45))
    for ((val nome, val minutos) in caes) {
        println("$nome: $minutos min")
    }

    println(precos.map { (faixa, preco) -> "$faixa=$preco" })
}
```

```text
curto: R$ 25
longo: R$ 40
Rex: 30 min
Bia: 45 min
[curto=25, longo=40]
```

Um item de mapa é um par de chave e valor, sempre nessa ordem. Ali a posição não confunde ninguém.

## Por dentro

A forma por posição chama funções de nome combinado: `component1()`, `component2()` e assim por diante. A `data class` cria essas funções. `Pair`, `List` e as entradas de mapa também têm. A forma por nome só lê a propriedade, e por isso funciona com **qualquer** classe.

> [!sim] Use quando
>
> São dois ou três valores, usados logo abaixo. Para classe sua, prefira por nome.

> [!nao] Evite quando
>
> Você precisaria de quatro ou mais. `passeio.rota` na hora do uso diz de onde veio. `rota`, cinquenta linhas depois, não diz.

> [!atencao] Devolver dois valores
>
> Uma função só devolve um, e um `Pair<Int, Int>` resolve com `first` e `second`, nomes que não dizem nada. Crie uma `data class` de uma linha: `data class Placar(val feitos: Int, val faltam: Int)`. Custa dez segundos e documenta a função para sempre.
