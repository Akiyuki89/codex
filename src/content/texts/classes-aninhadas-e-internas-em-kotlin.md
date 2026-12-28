> [!definicao]
>
> Uma **classe aninhada** é declarada dentro de outra só por **organização**: ela não conhece o objeto de fora. Com a palavra **`inner`** (interna), ela passa a **pertencer** a um objeto de fora e enxerga os dados dele.

> [!analogia] A casinha no quintal e o quarto da casa
>
> A **casinha do cachorro** fica no seu quintal, com o seu endereço. Mas é uma construção à parte: de dentro dela, ninguém abre a sua geladeira. Já o **quarto** faz parte da casa. De lá se ouve a sala e se usa a água. E não dá para demolir a casa e deixar o quarto de pé.

```animacao
casinha-e-quarto-kt
```

## A casinha: só mora ali

```kotlin Pedido.kt
class Pedido(val itens: List<Item>) {
    class Item(val nome: String, val centavos: Int)

    fun total(): Int = itens.sumOf { it.centavos }
}

fun main() {
    val pedido = Pedido(
        listOf(Pedido.Item("Passeio", 25_00), Pedido.Item("Banho", 40_00)),
    )
    println(pedido.total())
}
```

```text
6500
```

O nome completo é `Pedido.Item`. Ele diz de que assunto se trata, e outro `Item` do projeto não se confunde com este.

Para criar um `Item`, não foi preciso ter um `Pedido`. E `Item` não enxerga `itens`:

```kotlin Pedido.kt
class Pedido(val itens: List<Item>) {
    class Item(val nome: String) {
        fun posicao(): Int = itens.indexOf(this)
    }
}
```

```text
Pedido.kt:3:30: error: outer class 'class Pedido : Any' of non-inner class cannot be used as receiver.
        fun posicao(): Int = itens.indexOf(this)
                             ^^^^^
```

## O quarto: faz parte

```kotlin Canil.kt
class Canil(val nome: String) {
    private val hospedes = mutableListOf<String>()

    inner class Baia(val numero: Int) {
        fun receber(cao: String) {
            hospedes.add(cao)
            println("$cao na baia $numero do ${this@Canil.nome}")
        }
    }

    fun lotacao() = hospedes.size
}

fun main() {
    val canil = Canil("Pata Feliz")
    val baia = canil.Baia(3)
    baia.receber("Rex")
    println(canil.lotacao())
}
```

```text
Rex na baia 3 do Pata Feliz
1
```

- A baia nasce **de um canil**: `canil.Baia(3)`. Sem canil, não há baia.
- Ela mexe em `hospedes`, que é privado do canil.
- **`this@Canil`** é o objeto de fora. O `this` sozinho seria a baia.

## Lado a lado

| | Aninhada | `inner` |
| --- | --- | --- |
| Enxerga os dados de fora | Não | Sim |
| Precisa de um objeto de fora | Não | Sim |
| Segura o objeto de fora na memória | Não | **Sim** |
| Em Java equivale a | `static class` | `class` sem nada |

A última linha engana quem vem do Java. Lá, a classe de dentro é ligada por padrão, e muita gente esquece o `static`. O Kotlin inverteu: a ligação só existe se você **pedir**.

## A ligação que segura a casa

Essa corda entre as duas tem consequência. Enquanto alguém guardar a **baia**, o **canil** inteiro não pode ser apagado da memória, porque a baia aponta para ele.

No Android, isso é caso clássico. Uma classe `inner` dentro de uma tela é entregue a um serviço de localização. A pessoa fecha a tela. O serviço ainda guarda o ouvinte, o ouvinte guarda a tela, e a tela guarda todas as imagens. A memória nunca volta. Isso se chama [vazamento](/conceitos/vazamentos-com-leakcanary-em-kotlin).

> [!sim] Prefira aninhada
>
> E passe pelo construtor só o que ela precisa: `class Baia(val numero: Int, val hospedes: MutableList<String>)`. A dependência fica à mostra, e a casa pode ser demolida.

> [!nao] Evite inner em tela
>
> Dentro de Activity, Fragment ou qualquer coisa que o sistema destrói e recria, `inner` é pedir para esquecer algo na memória.

> [!atencao] Lambda e objeto anônimo também seguram
>
> Um `object : Ouvinte { }` ou uma lambda que usa algo da tela tem a **mesma** corda, sem a palavra `inner` para avisar. Se ela não usa nada de fora, não segura nada. Ao procurar um vazamento, olhe o que cada bloco `{ }` entregue a alguém está usando.
