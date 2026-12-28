> [!definicao]
>
> Em vez de lançar uma exceção, a função **devolve** um valor de uma [sealed interface](/conceitos/sealed-class-e-sealed-interface-em-kotlin): o sucesso ou **uma das falhas possíveis**, cada uma com seus dados. Quem recebe precisa olhar.

> [!analogia] A carta que voltou
>
> Quando uma carta não chega, ela volta com um carimbo, e **a lista de motivos está impressa**: mudou-se, endereço insuficiente, recusado, ausente. Você marca um X. Quem mandou sabe o que fazer em cada caso. Não existe “deu erro na carta”, e o prédio dos Correios não entra em alarme porque alguém se mudou.

```animacao
carta-devolvida-kt
```

## A lista de motivos

```kotlin Agendamento.kt
sealed interface Agendamento {
    data class Marcado(val codigo: Int) : Agendamento
    data class HorarioOcupado(val sugestoes: List<String>) : Agendamento
    data class FaltaVacina(val vacina: String) : Agendamento
    data object SemConexao : Agendamento
}

fun agendar(hora: String, vacinas: Set<String>): Agendamento = when {
    "raiva" !in vacinas -> Agendamento.FaltaVacina("raiva")
    hora == "8h" -> Agendamento.HorarioOcupado(listOf("9h", "11h"))
    else -> Agendamento.Marcado(codigo = 71)
}
```

```kotlin Main.kt
fun mensagem(resposta: Agendamento): String = when (resposta) {
    is Agendamento.Marcado -> "Marcado! Código ${resposta.codigo}"
    is Agendamento.HorarioOcupado -> "Ocupado. Que tal ${resposta.sugestoes.first()}?"
    is Agendamento.FaltaVacina -> "Vacine contra ${resposta.vacina} antes"
    Agendamento.SemConexao -> "Sem internet. Tente de novo"
}

fun main() {
    println(mensagem(agendar("8h", setOf("raiva"))))
    println(mensagem(agendar("9h", emptySet())))
    println(mensagem(agendar("9h", setOf("raiva"))))
}
```

```text
Ocupado. Que tal 9h?
Vacine contra raiva antes
Marcado! Código 71
```

Leia só o tipo `Agendamento` e você já sabe **tudo** o que pode acontecer. Com exceções, saberia lendo o corpo da função, e o corpo de quem ela chama.

## O compilador cobra

Esqueça um caso, e o programa não compila:

```kotlin Main.kt
fun cor(resposta: Agendamento): String = when (resposta) {
    is Agendamento.Marcado -> "verde"
    is Agendamento.HorarioOcupado -> "amarelo"
}
```

```text
Main.kt:1:42: error: 'when' expression must be exhaustive. Add the 'is FaltaVacina', 'SemConexao' branches or an 'else' branch.
fun cor(resposta: Agendamento): String = when (resposta) {
                                         ^^^^
```

Por isso, não ponha `else` nesses `when`. O `else` desliga essa ajuda: quando surgir uma quinta situação, ele a esconde.

## Um molde para reaproveitar

Se a parte do sucesso muda e a das falhas se repete, use [generics](/conceitos/generics-in-e-out-em-kotlin):

```kotlin Main.kt
sealed interface Resposta<out T, out F> {
    data class Certo<T>(val valor: T) : Resposta<T, Nothing>
    data class Errado<F>(val motivo: F) : Resposta<Nothing, F>
}

inline fun <T, F, R> Resposta<T, F>.entao(proximo: (T) -> Resposta<R, F>): Resposta<R, F> =
    when (this) {
        is Resposta.Certo -> proximo(valor)
        is Resposta.Errado -> this
    }

enum class Falha { PESO_INVALIDO, CAO_GRANDE }

fun lerPeso(texto: String): Resposta<Double, Falha> =
    texto.toDoubleOrNull()?.let { Resposta.Certo(it) } ?: Resposta.Errado(Falha.PESO_INVALIDO)

fun escolherGuia(peso: Double): Resposta<String, Falha> =
    if (peso > 60) Resposta.Errado(Falha.CAO_GRANDE) else Resposta.Certo("guia média")

fun main() {
    for (texto in listOf("22", "vinte", "80")) {
        println(lerPeso(texto).entao { escolherGuia(it) })
    }
}
```

```text
Certo(valor=guia média)
Errado(motivo=PESO_INVALIDO)
Errado(motivo=CAO_GRANDE)
```

`entao` continua **só se** deu certo. A primeira falha segue até o fim sem que você escreva um `if` por etapa. A biblioteca Arrow traz isso pronto e testado, com o nome de `Either`.

## Onde a exceção vira valor

As bibliotecas lançam exceções. Alguém precisa traduzir, e o melhor lugar é a **borda**, onde o seu código encosta na internet ou no banco:

```kotlin Main.kt
import java.io.IOException

fun chamarServidor(): Int = throw IOException("tempo esgotado")

fun marcar(): Agendamento = try {
    Agendamento.Marcado(chamarServidor())
} catch (e: IOException) {
    Agendamento.SemConexao
}

fun main() {
    println(marcar())
}
```

```text
SemConexao
```

Daí para dentro, ninguém mais precisa de `try`.

## Exceção ou valor?

| Pergunta | Exceção | Valor |
| --- | --- | --- |
| É um **defeito** do programa? | Sim | |
| Acontece no uso normal? | | Sim |
| Quem chamou pode fazer algo a respeito? | | Sim |
| Deve derrubar e gerar relatório? | Sim | |

> [!atencao] Poucas falhas, e úteis
>
> Só separe dois motivos se **alguém age diferente** em cada um. Se a tela mostra a mesma frase para sete falhas de rede, elas são uma só: `SemConexao`.
