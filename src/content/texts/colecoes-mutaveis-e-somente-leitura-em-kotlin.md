> [!definicao]
>
> Cada coleção tem duas versões. **`List`**, `Set` e `Map` só deixam **ler**. **`MutableList`**, `MutableSet` e `MutableMap` deixam **mudar**: acrescentar, tirar e trocar.

> [!analogia] A vitrine de vidro
>
> Na rua, você vê os bolos **através do vidro**. Olha, conta, escolhe. Pôr a mão, não dá. Mas do lado de dentro o padeiro entra pela porta dos fundos e troca um bolo. **Você não pode mudar. Outra pessoa pode.** `List` é olhar pelo vidro. Se você quer garantir que nada muda, tire uma **foto** da vitrine.

```animacao
vitrine-de-vidro-kt
```

## As duas versões

```kotlin Main.kt
fun main() {
    val agenda = mutableListOf("Rex", "Bia")
    agenda.add("Thor")
    agenda.remove("Bia")
    agenda[0] = "Rex II"
    println(agenda)
}
```

```text
[Rex II, Thor]
```

Com `listOf`, essas funções **não existem**:

```kotlin Main.kt
fun main() {
    val agenda = listOf("Rex", "Bia")
    agenda.add("Thor")
}
```

```text
Main.kt:3:12: error: unresolved reference 'add' on receiver of type 'List<String>'.
    agenda.add("Thor")
           ^^^
```

Para “acrescentar” a uma lista só de leitura, crie **outra** com o sinal `+`:

```kotlin Main.kt
fun main() {
    val hoje = listOf("Rex", "Bia")
    val amanha = hoje + "Thor" - "Bia"
    println(hoje)
    println(amanha)
}
```

```text
[Rex, Bia]
[Rex, Thor]
```

## A pegadinha

Somente leitura quer dizer “**por aqui** não se muda”. Não quer dizer “nunca muda”:

```kotlin Main.kt
fun main() {
    val padeiro = mutableListOf("Rex", "Bia")
    val vitrine: List<String> = padeiro
    val foto = padeiro.toList()

    padeiro.add("Thor")

    println(vitrine)
    println(foto)
}
```

```text
[Rex, Bia, Thor]
[Rex, Bia]
```

`vitrine` e `padeiro` são **a mesma lista**, vista por portas diferentes. A `foto` é uma cópia, e ficou como estava.

Isso aparece em aplicativos assim: a tela recebe uma `List`, desenha três cães, e enquanto isso outra parte acrescenta um quarto. A tela mostra um número e o contador mostra outro. Ou pior, o laço cai com `ConcurrentModificationException`.

## A regra de casa

| Lugar | Tipo |
| --- | --- |
| Parâmetro de função | `List` |
| Retorno de função | `List`, com `toList()` se a original continua mudando |
| Propriedade pública | `List` |
| Dentro de uma função, enquanto monta | `MutableList` à vontade |
| Estado de uma tela | `List` nova a cada mudança |

A classe guarda a mutável **para si** e mostra a de leitura. O jeito curto de escrever isso está em [propriedades](/conceitos/propriedades-get-e-set-em-kotlin).

Para montar uma lista em várias etapas e já entregar fechada, existe `buildList`:

```kotlin Main.kt
fun passosDoPasseio(chuva: Boolean): List<String> = buildList {
    add("pegar a guia")
    if (chuva) add("vestir a capa")
    add("sair")
}

fun main() {
    println(passosDoPasseio(chuva = true))
}
```

```text
[pegar a guia, vestir a capa, sair]
```

Dentro das chaves ela é mutável. Fora, já é só de leitura.

## Não force a porta

> [!nao] Converter na marra
>
> `(lista as MutableList).add("x")` às vezes funciona, às vezes lança `UnsupportedOperationException`, conforme a lista por trás. Se a função recebeu uma `List`, quem a chamou não espera que ela mude. Precisa mudar? Faça `toMutableList()`, que é uma cópia sua.

## Custo da cópia

`toList()` copia as **referências**, e não os cães. Para cem itens, é instantâneo. Para dezenas de milhares, a cada letra digitada numa busca, pesa. Nesse caso, há coleções feitas para gerar versões novas sem copiar tudo: as [persistentes](/conceitos/colecoes-persistentes-em-kotlin).

> [!atencao] O Compose repara na diferença
>
> Para o Jetpack Compose, `List` é um tipo **instável**: como pode mudar pelas costas, ele não confia na comparação para pular o redesenho em todos os casos. Listas grandes de tela costumam usar `ImmutableList`, que promete no tipo. Os detalhes estão em [tipos estáveis](/conceitos/tipos-estaveis-em-kotlin).
