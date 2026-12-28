> [!definicao]
>
> Uma **`String`** é um texto. Um **modelo de string** (*string template*) é um texto com **lacunas**: onde há um `$`, o Kotlin encaixa o valor.

> [!analogia] A carta com lacunas
>
> A escola manda a mesma carta para todas as famílias: “Prezado(a) ____, a reunião será no dia ____”. Alguém preenche os espaços e pronto. Ninguém recorta e cola pedaços de papel para montar cada carta. O `$nome` é a **lacuna** da carta.

```animacao
carta-com-lacunas-kt
```

## Preencher lacunas

```kotlin Main.kt
data class Cao(val nome: String, val minutos: Int)

fun main() {
    val rex = Cao("Rex", 30)
    val tutor = "Ana"

    println("Oi, $tutor!")
    println("${rex.nome} passeou ${rex.minutos} minutos")
    println("Faltam ${60 - rex.minutos} para uma hora")
}
```

```text
Oi, Ana!
Rex passeou 30 minutos
Faltam 30 para uma hora
```

- **`$tutor`** serve quando é só um nome.
- **`${...}`** serve quando há ponto, conta ou chamada dentro.

Esquecer as chaves é o tropeço mais comum. O texto `"$rex.nome"` encaixa o **rex inteiro** e depois escreve `.nome`:

```kotlin Main.kt
data class Cao(val nome: String, val minutos: Int)

fun main() {
    val rex = Cao("Rex", 30)
    println("$rex.nome")
}
```

```text
Cao(nome=Rex, minutos=30).nome
```

## Várias linhas

Três aspas guardam o texto **como está**, com quebras de linha:

```kotlin Main.kt
fun main() {
    val nome = "Rex"
    val recado = """
        Passeio de $nome
          - levar água
          - "não" soltar da guia
    """.trimIndent()

    println(recado)
}
```

```text
Passeio de Rex
  - levar água
  - "não" soltar da guia
```

`trimIndent()` tira a margem comum da esquerda, que só existe para o código ficar bonito. Dentro das três aspas, as aspas comuns não precisam de barra.

E quando o texto tem cifrão de verdade? Ponha **dois** cifrões antes das aspas. Assim, a lacuna passa a ser `$$`, e um `$` sozinho é só um cifrão:

```kotlin Main.kt
fun main() {
    val valor = 25
    println($$"Preço: R$ $$valor")
    println("Preço: R$ $valor")
}
```

```text
Preço: R$ 25
Preço: R$ 25
```

Num texto curto como este, os dois funcionam, porque `$` seguido de espaço não vira lacuna. Os dois cifrões salvam quem escreve JSON com `"$schema"` ou modelos cheios de `$`.

## Funções do dia a dia

```kotlin Main.kt
fun main() {
    val digitado = "  rex da Silva "

    val limpo = digitado.trim()
    println(limpo.uppercase())
    println(limpo.split(" "))
    println(limpo.replaceFirstChar { it.uppercase() })
    println(limpo.contains("silva", ignoreCase = true))
    println("7".padStart(2, '0') + ":" + "5".padStart(2, '0'))
    println("Rex".length)
    println("[$digitado]")
}
```

```text
REX DA SILVA
[rex, da, Silva]
Rex da Silva
true
07:05
3
[  rex da Silva ]
```

A última linha mostra que `digitado` **não mudou**. Texto é imutável: cada função entrega um texto **novo**. Esquecer de guardar o resultado é engano tão comum que o compilador agora avisa.

| Quero | Uso |
| --- | --- |
| Saber se está vazio ou só com espaços | `isBlank()` |
| O começo do texto | `take(10)` |
| O que vem depois de um sinal | `substringAfter("@")` |
| Juntar uma lista | `joinToString(", ")` |
| Comparar conteúdo | `==` |

## Montar um texto grande

Somar com `+` dentro de um laço cria um texto novo a cada volta, e joga o anterior fora. Para muitos pedaços, use `buildString`:

```kotlin Main.kt
fun main() {
    val texto = buildString {
        for (dia in listOf("seg", "qua", "sex")) {
            append(dia)
            append(": 30 min\n")
        }
    }
    print(texto)
}
```

```text
seg: 30 min
qua: 30 min
sex: 30 min
```

> [!atencao] Um emoji não é uma letra só
>
> `length` conta pedaços de 16 bits, e não o que os olhos veem. O emoji de cachorro conta como **2**, e uma letra com acento pode chegar como duas partes. Se você limita um campo a 20 caracteres, ou corta um texto com `take`, pode partir um emoji ao meio. No Kotlin 2.5.0 surgiu o tipo experimental `CodePoint` para contar direito.
