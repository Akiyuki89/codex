> [!definicao]
>
> **Decidir** é escolher um caminho conforme uma condição. Em Kotlin, `if` e `when` são **expressões**: além de escolher o caminho, eles **devolvem um valor**, que você guarda ou usa direto.

> [!analogia] A máquina de refrigerante
>
> Você aperta um botão e **cai uma lata**. Não precisa ir a outro lugar buscar. Cada botão tem uma lata, e se nenhum servir a máquina também responde: “produto em falta”. O `when` é o painel de botões. O valor devolvido é a lata.

```animacao
maquina-de-refrigerante-kt
```

## O `if` que entrega um valor

```kotlin Main.kt
fun main() {
    val minutos = 45

    val tipo = if (minutos > 30) "longo" else "curto"
    println("Passeio $tipo")
}
```

```text
Passeio longo
```

Outras linguagens têm um atalho escrito com `? :`. Aqui ele não existe, porque o próprio `if` já serve.

Quando o caminho tem várias linhas, vale **a última** de cada bloco:

```kotlin Main.kt
fun main() {
    val minutos = 45

    val preco = if (minutos <= 30) {
        25
    } else {
        val extras = minutos - 30
        25 + extras / 2
    }
    println(preco)
}
```

```text
32
```

Usado como valor, o `if` **precisa de `else`**. Sem ele, o que a variável receberia no outro caso?

## O `when`

Com três opções ou mais, uma escada de `else if` cansa a vista. O `when` põe os casos em fila:

```kotlin Main.kt
fun porte(quilos: Int): String = when (quilos) {
    0 -> "confira a balança"
    in 1..10 -> "pequeno"
    in 11..25 -> "médio"
    26, 27, 28 -> "quase grande"
    else -> "grande"
}

fun main() {
    for (peso in listOf(0, 8, 20, 27, 40)) {
        println("$peso kg: ${porte(peso)}")
    }
}
```

```text
0 kg: confira a balança
8 kg: pequeno
20 kg: médio
27 kg: quase grande
40 kg: grande
```

- `in 1..10` pergunta se está no **intervalo**, com as duas pontas dentro.
- A vírgula junta casos com a mesma resposta.
- `else` é o “nenhum dos anteriores”.

Ele testa **de cima para baixo** e para no primeiro que servir. Não há `break`, e um caso não escorrega para o outro, como acontece no `switch` de C e de Java antigo.

## `when` sem nada entre parênteses

Quando cada linha é uma pergunta diferente, tire o assunto:

```kotlin Main.kt
fun aviso(temperatura: Int, chovendo: Boolean): String = when {
    chovendo -> "Leve a capa"
    temperatura >= 32 -> "Só depois das 17h"
    temperatura < 10 -> "Leve a roupinha"
    else -> "Bom passeio"
}

fun main() {
    println(aviso(34, chovendo = false))
    println(aviso(34, chovendo = true))
}
```

```text
Só depois das 17h
Leve a capa
```

A ordem manda. Na segunda chamada está quente **e** chovendo, e venceu a primeira linha verdadeira.

## Cobrir todos os casos

Este é o maior presente do `when`. Usado como valor, ele não compila se faltar caso:

```kotlin Main.kt
enum class Situacao { AGENDADO, NA_RUA, CONCLUIDO }

fun texto(situacao: Situacao): String = when (situacao) {
    Situacao.AGENDADO -> "Marcado"
    Situacao.NA_RUA -> "Passeando agora"
}
```

```text
Main.kt:3:41: error: 'when' expression must be exhaustive. Add the 'CONCLUIDO' branch or an 'else' branch.
fun texto(situacao: Situacao): String = when (situacao) {
                                        ^^^^
```

Uma [enum class](/conceitos/enum-class-em-kotlin) é uma lista fechada de opções. O compilador conhece as três, e viu que falta uma. No dia em que alguém criar `CANCELADO`, ele aponta **cada `when`** que precisa ser revisto.

Por isso, com `enum` e [sealed class](/conceitos/sealed-class-e-sealed-interface-em-kotlin), **evite o `else`**. Ele cala esse aviso.

## Qual usar

| Situação | Use |
| --- | --- |
| Uma pergunta, duas respostas | `if` / `else` |
| Um valor comparado com várias opções | `when (valor)` |
| Perguntas diferentes em ordem | `when { }` |
| “Se for nulo, use outro” | [Operador Elvis](/conceitos/chamada-segura-e-operador-elvis-em-kotlin) |

> [!atencao] Guarde o assunto na entrada
>
> Dá para criar o valor dentro do próprio `when`: `when (val resposta = buscar()) { ... }`. O nome `resposta` só existe ali dentro. Você evita chamar `buscar()` duas vezes, e não deixa uma variável sobrando no resto da função.
