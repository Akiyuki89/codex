> [!definicao]
>
> Um **dispatcher** (despachante) decide **em que thread** a coroutine trabalha. Há três que você vai usar sempre: **`Main`**, a da tela; **`IO`**, para trabalhos que ficam esperando; e **`Default`**, para contas pesadas.

> [!analogia] Os guichês do banco
>
> O banco separa as filas. No **guichê da frente** fica uma pessoa só, que atende depressa: se ela parar, o banco inteiro para. Nos **caixas do fundo** há muita gente, porque o trabalho é esperar o malote. E na **sala dos contadores** há poucos, um por mesa, fazendo conta sem parar. Mandar cada um ao guichê certo é o trabalho do despachante.

```animacao
guiches-do-banco-kt
```

## Os três

| Dispatcher | Threads | Use para | Exemplo |
| --- | --- | --- | --- |
| `Dispatchers.Main` | **Uma** | Tela, e só ela | Mostrar o resultado |
| `Dispatchers.IO` | Até 64, por padrão | Chamadas que **bloqueiam** esperando | Ler arquivo, biblioteca antiga de rede |
| `Dispatchers.Default` | Uma por núcleo do processador | **Contas** | Ordenar 50 mil itens, tratar imagem |

*IO* vem de *input/output*, entrada e saída de dados.

`Main` só existe onde há tela, como no Android. Num programa de terminal, usá-lo lança uma exceção.

## Trocar e voltar

```kotlin Main.kt
import kotlinx.coroutines.*

suspend fun maiorRota(rotas: List<Int>): Int = withContext(Dispatchers.Default) {
    println("calculando em ${Thread.currentThread().name.substringBefore("-worker")}")
    rotas.max()
}

fun main() = runBlocking {
    println("tela em ${Thread.currentThread().name}")
    val maior = maiorRota(List(50_000) { it % 977 })
    println("maior: $maior, de volta em ${Thread.currentThread().name}")
}
```

```text
tela em main
calculando em DefaultDispatcher
maior: 976, de volta em main
```

**`withContext`** muda para o dispatcher pedido, executa, **espera** e volta com o resultado. Não é paralelo: a linha de baixo só roda depois.

Perceba quem fez a troca: a **própria função**. Quem chama não precisa lembrar.

## Quando não trocar

> [!nao] IO em volta de tudo
>
> `withContext(Dispatchers.IO) { api.buscarCaes() }` é inútil se `buscarCaes` já é `suspend`, como no Retrofit e no Room. Eles escolhem a própria thread por dentro. `IO` é para a chamada que **prende**: `readText()`, `Thread.sleep`, um driver antigo de banco.

> [!nao] Conta pesada no IO
>
> Funciona, e atrapalha. O `IO` permite 64 trabalhos de uma vez. Com 8 núcleos, 64 contas brigam por espaço, e a tela sente.

## Um grupo menor

Às vezes o recurso aguenta pouca gente. `limitedParallelism` cria uma **vista** com menos vagas, sem abrir threads novas:

```kotlin Main.kt
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.*

fun main() {
    val duasVagas = Dispatchers.IO.limitedParallelism(2)
    val dentro = AtomicInteger()
    val pico = AtomicInteger()

    runBlocking {
        repeat(10) {
            launch(duasVagas) {
                val agora = dentro.incrementAndGet()
                pico.accumulateAndGet(agora, ::maxOf)
                Thread.sleep(20)
                dentro.decrementAndGet()
            }
        }
    }
    println("no máximo ${pico.get()} ao mesmo tempo")
}
```

```text
no máximo 2 ao mesmo tempo
```

Isso limita **threads ocupadas**. Uma coroutine em `delay` não conta, porque soltou a vaga. Para limitar **pedidos em andamento**, o certo é um [semáforo](/conceitos/limitar-trabalhos-simultaneos-em-kotlin).

## Receba, não escreva no meio

```kotlin Repositorio.kt
import kotlinx.coroutines.*

class Repositorio(private val io: CoroutineDispatcher = Dispatchers.IO) {
    suspend fun ler(): String = withContext(io) { "dados" }
}
```

Com o dispatcher no construtor, o teste entrega um de mentira, em que o tempo passa num instante. Com `Dispatchers.IO` escrito lá dentro, não há como trocar. Veja [testes de coroutines](/conceitos/testes-de-coroutines-e-flow-em-kotlin).

> [!atencao] Main.immediate
>
> No Android, `Dispatchers.Main.immediate` executa **na hora** se você já está na thread da tela, em vez de entrar na fila dela. O `viewModelScope` já o usa. E `Dispatchers.Unconfined` continua na thread de quem o acordou, seja qual for: é para casos muito especiais, e não para o seu aplicativo.
