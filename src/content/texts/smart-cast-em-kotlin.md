> [!definicao]
>
> **Smart cast** (conversão esperta) é o compilador **se lembrar** do teste que você fez. Se você perguntou “é um texto?” e a resposta foi sim, dali em diante ele deixa usar tudo o que um texto tem, sem você repetir.

> [!analogia] O carimbo na mão da festa
>
> Na entrada, alguém confere o seu convite e **carimba a sua mão**. Você vai ao bar, à pista, ao jardim, e ninguém pede o convite de novo: basta o carimbo. O `if (x is String)` é a portaria. O **carimbo** é o smart cast.

```animacao
carimbo-da-festa-kt
```

## A pergunta e o carimbo

```kotlin Main.kt
fun descrever(valor: Any): String {
    if (valor is String) {
        return "texto com ${valor.length} letras"
    }
    if (valor is Int) {
        return "número, e o dobro é ${valor * 2}"
    }
    return "não sei o que é"
}

fun main() {
    println(descrever("Rex"))
    println(descrever(21))
    println(descrever(3.5))
}
```

```text
texto com 3 letras
número, e o dobro é 42
não sei o que é
```

`Any` é o tipo **qualquer coisa**. Dentro do primeiro `if`, `valor.length` funciona, porque só chega ali quem é `String`. Fora dele, não funcionaria.

## Com `null`

É o uso mais frequente. A conferência contra `null` também carimba:

```kotlin Main.kt
fun saudacao(apelido: String?): String {
    if (apelido == null) return "Oi, amigo!"

    return "Oi, ${apelido.uppercase()}!"
}

fun main() {
    println(saudacao("rexinho"))
    println(saudacao(null))
}
```

```text
Oi, REXINHO!
Oi, amigo!
```

Depois do `return`, só sobra o caso em que há apelido. O tipo passou de `String?` para `String` sem você escrever nada.

O carimbo vale dentro da mesma condição: `if (apelido != null && apelido.length > 3)`. A parte da direita só roda se a da esquerda for verdadeira.

## No `when`

```kotlin Main.kt
sealed interface Evento
data class Latido(val vezes: Int) : Evento
data class Parada(val lugar: String, val minutos: Int) : Evento

fun contar(evento: Evento): String = when (evento) {
    is Latido -> "latiu ${evento.vezes} vezes"
    is Parada -> "parou ${evento.minutos} min em ${evento.lugar}"
}

fun main() {
    println(contar(Latido(3)))
    println(contar(Parada("Praça", 5)))
}
```

```text
latiu 3 vezes
parou 5 min em Praça
```

Cada linha tem o seu carimbo. Essa dupla, `when` com [sealed interface](/conceitos/sealed-class-e-sealed-interface-em-kotlin), aparece em quase todo aplicativo de Android para representar o estado da tela.

## Quando o carimbo é negado

```kotlin Main.kt
class Passeio {
    var rota: String? = null

    fun mostrar() {
        if (rota != null) {
            println(rota.length)
        }
    }
}
```

```text
Main.kt:6:21: error: smart cast to 'String' is impossible, because 'rota' is a mutable property that could be mutated concurrently.
            println(rota.length)
                    ^^^^
```

Parece implicância, e é cuidado. `rota` é uma `var`: outra parte do programa pode apagá-la **entre** a pergunta e o uso. O compilador não pode garantir, então não carimba.

O remédio é tirar uma foto do valor:

```kotlin Passeio.kt
class Passeio {
    var rota: String? = null

    fun mostrar() {
        val atual = rota
        if (atual != null) println("Rota com ${atual.length} letras")
    }
}
```

`atual` é um `val` só desta função, e ninguém mais mexe nele.

## Forçar com `as`

```kotlin Main.kt
fun main() {
    val valor: Any = 21
    println(valor as? String)
    println(valor as String)
}
```

```text
null
Exception in thread "main" java.lang.ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
	at MainKt.main(Main.kt:4)
	at MainKt.main(Main.kt)
```

- **`as?`** tenta, e devolve `null` se não der.
- **`as`** é uma ordem. Errou o tipo, o programa cai.

Prefira `is`. Se o seu código tem muitos `as`, é sinal de que o tipo se perdeu em algum ponto antes, muitas vezes ao ler dados de fora.

> [!atencao] O carimbo também vale num nome
>
> Desde o Kotlin 2.0, dá para guardar a pergunta: `val ehTexto = valor is String`. Depois, `if (ehTexto) println(valor.length)` funciona, porque o compilador lembra de onde veio aquela resposta. Ajuda a dar nome a uma condição comprida sem perder o carimbo.
