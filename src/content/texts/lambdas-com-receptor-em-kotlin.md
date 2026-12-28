> [!definicao]
>
> Numa **lambda com receptor** (*lambda with receiver*), o `this` dentro das chaves é um **objeto escolhido por quem executa**. Você usa as funções dele sem repetir o nome. O tipo tem um ponto: `Cao.() -> Unit`.

> [!analogia] Arrumar o quarto estando dentro
>
> De fora, pela janela, você teria de dizer: “no **quarto**, abra a gaveta; no **quarto**, dobre a camisa; no **quarto**, apague a luz”. **Entre** no quarto e tudo encurta: abra a gaveta, dobre a camisa, apague a luz. Ninguém pergunta de que quarto, porque você está nele.

```animacao
dentro-do-quarto-kt
```

## A diferença no tipo

```kotlin Main.kt
class Quarto {
    fun dobrar(peca: String) = println("dobrando $peca")
    fun apagarLuz() = println("luz apagada")
}

fun pelaJanela(acao: (Quarto) -> Unit) = acao(Quarto())
fun dentro(acao: Quarto.() -> Unit) = Quarto().acao()

fun main() {
    pelaJanela { quarto ->
        quarto.dobrar("camisa")
        quarto.apagarLuz()
    }
    dentro {
        dobrar("meia")
        apagarLuz()
    }
}
```

```text
dobrando camisa
luz apagada
dobrando meia
luz apagada
```

- `(Quarto) -> Unit`: o quarto chega como **parâmetro**. Você o chama pelo nome, ou de `it`.
- `Quarto.() -> Unit`: o quarto é o **`this`**. Você já está dentro.

É a mesma ideia de uma [função de extensão](/conceitos/funcoes-de-extensao-em-kotlin), só que sem nome.

## O apply por dentro

Com isso, dá para escrever o seu próprio `apply`, e ver que não há mágica:

```kotlin Main.kt
class Cao(val nome: String) {
    var peso = 0.0
    var raca = "sem raça definida"
    override fun toString() = "$nome, $raca, $peso kg"
}

inline fun <T> T.arrumar(bloco: T.() -> Unit): T {
    bloco()
    return this
}

fun main() {
    val rex = Cao("Rex").arrumar {
        peso = 22.0
        raca = "labrador"
    }
    println(rex)
}
```

```text
Rex, labrador, 22.0 kg
```

## Montar algo por etapas

`buildString` entrega um `StringBuilder` como receptor. Você escreve lá dentro, e recebe o texto pronto:

```kotlin Main.kt
fun recibo(tutor: String, passeios: List<Int>): String = buildString {
    appendLine("Recibo de $tutor")
    passeios.forEach { minutos -> appendLine("- $minutos min") }
    append("Total: ${passeios.sum()} min")
}

fun main() {
    println(recibo("Ana", listOf(30, 45)))
}
```

```text
Recibo de Ana
- 30 min
- 45 min
Total: 75 min
```

Esse formato, “abre chaves, descreve, fecha, está pronto”, é a base das [DSLs](/conceitos/criar-uma-dsl-em-kotlin), do Gradle e do Compose.

## Quando há dois this

Uma dentro da outra, a lambda de dentro **enxerga as duas**. Se o nome existe nos dois objetos, ganha o de dentro. O rótulo diz qual você quer:

```kotlin Main.kt
class Casa(val nome: String)
class Comodo(val nome: String)

fun main() {
    Casa("Casa da Ana").run {
        Comodo("cozinha").apply {
            println(nome)
            println(this@run.nome)
        }
    }
}
```

```text
cozinha
Casa da Ana
```

> [!nao] O rótulo é o nome da função
>
> Escreva `this@run`, porque foi `run` que recebeu as chaves. `this@Casa` só vale **dentro da classe** `Casa`. E com dois `apply` aninhados, `this@apply` aponta para o de dentro: mais um motivo para não aninhar iguais.

## Parâmetros de contexto

Às vezes uma função precisa de um objeto que **todo mundo por perto já tem**, como o registro de eventos. Passar em cada chamada cansa. Virar o `this` seria exagero. Os **parâmetros de contexto** (*context parameters*) ficam no meio:

```kotlin Main.kt
class Diario {
    fun anotar(texto: String) = println("[diário] $texto")
}

context(diario: Diario)
fun passear(cao: String) {
    diario.anotar("$cao saiu")
}

fun main() {
    context(Diario()) {
        passear("Rex")
        passear("Bia")
    }
}
```

```text
[diário] Rex saiu
[diário] Bia saiu
```

`passear` **exige** um `Diario` disponível em volta. O compilador o encontra e o entrega. Fora de um lugar com `Diario`, a chamada não compila.

> [!atencao] Não abuse do this invisível
>
> Muitas lambdas com receptor aninhadas deixam a pergunta “de quem é esta função?” sem resposta visível. Se o bloco só **usa** o objeto uma ou duas vezes, um parâmetro com nome conta melhor a história.
