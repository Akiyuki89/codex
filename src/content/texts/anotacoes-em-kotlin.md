> [!definicao]
>
> Uma **anotação** é uma **etiqueta** que começa com `@` e fica presa a uma parte do código. Ela não executa nada. Serve para que **alguém leia**: o compilador, uma ferramenta que gera código ou o programa em execução.

> [!analogia] A etiqueta de lavagem
>
> Na gola da blusa está escrito: “lavar a frio, não passar”. A etiqueta **não lava** a roupa. Ela informa quem vai lavar. Se ninguém ler, nada acontece, e a blusa encolhe. A anotação é a etiqueta. O compilador e as bibliotecas são a lavanderia.

```animacao
etiqueta-de-lavagem-kt
```

## Quem lê: o compilador

```kotlin Main.kt
@Deprecated("Use passear(minutos)", ReplaceWith("passear(30)"))
fun passearMeiaHora() = passear(30)

fun passear(minutos: Int) = println("Passeio de $minutos min")

fun main() {
    passearMeiaHora()
}
```

```text aviso
Main.kt:7:5: warning: 'fun passearMeiaHora(): Unit' is deprecated. Use passear(minutos).
    passearMeiaHora()
    ^^^^^^^^^^^^^^^
```

O programa roda. E a IDE oferece trocar pela chamada nova com um clique, porque a etiqueta trouxe a receita em `ReplaceWith`.

Outras que o compilador entende:

| Anotação | Diz |
| --- | --- |
| `@Suppress("nome")` | Não me avise disto aqui |
| `@JvmInline` | Pode desembrulhar esta [value class](/conceitos/value-class-em-kotlin) |
| `@JvmStatic`, `@JvmOverloads` | Facilite para quem chama do Java |
| `@OptIn(...)` | Sei que isto é experimental e aceito o risco |
| `@MustUseReturnValues` | Avise quem jogar fora os resultados desta classe |

## Assinar o risco

Partes experimentais das bibliotecas **não compilam** sem a sua assinatura:

```kotlin Main.kt
fun main() {
    println(listOf(30, 30, 30).allEqual())
}
```

```text
Main.kt:2:32: error: this declaration needs opt-in. Its usage must be marked with '@kotlin.ExperimentalStdlibApi' or '@OptIn(kotlin.ExperimentalStdlibApi::class)'
    println(listOf(30, 30, 30).allEqual())
                               ^^^^^^^^
```

```kotlin Main.kt
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    println(listOf(30, 30, 30).allEqual())
}
```

```text
true
```

Você vai ver muito isso no Compose. Não é proibido usar. É só um lembrete: a próxima versão pode mudar aquela função, e o conserto será seu.

## Quem lê: uma ferramenta, na montagem

Aqui está o uso mais forte. Você escreve a etiqueta, e uma ferramenta **gera código** a partir dela:

- `@Entity` e `@Dao`, no [Room](/conceitos/room): geram o acesso ao banco.
- `@Serializable`, na [serialização](/conceitos/kotlinx-serialization-em-kotlin): gera a conversão para JSON.
- `@Inject`, no [Hilt](/conceitos/injecao-de-dependencia-com-hilt): gera a entrega das dependências.

Quem gera costuma ser o **KSP** (*Kotlin Symbol Processing*). Em projeto antigo você acha o **kapt**, que faz o mesmo passando antes por Java, e por isso demora mais.

## Quem lê: o programa em execução

```kotlin Main.kt
import kotlin.reflect.full.findAnnotation
import kotlin.reflect.full.memberProperties

@Target(AnnotationTarget.PROPERTY)
annotation class Rotulo(val texto: String)

data class Cao(
    @property:Rotulo("Nome do cão") val nome: String,
    @property:Rotulo("Peso em kg") val peso: Double,
)

fun main() {
    val rex = Cao("Rex", 12.0)
    for (campo in Cao::class.memberProperties) {
        println("${campo.findAnnotation<Rotulo>()?.texto}: ${campo.get(rex)}")
    }
}
```

```text
Nome do cão: Rex
Peso em kg: 12.0
```

`annotation class` cria a sua etiqueta. O programa olhou para si mesmo e leu o que estava colado: isso se chama **reflexão** e precisa da biblioteca `kotlin-reflect`.

> [!nao] Reflexão no celular
>
> Ela é lenta, aumenta o aplicativo e quebra quando o [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) renomeia as classes. No Android, prefira o que **gera código** na montagem.

## Em que parte ela gruda

`val nome: String` no construtor é, por baixo, um parâmetro, uma propriedade, um campo e um `get`. Diga qual com o **alvo**:

| Escrita | Gruda em |
| --- | --- |
| `@param:X` | Parâmetro do construtor |
| `@property:X` | Propriedade do Kotlin |
| `@field:X` | Campo do Java |
| `@get:X` | A função de leitura |
| `@file:X` | O arquivo inteiro, na primeira linha |

É a causa clássica de “pus a anotação e ela é ignorada”: a biblioteca Java procurava no campo, e a etiqueta estava no parâmetro. As regras de escolha automática mudaram no Kotlin 2.4 para cobrir mais casos. Na dúvida, escreva o alvo.

> [!atencao] Etiqueta demais esconde regra
>
> Cada anotação tira código da vista. Uma classe com oito delas em cada campo faz muita coisa que **não está escrita ali**, e só quebra ao rodar. Antes de criar a sua, pergunte se uma função comum resolve. Função se lê, se testa e se depura.
