> [!definicao]
>
> **`break`** encerra o laço na hora. **`continue`** abandona a volta atual e vai para a próxima. Um **rótulo** é um nome que você dá ao laço, para dizer **qual** deles quer encerrar quando há um dentro do outro.

> [!analogia] As saídas da rodovia
>
> Você entrou numa rodovia que passa por dentro de outra. Dizer “saia na próxima” tira você da estrada de dentro, e você continua na de fora. Para ir embora de vez, é preciso o **número da saída**: “saia pela 12”. O rótulo é esse número.

```animacao
saidas-da-rodovia-kt
```

## Parar e pular

```kotlin Main.kt
fun main() {
    val fila = listOf("Rex", "", "Bia", "FIM", "Thor")

    for (nome in fila) {
        if (nome.isEmpty()) continue
        if (nome == "FIM") break
        println("Passear com $nome")
    }
    println("Acabou")
}
```

```text
Passear com Rex
Passear com Bia
Acabou
```

O nome vazio foi **pulado**. No `FIM`, o laço **terminou**, e o Thor nem foi olhado.

## Um laço dentro do outro

O Passeador guarda horários por dia. Queremos a **primeira** vaga da semana:

```kotlin Main.kt
fun main() {
    val semana = mapOf(
        "seg" to listOf("cheio", "cheio"),
        "ter" to listOf("cheio", "livre"),
        "qua" to listOf("livre", "livre"),
    )

    busca@ for ((dia, horarios) in semana) {
        for ((i, situacao) in horarios.withIndex()) {
            println("olhando $dia, horário ${i + 1}")
            if (situacao == "livre") {
                println("Achei!")
                break@busca
            }
        }
    }
}
```

```text
olhando seg, horário 1
olhando seg, horário 2
olhando ter, horário 1
olhando ter, horário 2
Achei!
```

- `busca@` antes do `for` **batiza** o laço de fora.
- `break@busca` encerra **esse** laço.

Um `break` comum sairia só do laço dos horários, e o programa seguiria para a quarta-feira.

`continue@busca` também existe: larga os horários deste dia e vai para o próximo dia.

## Quase sempre há um jeito mais claro

Mova a busca para uma função. O `return` sai de tudo, sem rótulo:

```kotlin Agenda.kt
fun primeiraVaga(semana: Map<String, List<String>>): String? {
    for ((dia, horarios) in semana) {
        val i = horarios.indexOf("livre")
        if (i >= 0) return "$dia, horário ${i + 1}"
    }
    return null
}
```

O nome da função explica o laço, e ainda dá para testá-la sozinha.

## O `return` dentro de `forEach`

Aqui mora um engano que não dá erro nenhum:

```kotlin Main.kt
fun avisarTodos(caes: List<String>) {
    caes.forEach { nome ->
        if (nome.isEmpty()) return
        println("Aviso para $nome")
    }
    println("Todos avisados")
}

fun main() {
    avisarTodos(listOf("Rex", "", "Bia"))
}
```

```text
Aviso para Rex
```

A Bia ficou sem aviso, e a última frase nem apareceu. Dentro de um `forEach`, o `return` sozinho sai da **função inteira**. Para pular só o item, diga de onde voltar:

```kotlin Main.kt
fun avisarTodos(caes: List<String>) {
    caes.forEach { nome ->
        if (nome.isEmpty()) return@forEach
        println("Aviso para $nome")
    }
    println("Todos avisados")
}

fun main() {
    avisarTodos(listOf("Rex", "", "Bia"))
}
```

```text
Aviso para Rex
Aviso para Bia
Todos avisados
```

`return@forEach` funciona como um `continue`. Melhor ainda é filtrar antes: `caes.filter { it.isNotEmpty() }.forEach { ... }`.

| Quero | No `for` | No `forEach` |
| --- | --- | --- |
| Pular um item | `continue` | `return@forEach` |
| Parar tudo | `break` | Não há um jeito direto: use `for`, `firstOrNull` ou `takeWhile` |

Desde o Kotlin 2.2, `break` e `continue` são aceitos dentro da lambda de uma função [inline](/conceitos/inline-e-reified-em-kotlin), como o `forEach`, quando ela está **dentro de um `for` ou `while`** seu. Atenção: eles agem sobre esse laço **de fora**, e não sobre o `forEach`.

> [!atencao] Rótulo não é goto
>
> Um rótulo só serve para **sair** ou **pular** laços que estão em volta. Ele não permite saltar para outro ponto do programa. Se você precisou de dois rótulos na mesma função, ela está fazendo coisas demais: divida.
