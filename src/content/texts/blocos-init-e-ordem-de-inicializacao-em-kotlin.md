> [!definicao]
>
> O bloco **`init`** é o código que roda **enquanto o objeto nasce**. É o lugar de conferir os dados e preparar o que precisa de mais de uma linha. Ele e as propriedades são executados **de cima para baixo**, na ordem do arquivo.

> [!analogia] Montar o móvel pelo manual
>
> O manual diz: 1, lateral; 2, prateleira; 3, porta. Se você tentar pendurar a **porta** antes de prender a **lateral**, não há onde aparafusar. As peças estão todas na caixa, e mesmo assim a **ordem** manda. O corpo da classe é esse manual.

```animacao
movel-pelo-manual-kt
```

## Conferir e preparar

```kotlin Passeio.kt
class Passeio(val cao: String, minutos: Int) {
    val blocos: Int

    init {
        require(minutos > 0) { "Passeio de $minutos minutos não existe" }
        blocos = (minutos + 14) / 15
    }
}

fun main() {
    println(Passeio("Rex", 40).blocos)
    println(Passeio("Bia", 0).blocos)
}
```

```text
3
Exception in thread "main" java.lang.IllegalArgumentException: Passeio de 0 minutos não existe
	at Passeio.<init>(Passeio.kt:5)
	at PasseioKt.main(Passeio.kt:12)
	at PasseioKt.main(Passeio.kt)
```

O segundo passeio **nunca chegou a existir**. O [require](/conceitos/require-check-e-error-em-kotlin) barrou no meio da criação.

`minutos` não tem `val`, e mesmo assim o `init` o enxerga: ele ainda está dentro da criação.

## A ordem, na prática

```kotlin Ordem.kt
class Movel(nome: String) {
    val a = "1: propriedade a".also { println(it) }

    init { println("2: primeiro init") }

    val b = "3: propriedade b".also { println(it) }

    init { println("4: segundo init") }

    constructor() : this("sem nome") {
        println("5: construtor secundário")
    }
}

fun main() {
    Movel()
}
```

```text
1: propriedade a
2: primeiro init
3: propriedade b
4: segundo init
5: construtor secundário
```

Tudo o que está no corpo da classe sai na ordem do arquivo. O corpo do construtor **secundário** vem por último.

## Usar antes de existir

Por causa da ordem, isto não compila:

```kotlin Cedo.kt
class Agenda {
    init {
        println(nomes.size)
    }

    val nomes = listOf("Rex", "Bia")
}
```

```text
Cedo.kt:3:17: error: variable 'nomes' must be initialized.
        println(nomes.size)
                ^^^^^
```

O conserto é mover `nomes` para cima. Aqui o compilador ajudou.

## A armadilha que compila

Com herança, ele não consegue ajudar sempre:

```kotlin Heranca.kt
open class Tela {
    init {
        println("Título: ${titulo()}")
    }

    open fun titulo(): String = "sem título"
}

class TelaDoCao : Tela() {
    private val nome: String = "Rex"

    override fun titulo(): String = "Ficha de $nome"
}

fun main() {
    TelaDoCao()
}
```

```text
Título: Ficha de null
```

Saiu `null`, num `String` que **nunca** poderia ser nulo. Acompanhe:

**A ordem do nascimento**

```fluxo
TelaDoCao começa
Tela é montada primeiro
init da Tela chama titulo()
Roda a versão da filha
nome ainda não recebeu valor
Só agora nome vira Rex
```

A mãe é montada inteira **antes** da filha. No meio disso, ela chamou uma função que a filha trocou, e essa função leu uma propriedade ainda vazia.

> [!nao] Não chame função aberta na criação
>
> Dentro de `init`, de propriedade com valor ou do construtor, não chame nada que seja `open` ou `abstract`. O IntelliJ avisa: *Calling non-final function in constructor*. Receba o valor pelo construtor.

## O que pôr no `init`

| Pode | Melhor não |
| --- | --- |
| Conferir com `require` | Ler arquivo ou banco |
| Calcular um valor a partir de outros | Chamar o servidor |
| | Registrar o objeto em outro lugar |

Criar um objeto deve ser **rápido e sem surpresa**. Se `Agenda()` faz uma chamada de rede, todo teste que a cria precisa de internet, e a tela trava enquanto espera.

> [!atencao] Entregar o this cedo demais
>
> `init { central.registrar(this) }` parece inocente. Outra thread pode usar o objeto **antes** de ele terminar de nascer, com metade das propriedades vazias. O defeito aparece uma vez a cada mil execuções. Crie primeiro, e registre depois, numa função separada.
