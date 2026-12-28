> [!definicao]
>
> Uma **variável** é um nome que guarda um valor. Com **`val`**, o nome fica preso ao primeiro valor. Com **`var`**, ele pode receber outro depois.

> [!analogia] A plaquinha e a lousa
>
> Na coleira do Rex há uma **plaquinha gravada**: “Rex”. Ninguém muda. Na parede do canil há uma **lousa**: “voltas hoje: 2”. A cada passeio, alguém apaga e escreve outro número. `val` é a plaquinha. `var` é a lousa. Se a informação não vai mudar, grave: ninguém apaga sem querer.

```animacao
plaquinha-e-lousa-kt
```

## Os dois lado a lado

```kotlin Main.kt
fun main() {
    val nome = "Rex"
    var voltas = 0

    voltas = voltas + 1
    voltas += 1

    println("$nome deu $voltas voltas")
}
```

```text
Rex deu 2 voltas
```

`voltas += 1` é o jeito curto de `voltas = voltas + 1`.

Tentar mudar a plaquinha não compila:

```kotlin Main.kt
fun main() {
    val nome = "Rex"
    nome = "Thor"
}
```

```text
Main.kt:3:5: error: 'val' cannot be reassigned.
    nome = "Thor"
    ^^^^
```

## Por que `val` primeiro

Quando você lê `val`, pode parar de se preocupar. Aquele nome vale a mesma coisa até o fim. Com `var`, é preciso procurar **todos os lugares** que mexem nele para saber quanto vale na linha 80.

Isso fica sério quando há várias tarefas ao mesmo tempo. Dois pedaços do aplicativo mudando a mesma `var` podem perder uma contagem, assunto de [estado compartilhado](/conceitos/mutex-e-estado-compartilhado-em-kotlin).

| Situação | Use |
| --- | --- |
| Nome do cão, resultado de uma conta | `val` |
| Contador, texto que a pessoa está digitando | `var` |
| Está em dúvida | `val`. O compilador avisa se não der |

O contrário também ajuda: se você usou `var` e nunca mudou, o editor sugere trocar para `val`.

## Dar o valor depois

Um `val` pode nascer sem valor, desde que receba **exatamente um** antes de ser lido:

```kotlin Main.kt
fun main() {
    val hora = 9
    val periodo: String

    if (hora < 12) {
        periodo = "manhã"
    } else {
        periodo = "tarde"
    }

    println(periodo)
}
```

```text
manhã
```

O compilador acompanha os dois caminhos e confere que nenhum ficou sem valor. Como o valor não está na mesma linha, você precisa dizer o tipo, `: String`. Há um jeito mais curto, com o [if como expressão](/conceitos/if-e-when-como-expressoes-em-kotlin).

## O que o `val` não protege

O `val` prende **o nome** ao objeto. O objeto, por dentro, pode mudar:

```kotlin Main.kt
fun main() {
    val agenda = mutableListOf("Rex", "Bia")
    agenda.add("Thor")
    println(agenda)
}
```

```text
[Rex, Bia, Thor]
```

É como uma mochila com o seu nome bordado. O nome não sai, e mesmo assim você põe e tira coisas de dentro. Para travar o conteúdo também, use `listOf`, explicado em [coleções somente leitura](/conceitos/colecoes-mutaveis-e-somente-leitura-em-kotlin).

## `const val`: sabido de antemão

```kotlin Regras.kt
const val MINUTOS_POR_BLOCO = 15
const val AVISO = "Blocos de $MINUTOS_POR_BLOCO minutos"

fun main() {
    println(AVISO)
}
```

```text
Blocos de 15 minutos
```

Um `const val` é resolvido **durante a compilação**: o número é copiado para dentro de cada lugar que o usa. Por isso só aceita texto, número, `Char` e `Boolean`, e só pode ficar no topo do arquivo ou dentro de um [object](/conceitos/object-e-companion-object-em-kotlin).

> [!atencao] Cuidado com const em biblioteca
>
> Como o valor é **copiado**, quem usa a sua biblioteca fica com o número antigo até recompilar. Se você publicar uma correção trocando 15 por 20, o aplicativo que não foi recompilado continua no 15. Para valores que podem mudar entre versões, prefira um `val` comum.
