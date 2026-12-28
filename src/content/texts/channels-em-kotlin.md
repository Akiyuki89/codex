> [!definicao]
>
> Um **channel** (canal) é uma fila por onde uma coroutine **entrega** coisas a outra. Quem envia usa **`send`**, e quem recebe usa **`receive`**. As duas sabem **esperar sem prender a thread**: uma quando a fila está cheia, a outra quando está vazia.

> [!analogia] O passa-pratos da cozinha
>
> Entre a cozinha e o salão há uma **janela com espaço para três pratos**. O cozinheiro põe, o garçom pega. Se a janela está cheia, o cozinheiro espera. Se está vazia, o garçom espera. Eles não precisam se ver. E cada prato vai para **um** garçom: ninguém serve o mesmo bife duas vezes.

```animacao
passa-pratos-kt
```

## Pôr e tirar

```kotlin Main.kt
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking

fun main() = runBlocking {
    val janela = Channel<String>()

    launch {
        for (prato in listOf("arroz", "feijão", "bife")) {
            janela.send(prato)
        }
        janela.close()
    }

    for (prato in janela) {
        println("servindo $prato")
    }
    println("cozinha fechada")
}
```

```text
servindo arroz
servindo feijão
servindo bife
cozinha fechada
```

- O `for` recebe um por um, até o canal **fechar**.
- Sem o `close()`, ele esperaria para sempre, e o programa não terminaria.

## O tamanho da janela

`Channel()` sem número não guarda nada: cada `send` espera um `receive`. O número diz quantos cabem:

| Criação | Quando enche |
| --- | --- |
| `Channel()` | Não guarda. Um espera o outro |
| `Channel(10)` | Guarda dez, e o próximo `send` espera |
| `Channel(Channel.CONFLATED)` | Guarda só o **mais novo**, e joga o velho fora |
| `Channel(Channel.UNLIMITED)` | Guarda tudo, até faltar memória |

```kotlin Main.kt
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.*

fun main() = runBlocking<Unit> {
    val janela = Channel<Int>(capacity = 2)
    launch {
        for (n in 1..4) {
            janela.send(n)
            println("pus $n")
        }
        janela.close()
    }
    delay(100)
    println("-- o garçom chegou")
    for (n in janela) println("tirei $n")
}
```

```text
pus 1
pus 2
-- o garçom chegou
tirei 1
tirei 2
tirei 3
pus 3
pus 4
tirei 4
```

Dois couberam. O terceiro `send` ficou esperando até alguém tirar.

O “pus 3” sai depois do “tirei 3” porque os dois dividem **uma** thread: o cozinheiro só volta a falar quando o garçom para e lhe dá a vez.

## Repartir o trabalho

Várias coroutines podem ler do mesmo canal. Cada item vai para **uma** delas:

```kotlin Main.kt
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.*

fun main() = runBlocking {
    val fotos = Channel<Int>(Channel.UNLIMITED)
    repeat(9) { fotos.send(it) }
    fotos.close()

    val tratadas = AtomicInteger()
    coroutineScope {
        repeat(3) {
            launch {
                for (foto in fotos) {
                    delay(20)
                    tratadas.incrementAndGet()
                }
            }
        }
    }
    println("tratadas: ${tratadas.get()}")
}
```

```text
tratadas: 9
```

Três ajudantes, nove fotos, e nenhuma tratada duas vezes.

## Channel ou Flow?

| | Channel | [Flow](/conceitos/flow-em-kotlin) |
| --- | --- | --- |
| Existe sem ninguém ouvindo | Sim | Em geral, não |
| Dois consumidores | **Dividem** os itens | Cada um recebe **todos** |
| Precisa fechar | Sim | Não |
| Uso | Repartir tarefas, passar o bastão | Valores que mudam com o tempo |

Na dúvida, é Flow. O channel é uma peça de baixo nível, e muitos operadores do Flow são feitos com ele.

> [!sim] Um uso comum no Android
>
> Eventos que devem acontecer **uma vez**, como “mostre o aviso de salvo”. O ViewModel envia por um `Channel` e a tela lê com `receiveAsFlow()`. Se a tela estiver virando de lado, o aviso espera na janela, em vez de se perder.

> [!nao] UNLIMITED por preguiça
>
> Se quem produz é mais rápido que quem consome, a fila cresce até o aplicativo cair. Um limite faz o produtor **esperar**, e isso se chama [contrapressão](/conceitos/contrapressao-buffer-e-conflate-em-kotlin).

> [!atencao] Quem abre, fecha
>
> Só quem **envia** sabe quando acabou, e é ele quem fecha. A função `produce { }` faz isso sozinha: cria o canal, envia, e fecha no fim ou quando dá erro. Ela ainda é experimental na biblioteca.
