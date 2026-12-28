> [!definicao]
>
> **Tipo** é a espécie do valor: número inteiro, texto, cão. **Inferência** é o compilador **descobrir o tipo sozinho**, olhando o que você pôs do lado direito do `=`.

> [!analogia] O vendedor que acerta o número
>
> Você entra na loja, e o vendedor olha para o seu pé: “trinta e oito”. Você não disse nada. Ele **deduziu**. Só que o sapato continua sendo 38, e não vira 42 no meio da rua. Quando você quer comprar para outra pessoa, ele não tem para onde olhar. Aí você **precisa dizer** o número.

```animacao
vendedor-de-sapato-kt
```

## Com e sem o tipo escrito

```kotlin Main.kt
fun main() {
    val nome: String = "Rex"
    val apelido = "Rexinho"
    val minutos = 30
    val peso = 12.5

    println(nome::class.simpleName)
    println(apelido::class.simpleName)
    println(minutos::class.simpleName)
    println(peso::class.simpleName)
}
```

```text
String
String
Int
Double
```

`nome` e `apelido` têm **o mesmo tipo**. A diferença está só no que você digitou. O `::class.simpleName` pergunta ao valor que tipo ele tem.

## Deduzir não é deixar solto

Em algumas linguagens, uma variável aceita um número agora e um texto depois. Aqui não. O tipo é escolhido uma vez:

```kotlin Main.kt
fun main() {
    var minutos = 30
    minutos = 45
    minutos = "uma hora"
}
```

```text
Main.kt:4:13: error: assignment type mismatch: actual type is 'String', but 'Int' was expected.
    minutos = "uma hora"
            ^
```

O `45` passou. O texto, não. O nome técnico é **tipagem estática**: os tipos são conferidos **antes** de o programa rodar.

## Quando o compilador pede ajuda

Lista vazia não tem conteúdo para olhar:

```kotlin Main.kt
fun main() {
    val agenda = mutableListOf()
    agenda.add("Rex")
}
```

```text
Main.kt:2:18: error: cannot infer type for type parameter 'T'. Specify it explicitly.
    val agenda = mutableListOf()
                 ^^^^^^^^^^^^^
```

Diga o que vai entrar:

```kotlin Main.kt
fun main() {
    val agenda = mutableListOf<String>()
    agenda.add("Rex")
    println(agenda)
}
```

```text
[Rex]
```

## Quando escrever mesmo sem precisar

| Situação | Escreva o tipo? |
| --- | --- |
| `val nome = "Rex"` | Não. Está na cara |
| Resultado de função com nome vago, `val x = carregar()` | Sim, ajuda quem lê |
| Retorno de função que outras partes usam | **Sim** |
| Número que precisa ser `Long` ou `Double` | Sim |
| Valor que pode ser `null` | Sim |

O caso da função merece um exemplo. Sem tipo, o retorno é o que a conta der:

```kotlin Main.kt
fun media(total: Int, dias: Int) = total / dias

fun mediaCerta(total: Int, dias: Int): Double = total.toDouble() / dias

fun main() {
    println(media(95, 4))
    println(mediaCerta(95, 4))
}
```

```text
23
23.75
```

A primeira devolveu `Int` em silêncio, e jogou fora as casas decimais. Se o autor tivesse escrito `: Double`, o compilador teria recusado a conta e mostrado o engano.

## O tipo deduzido é o mais específico

```kotlin Main.kt
fun main() {
    var apelido = null
    apelido = "Rexinho"
}
```

```text
Main.kt:3:13: error: assignment type mismatch: actual type is 'String', but 'Nothing?' was expected.
    apelido = "Rexinho"
            ^
```

Você deu só `null`, então o compilador concluiu: “aqui só cabe null”. Diga a intenção com `var apelido: String? = null`. O `?` está explicado em [tipos que aceitam null](/conceitos/tipos-que-aceitam-null-em-kotlin).

> [!atencao] Biblioteca precisa de tipo à mostra
>
> Se você publica código para outros times, um retorno deduzido é perigoso: mudar **o corpo** da função pode mudar o **tipo público** sem ninguém notar, e quebrar quem a usa. Existe a opção `explicitApi()` no Gradle, que obriga a escrever tipo e visibilidade em tudo o que é público.
