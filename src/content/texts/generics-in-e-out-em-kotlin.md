> [!definicao]
>
> **Generics** (genéricos) permitem escrever uma classe ou função **com um espaço em branco** no lugar do tipo. Quem usa preenche. **`out`** e **`in`** dizem o que se pode fazer com esse tipo: só **tirar** ou só **colocar**.

> [!analogia] A máquina de doces e a lixeira
>
> Da **máquina de doces** só **sai** coisa. Se você pediu “uma máquina de comida”, uma máquina de doces serve: tudo o que sair será comida. Na **lixeira** só **entra** coisa. Se você precisa jogar fora uma casca de banana, uma lixeira “para qualquer lixo” serve. Uma só entrega, a outra só recebe, e por isso as trocas permitidas são ao contrário.

```animacao
maquina-e-lixeira-kt
```

## O espaço em branco

```kotlin Main.kt
class Caixa<T>(private val item: T) {
    fun abrir(): T = item
}

fun <T> ultimo(lista: List<T>): T = lista[lista.size - 1]

fun main() {
    val texto: String = Caixa("bolinha").abrir()
    val numero: Int = Caixa(7).abrir()
    println("$texto e $numero")
    println(ultimo(listOf("Rex", "Bia")))
}
```

```text
bolinha e 7
Bia
```

`<T>` é o branco. Em `Caixa("bolinha")` ele virou `String`, e `abrir()` devolve `String`, sem conversão nenhuma. Sem generics, você escreveria uma caixa para cada tipo, ou usaria `Any` e perderia a conferência.

`T` é costume, de *type*. Em mapas aparecem `K` (chave) e `V` (valor).

## Exigir o mínimo

Para achar o maior, os itens precisam **se comparar**:

```kotlin Main.kt
fun <T : Comparable<T>> maior(a: T, b: T): T = if (a > b) a else b

fun main() {
    println(maior(30, 45))
    println(maior("Bia", "Rex"))
}
```

```text
45
Rex
```

`T : Comparable<T>` é um **limite**: aceita qualquer tipo, desde que saiba se comparar. Sem ele, o `>` não compilaria.

Um detalhe: `T` sozinho aceita também tipos com `?`. Para proibir nulos, escreva `<T : Any>`.

## A troca proibida

Todo cão é um animal. Uma lista mutável de cães é uma lista mutável de animais?

```kotlin Main.kt
open class Animal
class Cao : Animal()
class Gato : Animal()

fun internar(animais: MutableList<Animal>) {
    animais.add(Gato())
}

fun main() {
    val caes: MutableList<Cao> = mutableListOf(Cao())
    internar(caes)
}
```

```text
Main.kt:11:14: error: argument type mismatch: actual type is 'MutableList<Cao>', but 'MutableList<Animal>' was expected.
    internar(caes)
             ^^^^
```

Ainda bem. Se passasse, haveria um gato na lista de cães, e o programa cairia mais tarde, num lugar que não tem culpa.

## `out`: só sai

Já com `List`, que é **só de leitura**, funciona:

```kotlin Main.kt
open class Animal(val nome: String)
class Cao(nome: String) : Animal(nome)

fun chamada(animais: List<Animal>) = animais.joinToString { it.nome }

fun main() {
    val caes: List<Cao> = listOf(Cao("Rex"), Cao("Bia"))
    println(chamada(caes))
}
```

```text
Rex, Bia
```

Ninguém consegue **pôr** um gato numa `List`. Dela só **sai** coisa, e todo cão que sair é um animal. Na biblioteca, ela está declarada como `interface List<out E>`.

## `in`: só entra

```kotlin Main.kt
open class Animal(val nome: String)
class Cao(nome: String) : Animal(nome)

interface Veterinario<in T> {
    fun atender(paciente: T)
}

class ClinicoGeral : Veterinario<Animal> {
    override fun atender(paciente: Animal) = println("${paciente.nome} atendido")
}

fun main() {
    val medicoDeCaes: Veterinario<Cao> = ClinicoGeral()
    medicoDeCaes.atender(Cao("Rex"))
}
```

```text
Rex atendido
```

Quem atende **qualquer animal** serve como médico de cães. A troca é no sentido contrário.

| Marca | O tipo aparece | Troca aceita | Exemplo |
| --- | --- | --- | --- |
| `out T` | Só no que a função **devolve** | `Caixa<Cao>` no lugar de `Caixa<Animal>` | `List`, `Flow` |
| `in T` | Só no que a função **recebe** | `Médico<Animal>` no lugar de `Médico<Cao>` | `Comparable`, `Comparator` |
| Nada | Nos dois | Nenhuma | `MutableList` |

Para lembrar: **`out` produz, `in` consome**.

## Não sei qual é

`List<*>` é “uma lista de alguma coisa”. Você pode contar os itens e lê-los como `Any?`. Não pode pôr nada, porque ninguém sabe o que cabe.

> [!atencao] Na hora de rodar, o T sumiu
>
> A JVM **apaga** o tipo dos genéricos: durante o uso, `List<String>` e `List<Int>` são só `List`. Por isso `x is List<String>` não compila, e uma conversão forçada como `x as List<String>` passa com um aviso e explode depois. O Kotlin tem uma saída para funções, com [reified](/conceitos/inline-e-reified-em-kotlin).
