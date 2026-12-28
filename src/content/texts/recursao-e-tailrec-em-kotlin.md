> [!definicao]
>
> **Recursão** é uma função que **chama a si mesma**, com um problema menor a cada vez, até chegar num caso tão pequeno que a resposta é imediata. **`tailrec`** pede ao compilador que transforme essa recursão num laço, sem gastar memória a cada chamada.

> [!analogia] As bonecas russas
>
> Você abre a boneca, e dentro há outra. Abre, e há outra. A última **não abre**: é inteira. Aí você começa a fechar tudo de volta. A função que abre bonecas faz sempre o mesmo: “se abre, repita com a de dentro”. A boneca inteira é o **caso que para**. Sem ela, você abriria para sempre.

```animacao
bonecas-russas-kt
```

## Um exemplo em que ela brilha

Recursão combina com coisas que têm **outras iguais dentro**: pastas, menus, comentários com respostas. No Passeador, uma rota pode ser feita de trechos menores:

```kotlin Main.kt
data class Trecho(val nome: String, val metros: Int = 0, val partes: List<Trecho> = emptyList())

fun total(trecho: Trecho): Int =
    trecho.metros + trecho.partes.sumOf { total(it) }

fun main() {
    val rota = Trecho(
        "Volta completa",
        partes = listOf(
            Trecho("Até a praça", metros = 400),
            Trecho(
                "Parque",
                partes = listOf(Trecho("Lago", metros = 700), Trecho("Bosque", metros = 300)),
            ),
        ),
    )
    println("${total(rota)} metros")
}
```

```text
1400 metros
```

`total` não precisa saber quantos níveis existem. Um trecho sem partes é o **caso que para**: soma os próprios metros e volta. Fazer isso com `for` exigiria uma lista auxiliar de pendências.

## O preço: a pilha

A cada chamada, o programa guarda “onde eu estava” numa **pilha** de memória, para saber voltar. A pilha tem tamanho limitado:

```kotlin Main.kt
fun somarAte(n: Long): Long = if (n == 0L) 0 else n + somarAte(n - 1)

fun main() {
    println(somarAte(100))
    try {
        println(somarAte(1_000_000))
    } catch (erro: StackOverflowError) {
        println("A pilha encheu")
    }
}
```

```text
5050
A pilha encheu
```

Com 100, tudo bem. Com um milhão, um milhão de “onde eu estava” não coube.

## `tailrec`: a última coisa é a chamada

Olhe de novo: `n + somarAte(n - 1)`. Depois que a chamada volta, ainda falta **somar**. Por isso é preciso lembrar.

Se a conta for levada **junto**, não sobra nada para fazer na volta:

```kotlin Main.kt
tailrec fun somarAte(n: Long, acumulado: Long = 0): Long =
    if (n == 0L) acumulado else somarAte(n - 1, acumulado + n)

fun main() {
    println(somarAte(100))
    println(somarAte(1_000_000))
}
```

```text
5050
500000500000
```

Agora a chamada é a **última coisa** que a função faz. Isso se chama *recursão de cauda*. Com `tailrec`, o compilador a reescreve como um `while`, que usa sempre o mesmo pedaço de pilha.

Se você marcar uma função que não atende à regra, ele avisa:

```kotlin Main.kt
tailrec fun somarAte(n: Long): Long = if (n == 0L) 0 else n + somarAte(n - 1)

fun main() {
    println(somarAte(100))
}
```

```text avisos
Main.kt:1:1: warning: a function is marked as tail-recursive but no tail calls are found.
tailrec fun somarAte(n: Long): Long = if (n == 0L) 0 else n + somarAte(n - 1)
^^^^^^^
Main.kt:1:63: warning: recursive call is not a tail call.
tailrec fun somarAte(n: Long): Long = if (n == 0L) 0 else n + somarAte(n - 1)
                                                              ^^^^^^^^
```

Repare que é **aviso**, e não erro. O programa roda sem a melhoria, e ainda pode encher a pilha. Leve esse aviso a sério.

## Recursão, `tailrec` ou laço?

| O problema | Prefira |
| --- | --- |
| Contar, somar, repetir | `for`, ou `sum()` pronto |
| Coisas dentro de coisas, com pouca profundidade | Recursão comum |
| Passos em fila, e a ideia fica mais clara como função | `tailrec` |
| Coisas dentro de coisas, sem limite de profundidade | Laço com uma [pilha sua](/conceitos/arraydeque-filas-e-pilhas-em-kotlin) |

O tamanho da pilha muda de aparelho para aparelho, e de uma tarefa para outra dentro do mesmo aplicativo. Uma recursão que passou no seu teste pode cair no celular de alguém. Se quem decide a profundidade é um **dado de fora**, como um JSON recebido, use a última linha da tabela.

> [!nao] Refazer a mesma conta
>
> A recursão ingênua da sequência de Fibonacci chama `fib(n-1) + fib(n-2)` e recalcula os mesmos valores milhares de vezes. Para `n = 45` são bilhões de chamadas. O problema não é a pilha, é o retrabalho. Guarde os resultados num mapa, ou faça de baixo para cima com um laço.

> [!atencao] Existe uma pilha fora da pilha
>
> A biblioteca padrão traz `DeepRecursiveFunction`. Você escreve a recursão natural, e ela guarda o “onde eu estava” na memória comum, muito maior. É mais lenta que a recursão normal. Serve para o caso raro de estrutura muito funda que você não quer reescrever.
