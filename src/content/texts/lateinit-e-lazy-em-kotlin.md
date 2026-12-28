> [!definicao]
>
> Às vezes uma propriedade **não pode** receber o valor na criação do objeto. **`lateinit var`** diz: “alguém vai preencher isto **antes** de usar”. **`by lazy`** diz: “eu mesmo calculo, **na primeira vez** que pedirem”.

> [!analogia] Mesa reservada e prato na hora
>
> No restaurante, há uma **mesa reservada** com o seu nome. Está vazia, e você prometeu chegar antes de servirem o jantar: `lateinit`. Se não chegar, dá confusão. Já o **prato** só vai ao fogo **quando você pede**: `lazy`. Ninguém cozinha para mesa vazia, e o prato é feito uma vez só.

```animacao
mesa-e-prato-kt
```

## O problema

```kotlin antes
class Mapa(val cidade: String)

class TelaDaRota {
    private var mapa: Mapa? = null

    fun abrir() { mapa = Mapa("Recife") }

    fun titulo(): String = "Rota em ${mapa?.cidade ?: "?"}"
}
```

O mapa sempre existe depois de `abrir()`. Mesmo assim, o tipo é `Mapa?`, e **todo** uso precisa tratar uma falta que não acontece.

## `lateinit`

```kotlin Main.kt
class Mapa(val cidade: String)

class TelaDaRota {
    private lateinit var mapa: Mapa

    fun abrir() { mapa = Mapa("Recife") }

    fun titulo(): String = "Rota em ${mapa.cidade}"
}

fun main() {
    val tela = TelaDaRota()
    tela.abrir()
    println(tela.titulo())

    println(TelaDaRota().titulo())
}
```

```text
Rota em Recife
Exception in thread "main" kotlin.UninitializedPropertyAccessException: lateinit property mapa has not been initialized
	at TelaDaRota.titulo(Main.kt:8)
	at MainKt.main(Main.kt:16)
	at MainKt.main(Main.kt)
```

Na primeira tela, a promessa foi cumprida. Na segunda, ninguém chamou `abrir()`, e o programa caiu. A mensagem ao menos diz **o nome** da propriedade.

Regras do `lateinit`:

- Só com `var`, e nunca com tipo que aceita `null`.
- Não vale para `Int`, `Double`, `Boolean` e os outros tipos primitivos.
- Dá para perguntar se já chegou: `::mapa.isInitialized`, dentro da própria classe.

Os lugares de sempre: a [Activity](/conceitos/activity-e-ciclo-de-vida-em-kotlin), em que o sistema cria o objeto e só depois chama `onCreate`; a injeção de dependência em campos; e a preparação de testes, em `@BeforeTest`.

## `by lazy`

```kotlin Main.kt
class Relatorio(private val minutos: List<Int>) {
    val resumo: String by lazy {
        println("(calculando...)")
        "Total de ${minutos.sum()} minutos"
    }
}

fun main() {
    val relatorio = Relatorio(listOf(30, 45, 20))
    println("Relatório criado")
    println(relatorio.resumo)
    println(relatorio.resumo)
}
```

```text
Relatório criado
(calculando...)
Total de 95 minutos
Total de 95 minutos
```

Nada foi calculado na criação. A primeira leitura fez a conta. A segunda **reusou** o resultado.

O bloco devolve o valor na última linha. E a propriedade é `val`: depois de pronta, não muda. O `by` quer dizer que outro objeto cuida dela, assunto de [propriedades delegadas](/conceitos/propriedades-delegadas-em-kotlin).

## Qual dos dois

| | `lateinit var` | `val by lazy` |
| --- | --- | --- |
| Quem dá o valor | Alguém de fora | Um bloco seu |
| Quando | Quando esse alguém decidir | No primeiro uso |
| Pode mudar depois | Sim | Não |
| Primitivos e tipos com `?` | Não aceita | Aceita |
| Se ninguém usar | Fica vazia | Nunca é calculada |
| Risco | Usar cedo demais e cair | A primeira leitura demora |

E a terceira opção, que costuma ser a melhor: **receber no construtor**. `class TelaDaRota(private val mapa: Mapa)` não tem hora errada nem promessa. Use os dois acima só quando o construtor não estiver nas suas mãos.

## O custo escondido do `lazy`

A primeira leitura pode cair num mau momento. Se `resumo` lê um arquivo grande e a primeira leitura acontece ao desenhar a tela, a tela **trava** ali. Preguiça não some com o trabalho, só muda a hora dele. Trabalho pesado vai para uma [coroutine](/conceitos/o-que-sao-coroutines-em-kotlin).

> [!atencao] O lazy tem um cadeado
>
> Por padrão, `lazy` usa uma trava para que duas threads não calculem ao mesmo tempo. Se a propriedade só é lida na thread da tela, `lazy(LazyThreadSafetyMode.NONE)` dispensa a trava. O ganho é pequeno, e a opção errada causa defeito raro e difícil: só troque se tiver certeza e motivo medido.
