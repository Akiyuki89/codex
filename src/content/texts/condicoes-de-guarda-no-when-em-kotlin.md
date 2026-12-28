> [!definicao]
>
> Uma **condição de guarda** é uma pergunta extra dentro de um caso do [when](/conceitos/if-e-when-como-expressoes-em-kotlin). Primeiro ele confere o tipo. Depois, a guarda decide se **aquele** valor entra mesmo ali.

> [!analogia] A triagem do pronto-socorro
>
> Chegam duas pessoas com **febre**. As duas são do mesmo grupo. A enfermeira faz mais uma pergunta: “passou de 39?”. Quem passou vai direto para o médico, e o outro espera. O grupo é o caso do `when`. A pergunta a mais é a **guarda**.

```animacao
triagem-com-guarda-kt
```

## O problema

O Passeador mostra uma mensagem conforme o resultado do passeio. Passeio curto demais merece um aviso. Sem guarda, você precisa abrir outro `if` lá dentro:

```kotlin antes
sealed interface Resultado
data class Feito(val minutos: Int) : Resultado
data class Falhou(val motivo: String) : Resultado

fun mensagemAntiga(resultado: Resultado): String = when (resultado) {
    is Feito -> {
        if (resultado.minutos < 10) {
            "Muito curto: ${resultado.minutos} min"
        } else {
            "Feito em ${resultado.minutos} min"
        }
    }
    is Falhou -> "Não saiu: ${resultado.motivo}"
}
```

Dois níveis para uma lista de três mensagens. Com quatro regras, isso vira um labirinto.

## Com a guarda

```kotlin depois
fun mensagem(resultado: Resultado): String = when (resultado) {
    is Feito if resultado.minutos < 10 -> "Muito curto: ${resultado.minutos} min"
    is Feito -> "Feito em ${resultado.minutos} min"
    is Falhou if resultado.motivo.isBlank() -> "Não saiu, e ninguém disse por quê"
    is Falhou -> "Não saiu: ${resultado.motivo}"
}

fun main() {
    println(mensagem(Feito(5)))
    println(mensagem(Feito(40)))
    println(mensagem(Falhou("chuva")))
    println(mensagem(Falhou("")))
}
```

```text
Muito curto: 5 min
Feito em 40 min
Não saiu: chuva
Não saiu, e ninguém disse por quê
```

Cada mensagem ocupa **uma linha**, e a leitura desce sem desvio. Dentro da guarda, `resultado` já tem o carimbo do [smart cast](/conceitos/smart-cast-em-kotlin): por isso `resultado.minutos` existe ali.

## A ordem importa

O `when` para no primeiro caso que servir. Se o caso geral vier antes, o específico **nunca** roda:

```kotlin ordem errada
fun mensagem(resultado: Resultado): String = when (resultado) {
    is Feito -> "Feito em ${resultado.minutos} min"
    is Feito if resultado.minutos < 10 -> "Muito curto"
    is Falhou -> "Não saiu"
}

fun main() {
    println(mensagem(Feito(5)))
}
```

```text
Feito em 5 min
```

O passeio de 5 minutos caiu na primeira linha. O pior é que o compilador da versão 2.5.0 **não avisa**: a segunda linha fica ali, morta, e parece que funciona.

Regra prática: **do mais específico para o mais geral**.

## A guarda não fecha a conta

```kotlin Main.kt
fun mensagem(resultado: Resultado): String = when (resultado) {
    is Feito if resultado.minutos < 10 -> "Muito curto"
    is Feito if resultado.minutos >= 10 -> "Feito"
    is Falhou -> "Não saiu"
}
```

```text
Main.kt:1:46: error: 'when' expression must be exhaustive. Add the 'is Feito' branch or an 'else' branch.
fun mensagem(resultado: Resultado): String = when (resultado) {
                                             ^^^^
```

Para nós, menor que 10 e maior ou igual a 10 cobrem tudo. O compilador não faz essa conta: a guarda pode ser qualquer código. Ele exige um caso sem guarda. Escreva o último sem a condição, e a leitura ainda melhora.

## Com `else if`

A guarda também vale no `else`:

```kotlin Main.kt
fun aviso(dia: String, chuva: Boolean): String = when (dia) {
    "domingo" -> "Folga"
    else if chuva -> "Passeio dentro do prédio"
    else -> "Passeio no parque"
}

fun main() {
    println(aviso("segunda", chuva = true))
    println(aviso("segunda", chuva = false))
}
```

```text
Passeio dentro do prédio
Passeio no parque
```

> [!sim] Use quando
>
> Dois ou três casos do **mesmo tipo** pedem respostas diferentes, e a condição é curta.

> [!nao] Não use quando
>
> A condição ocupa três linhas ou muda alguma coisa no caminho. Dê um nome a ela, numa função como `passeio.foiCurto()`, ou crie um tipo próprio.

> [!atencao] Só existe quando há assunto
>
> A guarda funciona em `when (valor) { ... }`. No `when { ... }` sem parênteses ela não faz falta: ali cada linha já é uma condição inteira, e você junta as perguntas com `&&`.
