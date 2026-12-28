> [!definicao]
>
> Uma **sequence** (sequência) entrega os itens **um por vez**, só quando alguém pede. Cada item atravessa todas as etapas antes que o próximo comece. Isso se chama **avaliação preguiçosa** (*lazy evaluation*).

> [!analogia] A degustação prato a prato
>
> Num jantar de degustação, a cozinha não prepara os doze pratos de quarenta pessoas antes de servir o primeiro. Sai **um prato**, você prova, e só então vem o próximo. Se no terceiro você disser “estou satisfeito”, os outros nove **nunca são feitos**. Na lista comum, tudo já estaria na mesa, inclusive o que ninguém vai comer.

```animacao
jantar-prato-a-prato-kt
```

## A diferença, passo a passo

O mesmo trabalho, com um aviso em cada etapa. Queremos o **primeiro** cão com mais de 10 quilos:

```kotlin Main.kt
fun buscar(codigo: Int): Int {
    print("busca$codigo ")
    return codigo * 6
}

fun main() {
    val codigos = listOf(1, 2, 3, 4)

    val pelaLista = codigos.map { buscar(it) }.first { it > 10 }
    println("-> $pelaLista")

    val pelaSequence = codigos.asSequence().map { buscar(it) }.first { it > 10 }
    println("-> $pelaSequence")
}
```

```text
busca1 busca2 busca3 busca4 -> 12
busca1 busca2 -> 12
```

A lista buscou os quatro e depois escolheu. A sequence buscou o primeiro, testou, buscou o segundo, testou, e **parou**.

## Duas famílias de funções

- **Intermediárias**: `map`, `filter`, `take`. Só anotam o plano. Devolvem outra sequence.
- **Finais**: `toList`, `first`, `sumOf`, `count`, `forEach`. Pedem o resultado, e aí tudo roda.

```kotlin Main.kt
fun main() {
    val plano = listOf(1, 2).asSequence().map { println("tratando $it"); it * 10 }
    println("nada aconteceu ainda")
    println(plano.toList())
}
```

```text
nada aconteceu ainda
tratando 1
tratando 2
[10, 20]
```

> [!nao] Esquecer o final
>
> Uma sequence sem função final é um pedido que nunca foi feito. O `map` com `println` dentro não imprime nada, e o programa não reclama. Se o seu código “não roda”, procure o `toList()` que falta.

## Sequências sem fim

Como nada é calculado antes da hora, dá para descrever algo infinito e pegar só o começo:

```kotlin Main.kt
fun main() {
    val lembretes = generateSequence(5) { minutos -> minutos * 2 }
    println(lembretes.take(5).toList())
    println(lembretes.takeWhile { it < 60 }.toList())
}
```

```text
[5, 10, 20, 40, 80]
[5, 10, 20, 40]
```

Para fabricar itens com uma lógica sua, use `sequence` e `yield`. O `yield` entrega um item e **congela** a função até pedirem o próximo:

```kotlin Main.kt
fun horarios(inicio: Int, fim: Int) = sequence {
    for (hora in inicio..<fim) {
        yield("$hora:00")
        if (hora != 12) yield("$hora:30")
    }
}

fun main() {
    println(horarios(11, 14).toList())
}
```

```text
[11:00, 11:30, 12:00, 13:00, 13:30]
```

Uma função que para e continua depois é a mesma ideia das [coroutines](/conceitos/o-que-sao-coroutines-em-kotlin), e por baixo é o mesmo mecanismo.

## Quando compensa

| Situação | Melhor |
| --- | --- |
| Dezenas ou centenas de itens | Lista |
| Uma etapa só | Lista |
| Muitos itens e várias etapas | Sequence |
| Você vai parar no meio (`first`, `take`) | Sequence |
| Arquivo grande, linha por linha | Sequence, com `useLines` |
| Precisa ordenar tudo | Tanto faz: ordenar exige ter todos |

A lista ganha nos casos pequenos porque as funções dela são [inline](/conceitos/inline-e-reified-em-kotlin): viram um laço comum. Na sequence, cada etapa é um objeto, e cada item passa por algumas chamadas.

## Ler um arquivo sem carregá-lo

```kotlin Main.kt
import kotlin.io.path.createTempFile
import kotlin.io.path.deleteExisting
import kotlin.io.path.useLines
import kotlin.io.path.writeLines

fun main() {
    val arquivo = createTempFile()
    arquivo.writeLines(listOf("Rex;30", "Bia;x", "Thor;60"))

    val total = arquivo.useLines { linhas ->
        linhas.mapNotNull { it.substringAfter(";").toIntOrNull() }.sum()
    }
    println(total)
    arquivo.deleteExisting()
}
```

```text
90
```

`linhas` é uma `Sequence<String>`. Um arquivo de um gigabyte passaria aqui com uma linha por vez na memória. O `useLines` ainda [fecha o arquivo](/conceitos/use-e-o-fechamento-de-recursos-em-kotlin) no fim.

> [!atencao] Uma vez só, às vezes
>
> Algumas sequences só podem ser percorridas **uma** vez, como a do `useLines` e as criadas com `constrainOnce`. A segunda tentativa lança `IllegalStateException`. Se precisa do resultado duas vezes, guarde o `toList()`. E se cada item **demora** a chegar, como pela internet, o certo é um [Flow](/conceitos/flow-em-kotlin), que espera sem travar a tela.
