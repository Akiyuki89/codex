> [!definicao]
>
> O **`!!`** transforma um valor que pode ser nulo em um que não pode, **na sua palavra**. Se você estiver certo, segue. Se estiver errado, o programa **cai** ali, com `NullPointerException`.

> [!analogia] Pular na piscina no escuro
>
> Você chega à noite, corre e **pula**. “Tem água, tenho certeza.” Quase sempre tem. No dia em que esvaziaram para limpeza, ninguém perguntou a você. O `!!` é o pulo no escuro. O `?.` e o `if` são acender a luz, e custam um segundo.

```animacao
pulo-na-piscina-kt
```

## O que acontece

```kotlin Main.kt
data class Cao(val nome: String, val apelido: String?)

fun main() {
    val bia = Cao("Bia", "Bibi")
    println(bia.apelido!!.length)

    val rex = Cao("Rex", null)
    println(rex.apelido!!.length)
}
```

```text
4
Exception in thread "main" java.lang.NullPointerException
	at MainKt.main(Main.kt:8)
	at MainKt.main(Main.kt)
```

A mensagem diz o arquivo e a linha. Não diz **o que** estava faltando, nem **por quê**. Num relatório vindo do celular de outra pessoa, é pouca pista.

## Por que ele existe

Às vezes você sabe algo que o compilador não tem como saber. Por exemplo, um mapa que você acabou de preencher:

```kotlin Main.kt
fun main() {
    val precos = mapOf("curto" to 25, "longo" to 40)
    println(precos["longo"]!!)
    println(precos.getValue("longo"))
}
```

```text
40
40
```

`precos["longo"]` devolve `Int?`, porque a chave podia não existir. O `!!` resolve. O `getValue` resolve **melhor**: se faltar, a mensagem diz qual chave não foi achada.

## Trocas

| Em vez de | Escreva | Ganho |
| --- | --- | --- |
| `apelido!!.length` | `apelido?.length ?: 0` | Não cai |
| `tutor!!` no começo da função | `val t = tutor ?: return` | Sai com calma |
| `mapa[chave]!!` | `mapa.getValue(chave)` | Mensagem com a chave |
| `lista.find { ... }!!` | `lista.first { ... }` | Mensagem clara |
| `x!!`, quando a falta é defeito | `requireNotNull(x) { "motivo" }` | Mensagem com o motivo |

A última, na prática:

```kotlin Main.kt
data class Passeio(val id: Int, val passeador: String?)

fun iniciar(passeio: Passeio): String {
    val quem = requireNotNull(passeio.passeador) {
        "Passeio ${passeio.id} começou sem passeador"
    }
    return "$quem saiu"
}

fun main() {
    println(iniciar(Passeio(7, null)))
}
```

```text
Exception in thread "main" java.lang.IllegalArgumentException: Passeio 7 começou sem passeador
	at MainKt.iniciar(Main.kt:4)
	at MainKt.main(Main.kt:11)
	at MainKt.main(Main.kt)
```

O programa caiu do mesmo jeito, e agora **conta a história**: qual passeio, e o que faltava. Quem for corrigir sabe por onde começar.

## Quando é aceitável

- Em **testes**: se for nulo, o teste deve mesmo falhar.
- Num **rascunho** seu, para ver algo funcionar.
- Logo depois de uma garantia que o compilador não enxerga, com um comentário dizendo qual é.

> [!nao] Nunca em dado que vem de fora
>
> Resposta de servidor, texto digitado, argumento da tela anterior, arquivo. Hoje vem preenchido. Um dia não vem, e o aplicativo de **todo mundo** cai junto.

## O que muitos `!!` contam

Procure por `!!` no projeto. Se houver dezenas, o problema está nos tipos. As causas de sempre:

1. Um campo que só é preenchido **depois**. Veja [lateinit e lazy](/conceitos/lateinit-e-lazy-em-kotlin).
2. Uma classe que representa **duas situações**: “carregando”, com tudo nulo, e “pronto”, com tudo cheio. Separe em dois tipos, com [sealed class](/conceitos/sealed-class-e-sealed-interface-em-kotlin).
3. O formato do servidor usado direto na tela. [Traduza na entrada](/conceitos/mapear-dados-entre-camadas-em-kotlin).

> [!atencao] Uma linha, um !!
>
> Em `a!!.b!!.c`, o relatório de falha aponta a linha, e não qual dos dois faltou. Se precisar mesmo de dois, separe em duas linhas. E dá para proibir no projeto: ferramentas como o [detekt](/conceitos/lint-detekt-e-formatacao-em-kotlin) têm uma regra só para isso.
