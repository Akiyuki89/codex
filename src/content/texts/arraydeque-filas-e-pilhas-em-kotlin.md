> [!definicao]
>
> Uma **fila** entrega **o primeiro** que entrou. Uma **pilha** entrega **o último**. Em Kotlin, **`ArrayDeque`** faz os dois: aceita pôr e tirar **nas duas pontas**, depressa.

> [!analogia] A pia e o ponto de ônibus
>
> Na pia, os pratos sujos fazem uma **pilha**: você lava o de cima, que foi o último a chegar. No ponto de ônibus há uma **fila**: sobe primeiro quem chegou primeiro. Trocar as regras seria um caos nos dois lugares: ninguém tira o prato de baixo, e ninguém aceita que o último suba antes.

```animacao
pratos-e-ponto-de-onibus-kt
```

## Fila: primeiro a chegar, primeiro a sair

```kotlin Main.kt
fun main() {
    val espera = ArrayDeque<String>()
    espera.addLast("Rex")
    espera.addLast("Bia")
    espera.addLast("Thor")

    println(espera.first())
    println(espera.removeFirst())
    println(espera.removeFirst())
    println(espera)
}
```

```text
Rex
Rex
Bia
[Thor]
```

`first()` **olha**. `removeFirst()` **tira e entrega**.

## Pilha: o último sai primeiro

O caso mais conhecido é o botão **desfazer**:

```kotlin Main.kt
class EditorDeNome(private var texto: String) {
    private val anteriores = ArrayDeque<String>()

    fun mudar(novo: String) {
        anteriores.addLast(texto)
        texto = novo
    }

    fun desfazer() {
        texto = anteriores.removeLastOrNull() ?: return
    }

    override fun toString() = texto
}

fun main() {
    val editor = EditorDeNome("Rex")
    editor.mudar("Rex da Silva")
    editor.mudar("Rx")
    editor.desfazer()
    println(editor)
    editor.desfazer()
    editor.desfazer()
    println(editor)
}
```

```text
Rex da Silva
Rex
```

O terceiro `desfazer` não tinha o que desfazer, e nada quebrou: `removeLastOrNull` devolve `null` numa pilha vazia. `removeLast()` lançaria `NoSuchElementException`.

As telas de um aplicativo também são uma pilha: o botão **voltar** tira a de cima.

## Por que não uma lista

`MutableList` também tem `removeAt(0)`. O resultado é igual, e o trabalho não. Numa lista comum, tirar o primeiro obriga **todos os outros** a dar um passo para a frente. Numa fila de cinquenta mil, são cinquenta mil passos por atendimento.

O `ArrayDeque` guarda os itens num **anel**: em vez de empurrar todo mundo, ele só anda com a marca de “aqui começa”.

| Operação | `ArrayList` | `ArrayDeque` |
| --- | --- | --- |
| Pôr ou tirar no fim | Rápido | Rápido |
| Pôr ou tirar no começo | Empurra todos | Rápido |
| Ler pela posição | Rápido | Rápido |
| Pôr no meio | Empurra parte | Empurra parte |

## Percorrer sem recursão

Uma pilha sua substitui a [recursão](/conceitos/recursao-e-tailrec-em-kotlin) quando a profundidade é grande:

```kotlin Main.kt
data class Trecho(val nome: String, val partes: List<Trecho> = emptyList())

fun nomes(raiz: Trecho): List<String> {
    val saida = mutableListOf<String>()
    val pendentes = ArrayDeque(listOf(raiz))
    while (pendentes.isNotEmpty()) {
        val atual = pendentes.removeLast()
        saida += atual.nome
        pendentes += atual.partes.asReversed()
    }
    return saida
}

fun main() {
    val rota = Trecho("Volta", listOf(Trecho("Praça"), Trecho("Parque", listOf(Trecho("Lago")))))
    println(nomes(rota))
}
```

```text
[Volta, Praça, Parque, Lago]
```

Troque `removeLast` por `removeFirst` e a visita passa a ser **por níveis**: primeiro os de perto, depois os de longe. A escolha entre pilha e fila decide a ordem da busca.

> [!nao] Não é para várias tarefas ao mesmo tempo
>
> O `ArrayDeque` não tem trava. Se uma [coroutine](/conceitos/o-que-sao-coroutines-em-kotlin) põe e outra tira em threads diferentes, itens podem sumir. Para isso existem os [channels](/conceitos/channels-em-kotlin), que são filas feitas para isso, e ainda sabem **esperar**.

> [!atencao] Há dois com o mesmo nome
>
> O do Kotlin é `kotlin.collections.ArrayDeque`, e não precisa de `import`. O do Java é `java.util.ArrayDeque`: não aceita `null` e não dá acesso por posição. Se o autocompletar trouxer um `import java.util.ArrayDeque`, apague a linha, a não ser que você queira mesmo aquele.
