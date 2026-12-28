> [!definicao]
>
> `require`, `check` e `error` são **conferências** que param o programa quando uma regra é quebrada. `require` olha os **dados que chegaram**. `check` olha **em que situação** o objeto está. `error` diz “isto não devia acontecer”.

> [!analogia] A altura mínima da montanha-russa
>
> Antes de sentar, há uma régua: “**1,20 m** para entrar”. Quem não tem a altura é barrado **ali**, com uma explicação. Ninguém espera o carrinho virar de cabeça para baixo para descobrir. `require` é a régua da entrada. `check` é o funcionário que confere se a **trava** está fechada antes de dar a partida.

```animacao
altura-minima-kt
```

## `require`: o que você me deu está certo?

```kotlin Main.kt
data class Passeio(val cao: String, val minutos: Int) {
    init {
        require(cao.isNotBlank()) { "O cão precisa de nome" }
        require(minutos in 10..180) { "Minutos fora do limite: $minutos" }
    }
}

fun main() {
    println(Passeio("Rex", 30))
    println(Passeio("Bia", 900))
}
```

```text
Passeio(cao=Rex, minutos=30)
Exception in thread "main" java.lang.IllegalArgumentException: Minutos fora do limite: 900
	at Passeio.<init>(Main.kt:4)
	at MainKt.main(Main.kt:10)
	at MainKt.main(Main.kt)
```

Não existe `Passeio` inválido neste programa. Quem recebe um, em qualquer lugar, **não precisa conferir de novo**. O bloco [init](/conceitos/blocos-init-e-ordem-de-inicializacao-em-kotlin) roda na criação.

A mensagem fica entre chaves, e por isso só é montada **se falhar**. Ponha nela o valor recebido: “fora do limite: 900” ajuda muito mais que “valor inválido”.

## `check`: estou pronto para isso?

```kotlin Main.kt
class Cronometro {
    private var inicio: Long? = null

    fun comecar(agora: Long) {
        check(inicio == null) { "Já estava contando" }
        inicio = agora
    }

    fun parar(agora: Long): Long {
        val comeco = checkNotNull(inicio) { "Parou sem ter começado" }
        inicio = null
        return agora - comeco
    }
}

fun main() {
    val cronometro = Cronometro()
    cronometro.comecar(1_000)
    println(cronometro.parar(61_000))
    cronometro.parar(70_000)
}
```

```text
60000
Exception in thread "main" java.lang.IllegalStateException: Parou sem ter começado
	at Cronometro.parar(Main.kt:10)
	at MainKt.main(Main.kt:20)
	at MainKt.main(Main.kt)
```

O argumento `70_000` não tem nada de errado. O que está errado é **a hora** de chamar. Essa é a diferença.

`checkNotNull` e `requireNotNull` conferem e **devolvem** o valor, já sem a interrogação.

## `error`: aqui ninguém chega

```kotlin Main.kt
fun precoDaFaixa(faixa: String): Int = when (faixa) {
    "curto" -> 25
    "longo" -> 40
    else -> error("Faixa desconhecida: $faixa")
}

fun main() {
    println(precoDaFaixa("curto"))
    println(precoDaFaixa("médio"))
}
```

```text
25
Exception in thread "main" java.lang.IllegalStateException: Faixa desconhecida: médio
	at MainKt.precoDaFaixa(Main.kt:4)
	at MainKt.main(Main.kt:9)
	at MainKt.main(Main.kt)
```

`error` devolve o tipo `Nothing`: **nunca volta**. Por isso ele cabe em qualquer lugar que espere um valor, inclusive depois do `?:`.

Há também `TODO("falta a tela de fotos")`, para marcar o que você ainda não fez. Ele compila, e cai se alguém chegar lá.

## Qual exceção sai

| Função | Pergunta | Exceção |
| --- | --- | --- |
| `require` | O argumento é válido? | `IllegalArgumentException` |
| `check` | O objeto está no estado certo? | `IllegalStateException` |
| `error` | — | `IllegalStateException` |
| `TODO` | — | `NotImplementedError` |

O tipo conta de quem é a culpa. `IllegalArgumentException`: quem **chamou** errou. `IllegalStateException`: a **ordem** das coisas está errada.

## O limite: gente que digita

> [!sim] Use para
>
> Erro de programação. Uma tela que manda minutos negativos tem um defeito, e quanto antes ele aparecer, melhor.

> [!nao] Não use para
>
> Erro de quem usa o aplicativo. A pessoa digitou “abc” no campo de minutos? Isso é **normal**. Não derrube nada: mostre um aviso ao lado do campo, como em [validação de dados](/conceitos/validacao-de-dados-em-kotlin).

Os dois convivem. A tela valida com calma e fala com a pessoa. A classe `Passeio` confere com `require`, como última barreira.

> [!atencao] Falhar cedo é gentileza
>
> Sem o `require`, um passeio de 900 minutos entraria no banco, apareceria no relatório do mês e seria cobrado. O defeito nasceria hoje e seria notado daqui a três semanas, longe da causa. A conferência na porta deixa o erro **perto** de quem o criou.
