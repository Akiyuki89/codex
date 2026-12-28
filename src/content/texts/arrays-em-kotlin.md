> [!definicao]
>
> Um **array** (vetor) é uma **fileira de casas numeradas**, de tamanho **fixo**. Você troca o que está em cada casa, mas não acrescenta casas.

> [!analogia] A caixa de ovos
>
> Uma caixa de doze tem **doze buracos**. Você pode tirar um ovo e pôr outro no lugar. O que não dá é encaixar o décimo terceiro: precisaria de outra caixa. E o buraco conta a partir da ponta, que aqui se chama **zero**.

```animacao
caixa-de-ovos-kt
```

## Criar e mexer

```kotlin Main.kt
fun main() {
    val minutos = intArrayOf(30, 45, 20)

    println(minutos[0])
    minutos[2] = 25
    println(minutos.size)
    println(minutos.sum())
    println(minutos.contentToString())
}
```

```text
30
3
100
[30, 45, 25]
```

- `minutos[0]` é o **primeiro**. O último é `minutos[minutos.size - 1]`, ou `minutos.last()`.
- `contentToString()` mostra o conteúdo.

Pedir uma casa que não existe derruba o programa:

```kotlin Main.kt
fun main() {
    val minutos = intArrayOf(30, 45, 20)
    println(minutos[3])
}
```

```text
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3
	at MainKt.main(Main.kt:3)
	at MainKt.main(Main.kt)
```

Três casas são 0, 1 e 2. A de número 3 não existe. Com `minutos.getOrNull(3)`, você recebe `null` no lugar da queda.

## Três jeitos de nascer

```kotlin Main.kt
fun main() {
    val nomes = arrayOf("Rex", "Bia")
    val zeros = IntArray(5)
    val dobros = IntArray(5) { posicao -> posicao * 2 }

    println(nomes.joinToString())
    println(zeros.joinToString())
    println(dobros.joinToString())
}
```

```text
Rex, Bia
0, 0, 0, 0, 0
0, 2, 4, 6, 8
```

O terceiro recebe uma receita: para cada posição, diga o valor.

## Array ou List?

| | `Array` | `List` |
| --- | --- | --- |
| Tamanho | Fixo | `MutableList` cresce |
| `println` | Mostra um código estranho | Mostra o conteúdo |
| `==` | Compara se é o **mesmo** array | Compara o **conteúdo** |
| Só leitura | Não existe | `List` |
| Números puros | Sim, com `IntArray` | Não, cada um é um objeto |

Veja o segundo e o terceiro pontos na prática:

```kotlin Main.kt
fun main() {
    println(intArrayOf(1, 2) == intArrayOf(1, 2))
    println(intArrayOf(1, 2).contentEquals(intArrayOf(1, 2)))
    println(listOf(1, 2) == listOf(1, 2))
}
```

```text
false
true
true
```

O primeiro `false` engana muita gente. As duas caixas têm os mesmos ovos, e são **duas caixas**. O compilador percebe e avisa: `'==' on arrays compares only references`.

> [!sim] Use array quando
>
> Você tem **muitos números** e faz contas pesadas: som, imagem, sensor, gráfico. Ou quando uma função de Java pede um.

> [!nao] Não use array para
>
> Listas de cães, pedidos ou mensagens. Use [List](/conceitos/list-set-e-map-em-kotlin): ela cresce, compara direito e tem versão só de leitura.

## `Array<Int>` não é `IntArray`

Os nomes parecem iguais. `IntArray` guarda os números **colados** um no outro, 4 bytes cada. `Array<Int>` guarda **endereços** de objetos espalhados pela memória. Para um milhão de leituras de um sensor de passos, essa diferença aparece no consumo de memória e no trabalho do [coletor de lixo](/conceitos/alocacoes-e-coletor-de-lixo-em-kotlin).

> [!atencao] Array dentro de data class dá trabalho
>
> Uma [data class](/conceitos/data-class-em-kotlin) compara os campos com `equals`. Como array se compara por “é a mesma caixa”, duas fichas com o mesmo conteúdo saem diferentes. O IntelliJ avisa e oferece gerar `equals` e `hashCode` na mão. Quase sempre é melhor trocar o campo por `List`.
