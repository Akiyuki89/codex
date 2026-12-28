> [!definicao]
>
> **Repetir** é executar as mesmas ordens várias vezes. O **`for`** repete **para cada item** de uma coleção. O **`while`** repete **enquanto** algo for verdade. Um **intervalo**, como `1..5`, é uma sequência de números com começo e fim.

> [!analogia] Voltas na pista
>
> O treinador diz: “cinco voltas”, e o **placar** mostra 1, 2, 3, 4, 5. Isso é um `for` com intervalo. Ou ele diz: “corra **enquanto** houver sol”. Aí ninguém sabe quantas voltas serão, e alguém precisa olhar para o céu a cada volta. Isso é o `while`.

```animacao
voltas-na-pista-kt
```

## Para cada item

```kotlin Main.kt
fun main() {
    val agenda = listOf("Rex", "Bia", "Thor")

    for (nome in agenda) {
        println("Passear com $nome")
    }
}
```

```text
Passear com Rex
Passear com Bia
Passear com Thor
```

Leia em voz alta: “para cada `nome` em `agenda`”. Você não controla posição, nem começo, nem fim. Por isso não há como errar por um.

Precisa do número da fila? Peça com `withIndex()`:

```kotlin Main.kt
fun main() {
    val agenda = listOf("Rex", "Bia", "Thor")

    for ((posicao, nome) in agenda.withIndex()) {
        println("${posicao + 1}º: $nome")
    }
}
```

```text
1º: Rex
2º: Bia
3º: Thor
```

A posição começa em **zero**. Para gente, some um.

## Intervalos

```kotlin Main.kt
fun main() {
    for (volta in 1..3) print("$volta ")
    println()

    for (volta in 0..<3) print("$volta ")
    println()

    for (falta in 3 downTo 1) print("$falta ")
    println()

    for (minuto in 0..60 step 15) print("$minuto ")
    println()
}
```

```text
1 2 3 
0 1 2 
3 2 1 
0 15 30 45 60 
```

| Escrita | Vale | Leitura |
| --- | --- | --- |
| `1..3` | 1, 2, 3 | De 1 **até** 3 |
| `0..<3` | 0, 1, 2 | De 0 até **antes** de 3 |
| `3 downTo 1` | 3, 2, 1 | De trás para a frente |
| `0..60 step 15` | 0, 15, 30, 45, 60 | De 15 em 15 |

Você também vai ver `0 until 3`, que é o jeito antigo de escrever `0..<3`.

Cuidado: `3..1` **não** conta para trás. É um intervalo vazio, e o laço não roda nenhuma vez.

Intervalo também serve para **perguntar**:

```kotlin Main.kt
fun main() {
    val hora = 14
    println(hora in 8..18)
    println('c' in 'a'..'f')
    println(hora !in 0..6)
}
```

```text
true
true
true
```

## Enquanto

```kotlin Main.kt
fun main() {
    var bateria = 100
    var passeios = 0

    while (bateria >= 30) {
        bateria -= 30
        passeios++
    }
    println("$passeios passeios, sobrou $bateria%")
}
```

```text
3 passeios, sobrou 10%
```

O `while` pergunta **antes** de cada volta. O `do { } while (...)` pergunta **depois**, e por isso roda pelo menos uma vez. Serve para “peça a senha, e repita enquanto estiver errada”.

Se nada dentro do laço muda a condição, ele **nunca termina**. Na tela de um celular, isso trava o aplicativo, e o Android oferece fechá-lo.

Quando só importa a quantidade, `repeat(3) { ... }` dispensa o intervalo.

## Laço ou função de lista

Boa parte dos laços existe para **transformar**, **filtrar** ou **somar**. Para isso, há funções com nome: `minutos.filter { it > 30 }.sum()`. O nome `filter` já conta o que acontece, e o laço obriga a ler para descobrir. Elas estão em [map, filter e fold](/conceitos/map-filter-e-fold-em-kotlin).

> [!nao] Não mexa na lista enquanto anda por ela
>
> Remover um item dentro do `for` da mesma lista derruba o programa com `ConcurrentModificationException`. Use `agenda.removeAll { it.cancelado }`, que faz as duas coisas do jeito certo.

> [!atencao] Um for de intervalo não custa objeto
>
> `for (i in 0..<n)` parece criar um objeto intervalo, e o compilador o transforma num contador puro. Já `(0..<n).forEach { }` e intervalos guardados em variável podem criar objetos. Num desenho feito 120 vezes por segundo a diferença conta. No resto do código, escolha o que se lê melhor.
