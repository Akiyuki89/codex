> [!definicao]
>
> **`inline`** pede ao compilador que **cole** o corpo da função no lugar de cada chamada, em vez de chamá-la. **`reified`** (“tornado real”) só existe em funções inline, e deixa a função saber, com o programa rodando, **qual é** o tipo `T`.

> [!analogia] A receita colada na página
>
> O livro diz: “prepare o molho da página 87”. Você vai até lá, lê e volta. Com `inline`, a editora **imprime o molho aqui mesmo**, no meio da receita. Ninguém folheia nada. O livro engorda um pouco, porque o molho aparece impresso em cada receita que o usa.

```animacao
receita-colada-na-pagina-kt
```

## O problema que ele resolve

Cada lambda, em geral, vira um **objeto**. Num `forEach` dentro de uma tela que redesenha sessenta vezes por segundo, são muitos objetos por nada. Por isso `forEach`, `map`, `filter`, `let` e `use` são todas `inline` na biblioteca do Kotlin.

```kotlin Main.kt
import kotlin.time.measureTime

inline fun medir(nome: String, bloco: () -> Unit) {
    val tempo = measureTime { bloco() }
    println("$nome terminou: ${tempo.isPositive()}")
}

fun main() {
    medir("cadastro") {
        println("salvando o Rex")
    }
}
```

```text
salvando o Rex
cadastro terminou: true
```

O que o compilador gera, em ideia, é isto:

**A chamada some**

```fluxo
medir("cadastro") { ... } | o que você escreveu
val inicio = agora | corpo de medir
println("salvando o Rex") | a sua lambda
println("cadastro terminou") | corpo de medir
```

Nenhuma função chamada e nenhum objeto criado.

## Primeira porta: o return que sai de tudo

Como o corpo é **colado**, um `return` dentro da lambda está, de fato, dentro da sua função:

```kotlin Main.kt
fun primeiroPesado(pesos: List<Int>): Int? {
    pesos.forEach { peso ->
        if (peso > 20) return peso
    }
    return null
}

fun main() {
    println(primeiroPesado(listOf(8, 22, 35)))
}
```

```text
22
```

Isso é um **return não local**. Numa função comum, a lambda poderia ser guardada e executada depois, quando `primeiroPesado` já terminou. Não haveria de onde sair, e o compilador proíbe:

```kotlin Main.kt
fun depois(bloco: () -> Unit) = bloco()

fun buscar(): Int {
    depois { return 1 }
    return 0
}
```

```text
Main.kt:4:14: error: 'return' is prohibited here.
    depois { return 1 }
             ^^^^^^
```

## Segunda porta: reified

O tipo `T` normalmente é [apagado](/conceitos/generics-in-e-out-em-kotlin) quando o programa compila. Com o corpo colado no lugar da chamada, o compilador sabe qual é o tipo **ali**, e o escreve:

```kotlin Main.kt
sealed interface Evento
data class Latido(val volume: Int) : Evento
data class Passeio(val minutos: Int) : Evento

inline fun <reified T> List<*>.somente(): List<T> {
    val saida = mutableListOf<T>()
    for (item in this) if (item is T) saida += item
    return saida
}

fun main() {
    val dia = listOf(Latido(3), Passeio(30), Latido(5))
    println(dia.somente<Latido>())
    println(dia.filterIsInstance<Passeio>())
}
```

```text
[Latido(volume=3), Latido(volume=5)]
[Passeio(minutos=30)]
```

Sem `reified`, o `is T` nem compila. A biblioteca já traz essa função com o nome de `filterIsInstance`.

Você vai encontrar `reified` em todo lugar que precisa do tipo: ler JSON (`Json.decodeFromString<Cao>(texto)`), pedir um objeto à injeção de dependências, abrir uma tela pela navegação.

## noinline e crossinline

| Palavra na lambda | Significa |
| --- | --- |
| *(nada)* | É colada, e o `return` pode sair de tudo |
| `noinline` | Não cole esta. Quero guardá-la numa variável |
| `crossinline` | Cole, mas proíba o `return` que sai de tudo |

`crossinline` aparece quando você usa a lambda **dentro de outra** que vai rodar mais tarde. O compilador pede a palavra na mensagem de erro, com o nome certo.

## O preço

> [!nao] Não ponha em tudo
>
> O corpo é **copiado** em cada chamada. Função grande, usada em cem lugares, engorda o aplicativo. Se ela não recebe lambda nem usa `reified`, a máquina virtual já faz esse truque sozinha, e o compilador avisa que o ganho é pequeno.

> [!atencao] O que é público fica à mostra
>
> O corpo de uma função `inline` pública vai parar dentro do código **dos outros**. Por isso ela não pode usar nada `private` da sua classe. E se você corrige um defeito nela e publica a biblioteca, quem não recompilar continua com o corpo antigo colado.
