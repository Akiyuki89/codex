> [!definicao]
>
> Uma **coleção** guarda vários valores juntos. **`List`** é uma fila com ordem. **`Set`** é um conjunto sem repetidos. **`Map`** liga cada **chave** a um **valor**, como um dicionário liga a palavra ao significado.

> [!analogia] A fila, o álbum e o guarda-volumes
>
> Na **fila** do banco há primeiro, segundo e terceiro, e a mesma pessoa pode voltar ao fim: `List`. No **álbum** de figurinhas, cada uma entra uma vez, e a repetida não tem lugar: `Set`. No **guarda-volumes**, você mostra a senha 42 e recebe a sua mala, sem ninguém abrir as outras: `Map`.

```animacao
fila-album-e-guarda-volumes-kt
```

## List: a ordem importa

```kotlin Main.kt
fun main() {
    val fila = listOf("Rex", "Bia", "Rex")

    println(fila[0])
    println(fila.last())
    println(fila.size)
    println("Bia" in fila)
    println(fila.getOrNull(9))
}
```

```text
Rex
Rex
3
true
null
```

A contagem começa em zero. `fila[9]` derrubaria o programa. `getOrNull` devolve `null`.

## Set: sem repetidos

```kotlin Main.kt
fun main() {
    val vacinas = setOf("raiva", "gripe", "raiva")
    println(vacinas)

    val doRex = setOf("raiva", "gripe")
    val exigidas = setOf("raiva", "v10")
    println(exigidas - doRex)
    println(exigidas intersect doRex)
}
```

```text
[raiva, gripe]
[v10]
[raiva]
```

A segunda conta responde a uma pergunta de verdade: “**quais vacinas faltam** para o Rex?”. Para juntar dois conjuntos, use `union` ou `+`.

## Map: chave e valor

```kotlin Main.kt
fun main() {
    val telefones = mapOf("Ana" to "9999-1111", "Beto" to "9888-2222")

    println(telefones["Ana"])
    println(telefones["Caio"])
    println(telefones["Caio"] ?: "sem telefone")

    for ((tutor, numero) in telefones) println("$tutor: $numero")
}
```

```text
9999-1111
null
sem telefone
Ana: 9999-1111
Beto: 9888-2222
```

Pedir uma chave que não existe devolve `null`. Por isso o tipo de `telefones["Ana"]` é `String?`, e o [Elvis](/conceitos/chamada-segura-e-operador-elvis-em-kotlin) aparece tanto junto de mapas.

Uma receita muito usada, com um mapa que muda, é contar:

```kotlin Main.kt
fun main() {
    val passeios = listOf("Rex", "Bia", "Rex", "Rex")
    val contagem = mutableMapOf<String, Int>()

    for (cao in passeios) {
        contagem[cao] = (contagem[cao] ?: 0) + 1
    }
    println(contagem)
}
```

```text
{Rex=3, Bia=1}
```

Para esse caso há também uma função pronta, em [agrupar, ordenar e juntar](/conceitos/agrupar-ordenar-e-juntar-em-kotlin).

## Escolha pela pergunta

| O que você mais pergunta | Use |
| --- | --- |
| “Qual é o terceiro?”, “mostre em ordem” | `List` |
| “Este já está aqui?” | `Set` |
| “Qual é o valor **de** fulano?” | `Map` |
| “Quem é o próximo da fila?” | [ArrayDeque](/conceitos/arraydeque-filas-e-pilhas-em-kotlin) |

## A diferença que o tamanho mostra

`"Bia" in lista` olha **um por um** até achar. `"Bia" in conjunto` calcula em que gaveta ela estaria e vai direto, graças ao [hashCode](/conceitos/igualdade-hashcode-e-copia-em-kotlin).

Com dez itens, tanto faz. Com dez mil, e a pergunta feita **dentro de um laço**, são até cem milhões de comparações contra dez mil. É um dos consertos mais baratos que existem: trocar `lista` por `lista.toSet()` antes do laço.

## E a ordem no Set e no Map?

`setOf` e `mapOf` mantêm a ordem em que você inseriu. `hashSetOf` e `hashMapOf` não prometem ordem nenhuma e gastam um pouco menos. `sortedMapOf` mantém as chaves **ordenadas** o tempo todo.

> [!atencao] A chave precisa ficar quieta
>
> Um objeto que muda depois de virar chave some dentro do mapa, porque a gaveta foi escolhida com o valor antigo. Use como chave texto, número, enum ou uma data class só com `val`. O exemplo completo está em [igualdade e hashCode](/conceitos/igualdade-hashcode-e-copia-em-kotlin).
