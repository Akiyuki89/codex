> [!definicao]
>
> Um **valor padrão** é o que o parâmetro usa quando quem chama **não diz nada**. Um **`vararg`** é um parâmetro que aceita **qualquer quantidade** de valores.

> [!analogia] O de sempre, no balcão
>
> Você chega à padaria e diz “**o de sempre**”. Vem café com leite e pão na chapa. Um dia você quer sem leite, e fala só isso: “o de sempre, **sem leite**”. O resto continua igual. O valor padrão é o “de sempre” da função. Você só fala do que muda.

```animacao
o-de-sempre-kt
```

## Preencher de antemão

```kotlin Main.kt
fun agendar(cao: String, minutos: Int = 30, rota: String = "Parque"): String =
    "$cao: $minutos min, $rota"

fun main() {
    println(agendar("Rex"))
    println(agendar("Bia", 45))
    println(agendar("Thor", rota = "Praia"))
}
```

```text
Rex: 30 min, Parque
Bia: 45 min, Parque
Thor: 30 min, Praia
```

A terceira linha é a mais interessante: pulou os minutos e mudou só a rota. Para isso, ela usa o [nome do parâmetro](/conceitos/funcoes-e-parametros-com-nome-em-kotlin).

Sem valores padrão, seria preciso escrever três funções com o mesmo nome, uma chamando a outra. Em Java, isso é comum e se chama *sobrecarga em cascata*.

## O padrão pode ser uma conta

```kotlin Main.kt
fun cobrar(minutos: Int, preco: Int = minutos * 80, desconto: Int = preco / 10): Int =
    preco - desconto

fun main() {
    println(cobrar(30))
    println(cobrar(30, desconto = 0))
}
```

```text
2160
2400
```

O padrão pode usar os parâmetros que vieram **antes**. E é refeito **a cada chamada**. Isso evita uma armadilha de outras linguagens, em que uma lista padrão é criada uma vez só e fica suja para a próxima chamada:

```kotlin Main.kt
fun novaAgenda(nome: String, lista: MutableList<String> = mutableListOf()): List<String> {
    lista.add(nome)
    return lista
}

fun main() {
    println(novaAgenda("Rex"))
    println(novaAgenda("Bia"))
}
```

```text
[Rex]
[Bia]
```

Cada chamada recebeu a sua lista nova.

## Quantos você quiser

```kotlin Main.kt
fun passearCom(vararg nomes: String): String {
    if (nomes.isEmpty()) return "Dia livre"
    return "Passeio com ${nomes.joinToString()} (${nomes.size})"
}

fun main() {
    println(passearCom())
    println(passearCom("Rex"))
    println(passearCom("Rex", "Bia", "Thor"))
}
```

```text
Dia livre
Passeio com Rex (1)
Passeio com Rex, Bia, Thor (3)
```

Dentro da função, `nomes` é um [array](/conceitos/arrays-em-kotlin). Você já usou `vararg` sem saber: `listOf("Rex", "Bia")` é assim.

E se os nomes já estiverem num array? O **`*`** abre a caixa e entrega item por item:

```kotlin Main.kt
fun passearCom(vararg nomes: String): String = nomes.joinToString()

fun main() {
    val daManha = arrayOf("Rex", "Bia")
    println(passearCom("Luna", *daManha, "Thor"))

    val daTarde = listOf("Nina", "Zeca")
    println(passearCom(*daTarde.toTypedArray()))
}
```

```text
Luna, Rex, Bia, Thor
Nina, Zeca
```

O nome desse asterisco é *spread*, espalhar. Ele só aceita array, por isso o `toTypedArray()` na lista.

## Escolher bem

> [!sim] Bom valor padrão
>
> O mais comum e **sem surpresa**: `minutos = 30`, `ordenado = true`. Quem lê a chamada curta adivinha o que acontece.

> [!nao] Padrão que esconde decisão
>
> `fun apagarHistorico(tudo: Boolean = true)`. Alguém vai chamar `apagarHistorico()` sem saber que apagou tudo. Se errar custa caro, **obrigue** a pessoa a dizer.

A função também não deve receber `vararg` quando o normal é ter uma lista pronta. Peça uma `List`, e evite o asterisco em toda parte.

> [!atencao] O Java não enxerga os padrões
>
> Um valor padrão é recurso do compilador do Kotlin. Chamada de código Java, a função exige **todos** os parâmetros. A anotação `@JvmOverloads` manda gerar as versões curtas para ele. É isso que você verá em telas personalizadas do Android antigo, cujos construtores são chamados pelo sistema.
