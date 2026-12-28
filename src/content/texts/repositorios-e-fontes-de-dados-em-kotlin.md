> [!definicao]
>
> Um **repositório** é a porta de entrada para um tipo de dado: tudo sobre cães passa por ele. Atrás da porta ficam as **fontes de dados** (*data sources*), cada uma sabendo mexer com **um** lugar: o banco, o servidor, um arquivo. O repositório decide qual usar e as mantém de acordo.

> [!analogia] A bibliotecária que sabe onde buscar
>
> Você pede um livro no balcão. Ela sabe se está na estante, no depósito ou numa biblioteca vizinha, e **resolve**. Você não anda pelo depósito, nem liga para a outra cidade. Se amanhã o acervo mudar de prédio, o seu pedido é o mesmo: título, por favor. E há **uma** ficha que vale: se o computador e o papel discordam, todos sabem qual dos dois manda.

```animacao
bibliotecaria-kt
```

## Duas fontes, cada uma no seu canto

```kotlin Fontes.kt
import kotlinx.coroutines.flow.Flow

data class Cao(val id: Int, val nome: String)

/** O que o domínio pede. */
interface Caes {
    fun todos(): Flow<List<Cao>>
    suspend fun atualizar()
}

/** Só fala com o servidor. */
interface CaesRemotos {
    suspend fun buscar(): List<Cao>
}

/** Só fala com o banco. */
interface CaesLocais {
    fun observar(): Flow<List<Cao>>
    suspend fun trocarTudo(caes: List<Cao>)
}
```

A regra das fontes: **um lugar cada**, e nenhuma decisão. Quem pensa é o repositório.

## A fonte da verdade

Se a tela recebe às vezes do servidor e às vezes do banco, as duas versões vão discordar. Escolha uma: aqui, o **banco**. A rede só o alimenta.

```kotlin CaesComCache.kt
import kotlinx.coroutines.flow.Flow

class CaesComCache(
    private val remotos: CaesRemotos,
    private val locais: CaesLocais,
) : Caes {
    override fun todos(): Flow<List<Cao>> = locais.observar()

    override suspend fun atualizar() {
        locais.trocarTudo(remotos.buscar())
    }
}
```

**O caminho do dado**

```fluxo
A tela observa o banco
Alguém pede para atualizar
O repositório busca no servidor
E grava no banco
O banco avisa a tela
```

A resposta do servidor **nunca** vai direto para a tela. Parece uma volta a mais, e resolve três coisas de uma vez: funciona sem internet, todas as telas mudam juntas, e o dado sobrevive a fechar o aplicativo.

```kotlin Usa.kt
import java.io.IOException
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class BancoDeMentira : CaesLocais {
    private val linhas = MutableStateFlow(emptyList<Cao>())
    override fun observar() = linhas
    override suspend fun trocarTudo(caes: List<Cao>) { linhas.value = caes }
}

fun main() = runBlocking {
    var internet = true
    val caes = CaesComCache(
        remotos = object : CaesRemotos {
            override suspend fun buscar() =
                if (internet) listOf(Cao(1, "Rex"), Cao(2, "Bia")) else throw IOException("sem rede")
        },
        locais = BancoDeMentira(),
    )

    val tela = launch { caes.todos().collect { println("tela: ${it.map(Cao::nome)}") } }
    yield()

    caes.atualizar()
    yield()

    internet = false
    runCatching { caes.atualizar() }.onFailure { println("não atualizou: ${it.message}") }
    println("na tela continua: ${caes.todos().first().map(Cao::nome)}")
    tela.cancel()
}
```

```text
tela: []
tela: [Rex, Bia]
não atualizou: sem rede
na tela continua: [Rex, Bia]
```

A internet caiu, e os cães ficaram.

## O que mais mora no repositório

- **Decidir se está velho.** “Atualize só se faz mais de dez minutos.”
- **Juntar fontes.** A foto vem de um lugar, e o nome, de outro.
- **Traduzir.** O JSON e a tabela viram a classe do domínio. Veja [mapear dados](/conceitos/mapear-dados-entre-camadas-em-kotlin).
- **Traduzir erros.** `HTTP 409` vira “horário ocupado”. Veja [erros de ponta a ponta](/conceitos/erros-de-ponta-a-ponta-em-kotlin).

E o que **não** mora: formatar para a tela, e regra de negócio que não seja sobre obter o dado.

## Quantos repositórios?

| Divisão | Resultado |
| --- | --- |
| Um por **tela** | Duas telas de cães, dois caches que discordam |
| Um por **tabela** | A regra que junta tabelas não tem onde morar |
| Um por **assunto** | `Caes`, `Passeios`, `Conta`. É esse |

> [!nao] Devolver Response do Retrofit ou Cursor do banco
>
> O tipo da biblioteca vaza pela porta, e o aplicativo inteiro passa a depender dela. Devolva **os seus** tipos. O teste é rápido: a interface do repositório tem algum `import` de biblioteca de dados?

> [!atencao] Trabalhar na linha certa é tarefa dele
>
> Quem chama um repositório não deveria pensar em [dispatcher](/conceitos/dispatchers-em-kotlin). Room, DataStore e Retrofit já saem da linha principal sozinhos. Se a sua fonte lê um arquivo à mão, ponha o `withContext(Dispatchers.IO)` **dentro** dela. A regra se chama *main-safe*: qualquer função suspend pode ser chamada da tela.
