> [!definicao]
>
> Os **tipos básicos** são as peças menores: números inteiros, números com vírgula, letras e **verdadeiro ou falso**. **Converter** é produzir um valor de outro tipo a partir de um que você já tem.

> [!analogia] Os copos de medida
>
> A cozinha tem copos de vários tamanhos. No pequeno cabe pouco, e o que passa **transborda**. No grande cabe tudo, só que ele ocupa mais armário. Passar do pequeno para o grande é tranquilo. Do grande para o pequeno, **alguma coisa pode cair fora**. Por isso o Kotlin nunca troca de copo sem você mandar.

```animacao
copos-de-medida-kt
```

## A prateleira

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `Int` | Inteiro até pouco mais de 2 bilhões | `30` |
| `Long` | Inteiro enorme | `30L` |
| `Double` | Número com casas decimais | `12.5` |
| `Float` | Decimal menor e menos preciso | `12.5f` |
| `Boolean` | `true` ou `false` | `true` |
| `Char` | Um caractere | `'R'` |
| `String` | Um texto | `"Rex"` |
| `Byte`, `Short` | Inteiros pequenos, para casos especiais | |

O decimal usa **ponto**, e não vírgula. O sublinhado serve para separar os milhares: `1_000_000`.

Na dúvida: `Int` para contar, `Double` para medir, [outro caminho](/conceitos/numeros-grandes-e-dinheiro-em-kotlin) para dinheiro.

## Contas

```kotlin Main.kt
fun main() {
    println(7 + 2)
    println(7 / 2)
    println(7 % 2)
    println(7 / 2.0)
}
```

```text
9
3
1
3.5
```

A segunda linha surpreende. Dois inteiros dão um **inteiro**, e a metade some. O `%` devolve o **resto** da divisão. Basta um dos lados ser decimal para a conta sair com casas.

## Trocar de tipo

```kotlin Main.kt
fun main() {
    val minutos: Int = 30
    val total: Long = minutos
    println(total)
}
```

```text
Main.kt:3:23: error: initializer type mismatch: expected 'Long', actual 'Int'.
    val total: Long = minutos
                      ^^^^^^^
```

O valor caberia. Mesmo assim, o Kotlin quer que a troca **apareça no código**:

```kotlin Main.kt
fun main() {
    val minutos: Int = 30
    val total: Long = minutos.toLong()
    println(total)

    println(12.9.toInt())
    println(3_000_000_000L.toInt())
}
```

```text
30
12
-1294967296
```

Olhe os dois últimos. `toInt()` num decimal **corta**, e não arredonda. Num `Long` grande demais, o valor transborda e sai um número sem sentido, **sem erro nenhum**.

Para arredondar, use `roundToInt()`, do pacote `kotlin.math`.

## De texto para número

Tudo o que a pessoa digita chega como texto. E pessoas digitam qualquer coisa:

```kotlin Main.kt
fun main() {
    println("30".toInt() + 1)
    println("trinta".toIntOrNull())
    println("trinta".toIntOrNull() ?: 0)
    println("12,5".toDoubleOrNull())
    println("12,5".replace(',', '.').toDoubleOrNull())
}
```

```text
31
null
0
null
12.5
```

`toInt()` com um texto inválido **derruba** o programa. `toIntOrNull()` devolve `null`, que significa “não deu”. O `?: 0` diz o que usar nesse caso.

A quarta linha é um tombo brasileiro clássico: a vírgula decimal não é aceita. Troque-a antes ou, melhor, use um formatador do idioma, assunto de [formatos regionais](/conceitos/traducao-e-formatos-regionais-em-kotlin).

## Verdadeiro ou falso

```kotlin Main.kt
fun main() {
    val vacinado = true
    val idade = 3

    println(vacinado && idade >= 1)
    println(idade < 1 || vacinado)
    println(!vacinado)
}
```

```text
true
true
false
```

`&&` é **e**, `||` é **ou**, `!` é **não**. O `&&` para na primeira resposta falsa e nem olha o resto. Isso permite conferir algo antes de usar.

> [!atencao] Objeto ou número puro, o compilador decide
>
> Em Kotlin, `30` parece um objeto: aceita `30.toLong()`. Por baixo, o compilador usa o `int` puro da máquina, que é leve. Só quando o valor pode ser `null` (`Int?`) ou vai para uma lista ele é **embrulhado** num objeto. Em listas com milhões de números isso pesa, e aí entram os [arrays](/conceitos/arrays-em-kotlin) como `IntArray`.
