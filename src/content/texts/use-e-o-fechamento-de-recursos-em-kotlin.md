> [!definicao]
>
> Um **recurso** é algo que o sistema empresta em quantidade limitada: um arquivo aberto, uma conexão, um cursor do banco. Ele precisa ser **devolvido**. **`use`** executa um bloco e fecha o recurso no fim, **mesmo que dê erro no meio**.

> [!analogia] A torneira que fecha sozinha
>
> No banheiro do aeroporto, você aperta a torneira, lava as mãos e vai embora. **Ela se fecha**. Pode ter saído correndo para não perder o voo: ela se fecha do mesmo jeito. Em casa, a torneira comum depende de você lembrar. E um dia, com pressa, alguém esquece.

```animacao
torneira-automatica-kt
```

## Ver o fechamento acontecer

```kotlin Torneira.kt
class Torneira(private val nome: String) : AutoCloseable {
    init { println("abriu $nome") }
    fun lavar(item: String) = println("lavando $item na $nome")
    override fun close() = println("fechou $nome")
}
```

```kotlin Main.kt
fun main() {
    Torneira("pia").use { it.lavar("a tigela") }

    Torneira("banheira").use {
        error("o cão fugiu molhado")
    }
}
```

```text
abriu pia
lavando a tigela na pia
fechou pia
abriu banheira
fechou banheira
Exception in thread "main" java.lang.IllegalStateException: o cão fugiu molhado
...
```

Olhe a ordem na segunda: abriu, deu erro, **fechou**, e só depois a exceção subiu.

**`AutoCloseable`** é a interface de tudo que tem um `close()`. Arquivos, conexões e leitores já a implementam.

## O que o use faz por você

Sem ele, você escreveria isto a cada vez:

```kotlin Main.kt
fun main() {
    val torneira = Torneira("pia")
    try {
        torneira.lavar("a tigela")
    } finally {
        torneira.close()
    }
}
```

```text
abriu pia
lavando a tigela na pia
fechou pia
```

O `use` ainda cuida de um caso que essa versão erra. Se o bloco falha **e** o `close` também falha, a versão manual perde a primeira exceção. O `use` mantém a primeira e anexa a segunda a ela, como **suprimida** (*suppressed*).

## Mais de um recurso

```kotlin Main.kt
fun main() {
    Torneira("água quente").use { quente ->
        Torneira("água fria").use { fria ->
            quente.lavar("o Rex")
            fria.lavar("o Rex")
        }
    }
}
```

```text
abriu água quente
abriu água fria
lavando o Rex na água quente
lavando o Rex na água fria
fechou água fria
fechou água quente
```

A última a abrir é a primeira a fechar. É o certo: quem depende do outro sai antes.

## Com arquivos

```kotlin Main.kt
import java.nio.file.Files
import kotlin.io.path.bufferedReader
import kotlin.io.path.deleteExisting
import kotlin.io.path.readText
import kotlin.io.path.writeText

fun main() {
    val arquivo = Files.createTempFile("rota", ".txt")
    arquivo.writeText("Praça\nParque\nLago")

    val primeira = arquivo.bufferedReader().use { leitor -> leitor.readLine() }
    println(primeira)
    println(arquivo.readText().length)

    arquivo.deleteExisting()
}
```

```text
Praça
17
```

`bufferedReader()` **entrega um recurso aberto**: precisa de `use`. Já `readText`, `writeText`, `readLines` e `useLines` abrem e fecham por dentro.

O `use` devolve o resultado do bloco, e por isso dá para guardá-lo em `primeira`.

> [!nao] Deixar o recurso escapar
>
> `val leitor = arquivo.bufferedReader().use { it }` devolve um leitor **já fechado**. A leitura seguinte lança `IOException: Stream closed`. O que sai do bloco deve ser o **dado**, e nunca o recurso.

## Por que tanto cuidado

Cada arquivo aberto ocupa uma vaga, e o sistema dá um número limitado delas a cada aplicativo. Um esquecimento numa função chamada mil vezes por dia não aparece no teste. Aparece semanas depois, como “*too many open files*”, em **outra** parte do código, que não tinha culpa.

> [!atencao] Nem tudo deve fechar ali
>
> Um cliente de internet ou o banco do aplicativo são caros de abrir, e vivem o tempo todo. Pôr `use` neles faria cada chamada abrir e fechar tudo. O `use` é para o que você abre **e termina** no mesmo lugar.
