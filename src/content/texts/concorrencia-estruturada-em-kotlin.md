> [!definicao]
>
> **Concorrência estruturada** (*structured concurrency*) é uma regra: toda coroutine nasce **dentro de outra**, que responde por ela. A de fora espera as de dentro, cancela junto e recebe os erros. Quando uma função termina, **nada** que ela começou continua rodando escondido.

> [!analogia] O líder que conta o grupo
>
> No passeio da escola, o professor sai com trinta alunos e **não volta sem contar os trinta**. Se o passeio é cancelado, todos voltam. Se um se machuca, os outros param, e o professor avisa a escola. Ninguém fica esquecido no museu. O problema seria um aluno que entrou no ônibus sem estar na lista.

```animacao
lider-conta-o-grupo-kt
```

## O pai espera

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun prepararPasseio() = coroutineScope<Unit> {
    launch { delay(200); println("água na garrafa") }
    launch { delay(100); println("guia no bolso") }
    println("preparando")
}

fun main() = runBlocking {
    prepararPasseio()
    println("tudo pronto, vamos")
}
```

```text
preparando
guia no bolso
água na garrafa
tudo pronto, vamos
```

Não há `join` em lugar nenhum. **`coroutineScope`** abre um grupo, e a função só devolve quando **todas** as filhas acabam. Quem chama `prepararPasseio()` pode confiar: voltou, acabou.

## Um falha, todos param

```kotlin Main.kt
import java.io.IOException
import kotlinx.coroutines.*

suspend fun buscarCao(): String {
    delay(100)
    throw IOException("sem internet")
}

suspend fun buscarFotos(): List<String> {
    try {
        delay(5_000)
        return listOf("rex.jpg")
    } finally {
        println("busca de fotos interrompida")
    }
}

suspend fun montarFicha(): String = coroutineScope {
    val cao = async { buscarCao() }
    val fotos = async { buscarFotos() }
    "${cao.await()} com ${fotos.await().size} fotos"
}

fun main() = runBlocking {
    try {
        println(montarFicha())
    } catch (e: IOException) {
        println("ficha não carregou: ${e.message}")
    }
}
```

```text
busca de fotos interrompida
ficha não carregou: sem internet
```

Sem o cão, as fotos não servem para nada. A busca delas foi cancelada **na hora**, em vez de gastar cinco segundos de internet. E o erro saiu por um lugar só: o `try` comum em volta da função.

## As três garantias

| Garantia | Sem ela |
| --- | --- |
| O pai espera as filhas | A função volta, e algo ainda está mexendo nos dados |
| O cancelamento desce | A tela fecha, e a busca continua gastando bateria |
| O erro sobe | A falha some, e ninguém fica sabendo |

## A árvore

```text
viewModelScope
├── carregar a agenda
│   ├── buscar os cães
│   └── buscar os passeios
└── acompanhar a posição do Rex
```

Fechou a tela? O `viewModelScope` é cancelado, e a árvore inteira cai. Você não precisa guardar cada `Job` numa lista para cancelar depois.

## Como se quebra a regra

> [!nao] Escopo criado dentro da função
>
> `suspend fun salvar() { CoroutineScope(Dispatchers.IO).launch { ... } }` começa um trabalho **sem pai** e volta na mesma hora. Quem chamou acha que salvou. Se der erro, ninguém ouve. Troque por `coroutineScope { launch { ... } }`, ou só chame a função.

> [!nao] GlobalScope e launch(Job())
>
> São o mesmo problema com outra roupa: um aluno fora da lista.

Um bom sinal: função `suspend` **termina o que começou**. Se a sua precisa deixar algo rodando, ela deve receber um escopo como parâmetro ou ser uma função de extensão de `CoroutineScope`. Assim quem lê a chamada sabe.

## E se uma falha não deve derrubar as outras?

Às vezes as filhas são independentes: três cartões na tela, cada um com a sua busca. Se um falha, os outros dois devem aparecer. Para isso existe o [supervisorScope](/conceitos/supervisorscope-em-kotlin).

> [!atencao] A ideia vale fora do Kotlin
>
> O `if` e o `for` têm começo e fim claros, e ninguém sente falta do tempo em que o código pulava para qualquer lugar. A concorrência estruturada faz o mesmo com tarefas simultâneas: elas começam e terminam **dentro de um bloco**. O Swift adotou a mesma regra.
