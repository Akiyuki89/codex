> [!definicao]
>
> Uma **coleção persistente** nunca muda. Quando você “acrescenta” algo, recebe **outra** coleção, e a antiga continua intacta. O truque é que as duas **dividem** quase tudo por dentro, e a cópia sai barata.

> [!analogia] As folhas de papel vegetal
>
> O desenhista fez a planta da casa. Para testar uma varanda, ele não redesenha tudo: põe uma folha **transparente** por cima e desenha só a varanda. Agora existem duas versões, com e sem. A de baixo está intacta, e o que elas têm em comum foi desenhado **uma vez**.

```animacao
papel-vegetal-kt
```

## Pôr no projeto

```kotlin build.gradle.kts
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-collections-immutable:0.5.2")
}
```

## Versões que convivem

```kotlin Main.kt
import kotlinx.collections.immutable.persistentListOf

fun main() {
    val manha = persistentListOf("Rex", "Bia")
    val tarde = manha.adding("Thor")
    val noite = tarde.removing("Rex")

    println(manha)
    println(tarde)
    println(noite)
}
```

```text
[Rex, Bia]
[Rex, Bia, Thor]
[Bia, Thor]
```

Nenhuma atrapalhou a outra. Três momentos do dia, três valores, e todos continuam válidos.

O nome `adding` é novo. Até a versão 0.4 era `add`, e dava para esquecer que ele **devolve** uma lista em vez de mudar a que você tem. Os nomes antigos ainda existem, marcados como obsoletos.

## Diferença para o `+` de sempre

`listaComum + "Thor"` também cria uma lista nova. A diferença está no trabalho:

| | `List` com `+` | `PersistentList` com `adding` |
| --- | --- | --- |
| Copia | Todos os itens | Só um pedaço pequeno |
| Com 10 itens | Ótimo | Ótimo |
| Com 50 mil, a cada mudança | Copia 50 mil | Copia algumas dezenas |
| Ler pela posição | Mais rápido | Um pouco mais lento |

Por dentro, os itens ficam numa **árvore** de blocos de 32. Trocar um item refaz o bloco dele e o caminho até o topo. Os outros blocos são reaproveitados pelas duas versões.

## A promessa no tipo

`List` diz “por aqui não se muda”. **`ImmutableList`** diz “**ninguém** muda, nunca”. Uma função que pede `ImmutableList` pode guardar o que recebeu sem fazer cópia:

```kotlin Main.kt
import kotlinx.collections.immutable.ImmutableList
import kotlinx.collections.immutable.toImmutableList

data class EstadoDaAgenda(val caes: ImmutableList<String>)

fun main() {
    val doBanco = mutableListOf("Rex", "Bia")
    val estado = EstadoDaAgenda(doBanco.toImmutableList())

    doBanco.add("Thor")
    println(estado)
}
```

```text
EstadoDaAgenda(caes=[Rex, Bia])
```

- `ImmutableList`: só a promessa. Boa para **tipos de campos e parâmetros**.
- `PersistentList`: a promessa **e** as funções que geram versões novas.

## Muitas mudanças de uma vez

Acrescentar mil itens, um a um, gera mil versões que ninguém usará. O `mutate` abre uma versão mutável, você trabalha, e ele fecha:

```kotlin Main.kt
import kotlinx.collections.immutable.mutate
import kotlinx.collections.immutable.persistentListOf

fun main() {
    val vazia = persistentListOf<Int>()
    val cheia = vazia.mutate { lista ->
        for (minuto in 0..60 step 15) lista.add(minuto)
    }
    println(cheia)
}
```

```text
[0, 15, 30, 45, 60]
```

## Quando vale a pena

> [!sim] Use em
>
> Estado de tela no [Compose](/conceitos/tipos-estaveis-em-kotlin), que passa a pular redesenhos com mais segurança. Histórico de desfazer. Dados lidos por várias tarefas ao mesmo tempo, sem trava nenhuma.

> [!nao] Não precisa em
>
> Uma lista montada e lida uma vez. Contas pesadas com muitos números. Aplicativo pequeno, em que `List` e `toList()` já resolvem. É uma biblioteca a mais para carregar.

> [!atencao] Imutável por fora, e o recheio?
>
> A lista não muda. Se ela guarda objetos com `var`, **eles** mudam, e a promessa vai por água abaixo. Lista imutável pede itens imutáveis: [data class](/conceitos/data-class-em-kotlin) só com `val`, até o fundo.
