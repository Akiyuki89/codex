> [!definicao]
>
> **`null`** quer dizer **“não há nada aqui”**. Em Kotlin, um tipo comum nunca está vazio. Para permitir a falta, você põe um **`?`** no fim do tipo: `String?` é “um texto, ou nada”.

> [!analogia] A gaveta com etiqueta
>
> Uma cômoda tem gavetas que **sempre** têm coisa dentro. Outras **podem estar vazias**, e levam uma etiqueta avisando. Quem vê a etiqueta olha antes de enfiar a mão. O `?` é essa **etiqueta**. E o compilador é o dono da cômoda, que não deixa ninguém abrir uma gaveta etiquetada sem olhar.

```animacao
gaveta-com-etiqueta-kt
```

## O erro de um bilhão de dólares

Tony Hoare criou a referência nula em 1965 porque era fácil de fazer. Em 2009, ele a chamou de seu “erro de um bilhão de dólares”, pelo tanto de falhas que causou.

O motivo: em muitas linguagens, **qualquer** objeto pode ser `null`, e nada avisa. Você só descobre quando o programa tenta usar o valor e cai, com o famoso `NullPointerException`. Na tela do celular, isso aparece como “o aplicativo parou”.

O Kotlin não proibiu o `null`. Ele o pôs **no tipo**, à vista.

## A etiqueta

```kotlin Main.kt
fun main() {
    val nome: String = "Rex"
    val apelido: String? = null

    println(nome.length)
    println(apelido.length)
}
```

```text
Main.kt:6:20: error: unsafe call on receiver of nullable type 'String?'. Consider using a safe call '?.' or non-null asserted call '!!.'.
    println(apelido.length)
                   ^
```

`nome.length` passou. `apelido.length` foi barrado, porque a gaveta tem etiqueta e ninguém olhou.

E o contrário também é proibido. Não se põe `null` onde não há etiqueta:

```kotlin Main.kt
fun main() {
    var nome: String = "Rex"
    nome = null
}
```

```text
Main.kt:3:12: error: null cannot be a value of a non-null type 'String'.
    nome = null
           ^^^^
```

## Olhar antes de usar

```kotlin Main.kt
fun mostrar(apelido: String?) {
    if (apelido != null) {
        println("Apelido com ${apelido.length} letras")
    } else {
        println("Sem apelido")
    }
}

fun main() {
    mostrar("Rexinho")
    mostrar(null)
}
```

```text
Apelido com 7 letras
Sem apelido
```

Depois do `if`, o compilador **lembra** que não é nulo, e libera o uso. É o [smart cast](/conceitos/smart-cast-em-kotlin).

Há jeitos mais curtos, com o seu próprio artigo:

| Quero | Escrevo |
| --- | --- |
| Usar se existir, e senão receber `null` | `apelido?.length` |
| Um valor reserva | `apelido ?: "sem apelido"` |
| Garantir que existe, por minha conta e risco | `apelido!!` |

Os dois primeiros estão em [chamada segura e Elvis](/conceitos/chamada-segura-e-operador-elvis-em-kotlin). O terceiro, em [exclamação dupla](/conceitos/o-operador-de-exclamacao-dupla-em-kotlin).

## Vazio, zero e null

São três coisas diferentes, e a confusão gera erro de verdade:

```kotlin Main.kt
data class Cao(val nome: String, val peso: Double?, val alergias: List<String>)

fun main() {
    val rex = Cao("Rex", peso = null, alergias = emptyList())
    println(rex.peso ?: "ainda não pesamos")
    println(rex.alergias.size)
}
```

```text
ainda não pesamos
0
```

- `peso = null` é **não sabemos**. Escrever `0.0` seria mentira, e estragaria a média do canil.
- `alergias = emptyList()` é **sabemos, e não há nenhuma**.

Para listas, prefira a **lista vazia** a uma lista nula. O laço sobre a lista vazia não roda nenhuma vez, e ninguém precisa conferir nada.

## Lista de quê?

O `?` muda de sentido conforme o lugar:

| Tipo | Quer dizer |
| --- | --- |
| `List<String>` | Lista e itens sempre existem |
| `List<String?>` | A lista existe, e **algum item** pode faltar |
| `List<String>?` | **A lista inteira** pode faltar |

`listaComBuracos.filterNotNull()` devolve uma `List<String>`, já sem os buracos.

## De onde vem o `null` num aplicativo

- **Do servidor**: o campo não veio na resposta.
- **Do banco**: a coluna aceita vazio.
- **Da pessoa**: `toIntOrNull()` num texto que não é número.
- **Da busca**: `find` e `firstOrNull` que não acharam nada.
- **Do Java**, que não avisa: veja [tipos que vêm do Java](/conceitos/tipos-que-vem-do-java-em-kotlin).

Trate a falta **na entrada**, uma vez. Se o cadastro exige nome, decida ali o que fazer quando ele não vem. Dali para dentro, use `String`, sem `?`. Interrogação espalhada pelo projeto inteiro é sinal de que ninguém decidiu.

> [!atencao] O null custa no número
>
> `Int` é um número puro. `Int?` precisa caber “ou nada”, e vira um objeto embrulhado. Num campo ou outro, não faz diferença. Em listas enormes ou em conta repetida a cada quadro da tela, faz: guarde `Int` com um valor combinado, ou separe os ausentes antes.
