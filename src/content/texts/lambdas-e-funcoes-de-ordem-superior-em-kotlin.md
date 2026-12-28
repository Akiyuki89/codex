> [!definicao]
>
> Uma **lambda** é uma função **sem nome**, escrita entre chaves. Ela é um valor: cabe numa variável e pode ser entregue a outra função. A função que recebe ou devolve outra é chamada de **ordem superior** (*higher-order function*).

> [!analogia] As instruções para a babá
>
> Você sai e deixa um bilhete: “**se ele chorar**, cante a música do trem”. Quem escreveu foi você. Quem executa é a babá, **na hora certa**, que você nem sabe qual é. O bilhete é a lambda: um pedaço de trabalho entregue agora, para acontecer depois, zero vezes, uma ou dez.

```animacao
bilhete-para-a-baba-kt
```

## Escrever uma lambda

```kotlin Main.kt
fun main() {
    val dobro = { minutos: Int -> minutos * 2 }
    val saudar: (String) -> String = { nome -> "Oi, $nome!" }

    println(dobro(30))
    println(saudar("Ana"))
}
```

```text
60
Oi, Ana!
```

Antes da seta ficam os parâmetros. Depois dela, o trabalho. A **última linha** é o resultado, sem `return`.

O **tipo** de uma função se lê da esquerda para a direita: `(String) -> String` recebe um texto e devolve um texto. `() -> Unit` não recebe nem devolve nada.

## Entregar a outra função

```kotlin Main.kt
fun avisar(tutores: List<String>, como: (String) -> Unit) {
    for (tutor in tutores) {
        como(tutor)
    }
}

fun main() {
    val tutores = listOf("Ana", "Beto")
    avisar(tutores) { nome -> println("SMS para $nome") }
    avisar(tutores) { println("E-mail para $it") }
}
```

```text
SMS para Ana
SMS para Beto
E-mail para Ana
E-mail para Beto
```

Duas facilidades apareceram:

- **Lambda por último, fora dos parênteses** (*trailing lambda*). Se o último parâmetro é uma função, as chaves vão depois. Se é o único, os parênteses somem.
- **`it`**. Quando há **um só** parâmetro, você pode não dar nome, e ele se chama `it`.

`avisar` sabe **percorrer**. Quem chama sabe **o que fazer com cada um**. Separar as duas coisas é o que torna a função útil para casos que você ainda não imaginou.

## A lambda enxerga o que está em volta

```kotlin Main.kt
fun main() {
    var total = 0
    val somar = { centavos: Int -> total += centavos }

    somar(4_000)
    somar(6_500)
    println(total)
}
```

```text
10500
```

Ela **capturou** a variável `total`, que está fora das chaves. Isso se chama *closure*, e tem um custo a lembrar: enquanto a lambda existir, o que ela capturou continua na memória. Uma lambda guardada por muito tempo que captura uma tela inteira é a origem clássica de [vazamento no Android](/conceitos/vazamentos-com-leakcanary-em-kotlin).

## Devolver uma função

```kotlin Main.kt
fun desconto(porcentagem: Int): (Int) -> Int = { centavos ->
    centavos - centavos * porcentagem / 100
}

fun main() {
    val deAniversario = desconto(10)
    println(deAniversario(4_000))
    println(desconto(50)(4_000))
}
```

```text
3600
2000
```

`desconto(10)` não calcula preço nenhum. Ela **fabrica** uma função que calcula.

## O return dentro da lambda

```kotlin Main.kt
fun main() {
    val pesos = listOf(8, 0, 22)

    pesos.forEach { peso ->
        if (peso == 0) return@forEach
        println("$peso kg")
    }
    println("fim")
}
```

```text
8 kg
22 kg
fim
```

`return@forEach` sai **desta volta**. Um `return` sozinho, dentro de `forEach`, sairia da `main` inteira. E em lambdas comuns ele nem compila. O motivo está em [inline](/conceitos/inline-e-reified-em-kotlin).

## Interface de uma função só

Uma interface marcada com `fun interface` tem um único método, e aceita uma lambda no lugar:

```kotlin Main.kt
fun interface Aviso {
    fun enviar(mensagem: String)
}

fun main() {
    val porTela = Aviso { println("[tela] $it") }
    porTela.enviar("Rex voltou")
}
```

```text
[tela] Rex voltou
```

É assim que `botao.setOnClickListener { ... }` funciona no Android: a interface veio do Java, e a lambda entra no lugar dela.

> [!atencao] Dê nome quando crescer
>
> `it` serve para uma linha curta. Com lambdas uma dentro da outra, há dois `it` diferentes, e ninguém sabe qual é qual. Se passou de três linhas ou se há chaves aninhadas, escreva `cao ->`.
